/**
 * The 3D "Glia" scene as pure functions of time.
 * All three glial cells (astrocyte, oligodendrocyte, microglia) are grown in unit coordinates with the shared
 * organic cell builder `addCell` from stage3d/glassCell.ts, giving seamless flared junctions and natural
 * branching crowns matching the reference "Parts of a neuron" scene. GliaStage.tsx renders it.
 */
import {
  BufferAttribute, BufferGeometry, CatmullRomCurve3, DoubleSide, Matrix4, Mesh as ThreeMesh, MeshBasicMaterial,
  SphereGeometry, TubeGeometry, Vector3, type Raycaster,
} from 'three';
import { glia, phaseRange } from '../../../data/lessons/index.ts';
import { clamp01, ease, mix, pulse, ramp, scatter } from '../drawing/motion.ts';
import { createCameraPath, type Shot, type Spot } from '../stage3d/cameraPath.ts';
import { addCell, addSpines, type CellPlan, type Fineness, type Strand } from '../stage3d/glassCell.ts';
import type { TravellingSignal } from '../stage3d/glowMaterials.ts';
import { createSurface } from '../stage3d/glassShapes.ts';
import { crossAxes, distances, growNeuron, Mesh, smoothLine, ZONES, type NeuronModel } from '../stage3d/neuronModel.ts';
import { createRandom, type Random } from '../stage3d/random.ts';
import {
  MICROGLIA_CLEAR, NUTRIENT_COUNT, NUTRIENT_FLOW, OVERVIEW_REVEAL, POTASSIUM_CLEAR, POTASSIUM_COUNT,
  SPILLOVER_COUNT, SYNAPSE_WRAP, TOGETHER_K_WINDOW, TOGETHER_SIGNAL, TOGETHER_SPILLOVER_WINDOW,
} from './gliaModel.ts';

export type LabelId = keyof typeof glia.labels;
type PhaseId = (typeof glia.phases)[number]['id'];

/** Zone indices read by glowMaterials.ts (`levels[6]`). */
export const GLIA_ZONES = {
  neuron: 0,
  oligodendrocyte: 1,
  myelin: 2,
  astrocyte: 3,
  vessel: 4,
  microglia: 5,
} as const;

export interface GliaModel {
  neuron: NeuronModel;
  neuronOffset: Spot;
  mainAxonCurve: CatmullRomCurve3;
  extraAxonA: BufferGeometry;
  extraAxonB: BufferGeometry;
  extraMyelin: BufferGeometry;
  oligo: BufferGeometry;
  vessel: BufferGeometry;
  vesselCurve: CatmullRomCurve3;
  astrocyte: BufferGeometry;
  postDendrite: BufferGeometry;
  preBulb: BufferGeometry;
  microglia: BufferGeometry;
  microgliaBase: Spot;
  debris: BufferGeometry;
  debrisAt: Spot;
  anchors: Record<Exclude<LabelId, 'microglia'>, Spot>;
  synapseAt: Spot;
  /** Merged meshes to keep draw calls under 30. */
  allNeuron: BufferGeometry;
  allMyelin: BufferGeometry;
}

/** One glowing particle moving smoothly along a path. */
export interface BeadState {
  at: Spot;
  size: number;
  strength: number;
}

const FINENESS = {
  full: { body: [40, 28], sides: [6, 18], step: 0.31 },
  light: { body: [28, 20], sides: [5, 12], step: 0.42 },
} as const satisfies Record<'full' | 'light', Fineness & { step: number }>;

const NEURON_OFFSET: Spot = [-5.0, 0.18, 0];
const SYNAPSE_AT: Spot = [4.2, -0.12, 0.05];
const VESSEL_POINTS: readonly Spot[] = [
  [-6.4, 2.55, -0.75],
  [-2.6, 2.82, -0.62],
  [1.4, 2.75, -0.58],
  [5.4, 2.48, -0.72],
  [8.4, 2.28, -0.82],
];
const OLIGO_CENTER: Spot = [-1.05, -1.08, 0.35];
const OLIGO_SCALE = 0.31;
const ASTRO_CENTER: Spot = [1.85, 1.15, 0.22];
const ASTRO_SCALE = 0.32;
const MICRO_BASE: Spot = [3.15, -1.95, 0.55];
const MICRO_SCALE = 0.22;
const DEBRIS_AT: Spot = [4.32, -1.9, 0.52];
const BARE_CONTACT: Spot = [1.75, -0.12, 0.09];

/** Ensures a geometry carries zone, along, lane and aura attributes for glowMaterials.ts. */
function tagGeometry(geometry: BufferGeometry, zone: number, alongFn?: (i: number, pos: BufferAttribute) => number): BufferGeometry {
  const pos = geometry.getAttribute('position') as BufferAttribute;
  const count = pos.count;
  const zones = new Float32Array(count).fill(zone);
  const along = new Float32Array(count);
  for (let i = 0; i < count; i += 1) along[i] = alongFn ? alongFn(i, pos) : 0;
  geometry.setAttribute('zone', new BufferAttribute(zones, 1));
  geometry.setAttribute('along', new BufferAttribute(along, 1));
  geometry.setAttribute('lane', new BufferAttribute(new Float32Array(count), 1));
  if (!geometry.getAttribute('aura') && geometry.getAttribute('normal')) {
    geometry.setAttribute('aura', geometry.getAttribute('normal'));
  }
  geometry.computeBoundingSphere();
  return geometry;
}

/** Merges multiple indexed BufferGeometries that share position, normal, aura, zone, along, lane. */
function mergeGeometries(items: readonly BufferGeometry[]): BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const auras: number[] = [];
  const zones: number[] = [];
  const alongs: number[] = [];
  const lanes: number[] = [];
  const indices: number[] = [];
  let base = 0;

  for (const item of items) {
    const pos = item.getAttribute('position');
    const norm = item.getAttribute('normal');
    const aura = item.getAttribute('aura') ?? norm;
    const zone = item.getAttribute('zone');
    const along = item.getAttribute('along');
    const lane = item.getAttribute('lane');
    for (let i = 0; i < pos.count; i += 1) {
      positions.push(pos.getX(i), pos.getY(i), pos.getZ(i));
      normals.push(norm.getX(i), norm.getY(i), norm.getZ(i));
      auras.push(aura.getX(i), aura.getY(i), aura.getZ(i));
      zones.push(zone.getX(i));
      alongs.push(along.getX(i));
      lanes.push(lane.getX(i));
    }
    const idx = item.index;
    if (idx) {
      for (let i = 0; i < idx.count; i += 1) indices.push(base + idx.getX(i));
    } else {
      for (let i = 0; i < pos.count; i += 1) indices.push(base + i);
    }
    base += pos.count;
    item.dispose();
  }

  const out = new BufferGeometry();
  out.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  out.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3));
  out.setAttribute('aura', new BufferAttribute(new Float32Array(auras), 3));
  out.setAttribute('zone', new BufferAttribute(new Float32Array(zones), 1));
  out.setAttribute('along', new BufferAttribute(new Float32Array(alongs), 1));
  out.setAttribute('lane', new BufferAttribute(new Float32Array(lanes), 1));
  out.setIndex(indices);
  out.computeBoundingSphere();
  return out;
}

/** Converts a world-space point into a cell's local unit coordinates (body radius ~ 1). */
const toLocal = (origin: Spot, scale: number) => (p: Spot) =>
  new Vector3((p[0] - origin[0]) / scale, (p[1] - origin[1]) / scale, (p[2] - origin[2]) / scale);

/** Builds a smooth tapered strand in local cell coordinates, flaring at its root so it melts cleanly into the body. */
function strand(
  places: readonly Vector3[],
  step: number,
  from: number,
  to: number,
  flare = 0,
  endFlare = 0,
  bulb?: number,
): Strand {
  const points = smoothLine(places, step);
  const ways = distances(points, 0);
  const length = ways.at(-1)! || 1;
  return {
    points,
    radii: ways.map((way) => {
      const share = way / length;
      const root = flare * Math.exp(-Math.max(0, way - 0.15) / 0.42);
      const foot = endFlare * ease(clamp01((share - 0.72) / 0.28));
      return mix(from, to, share ** 0.78) * (1 + 0.06 * Math.sin(way * 3.8 + from * 70)) + root + foot;
    }),
    along: ways.map((w) => w),
    zones: ways.map(() => ZONES.soma),
    ...(bulb !== undefined ? { bulb } : {}),
  };
}

/** Recursively grows a natural, curved, bush-like glial branch in local unit space. */
function growBush(
  random: Random,
  start: Vector3,
  direction: Vector3,
  length: number,
  radius: number,
  forks: number,
  step: number,
  out: Strand[],
  flare = 0,
  depthScale = 0.75,
) {
  const heading = direction.clone().normalize();
  const bend = random.direction().multiplyScalar(0.18);
  const places = [start.clone()];
  for (let i = 0; i < 4; i += 1) {
    heading.add(bend).add(random.direction().multiplyScalar(0.14));
    heading.z *= depthScale + 0.25;
    heading.normalize();
    places.push(places.at(-1)!.clone().addScaledVector(heading, length / 4));
  }
  const endR = forks > 0 ? radius * 0.64 : Math.max(0.028, radius * 0.42);
  out.push(strand(places, step, radius, endR, flare));
  if (forks <= 0) return;

  const [side, other] = crossAxes(heading);
  const roll = random.between(0, Math.PI * 2);
  side.multiplyScalar(Math.cos(roll)).addScaledVector(other, Math.sin(roll));
  side.z *= depthScale;
  side.normalize();

  const branches: readonly [number, number][] = forks >= 2
    ? [[random.between(0.32, 0.58), 0.88], [-random.between(0.38, 0.68), 0.76]]
    : [[random.between(0.28, 0.55), 0.8], [-random.between(0.32, 0.62), 0.72]];
  for (const [angle, share] of branches) {
    const dir = heading.clone().multiplyScalar(Math.cos(angle)).addScaledVector(side, Math.sin(angle));
    growBush(random, places.at(-1)!, dir, length * share, endR * 0.96, forks - 1, step, out, 0, depthScale);
  }
}

const builtPlans = new Map<string, Record<'astrocyte' | 'oligodendrocyte' | 'microglia', CellPlan>>();

/** Returns the raw `CellPlan`s used by `addCell` for the three glial cells (for root-burial checks in tests). */
export function gliaCellPlans(detail: 'full' | 'light'): Record<'astrocyte' | 'oligodendrocyte' | 'microglia', CellPlan> {
  if (!builtPlans.has(detail)) gliaModel(detail);
  return builtPlans.get(detail)!;
}

/** Finalises an `addCell` mesh, applies world transform, sets `zone` and `along = 20` (non-signalling). */
function finishCell(
  plan: CellPlan,
  detail: 'full' | 'light',
  origin: Spot,
  scale: number,
  zone: number,
  spiny?: { strands: readonly Strand[]; seed: number; spacing: number },
): BufferGeometry {
  const mesh = new Mesh();
  addCell(mesh, plan, FINENESS[detail]);
  if (spiny && spiny.spacing > 0) {
    addSpines(mesh, spiny.strands, createRandom(spiny.seed), spiny.spacing);
  }
  const geo = mesh.build();
  const mat = new Matrix4().makeScale(scale, scale, scale).setPosition(...origin);
  geo.applyMatrix4(mat);
  // Keep addCell's own smooth SDF normals intact and relax any pinched normals at buried limb roots.
  const norm = geo.getAttribute('normal') as BufferAttribute;
  const pos = geo.getAttribute('position') as BufferAttribute;
  const count = norm.count;
  for (let i = 0; i < count; i += 1) {
    const len = Math.hypot(norm.getX(i), norm.getY(i), norm.getZ(i));
    if (len < 0.5) {
      const dx = pos.getX(i) - origin[0];
      const dy = pos.getY(i) - origin[1];
      const dz = pos.getZ(i) - origin[2];
      const dLen = Math.hypot(dx, dy, dz) || 1;
      norm.setXYZ(i, dx / dLen, dy / dLen, dz / dLen);
    } else if (Math.abs(len - 1) > 0.01) {
      norm.setXYZ(i, norm.getX(i) / len, norm.getY(i) / len, norm.getZ(i) / len);
    }
  }
  const idx = geo.index;
  if (idx) {
    // Smoothly blend inner-soma & root-junction normals into the outward radial direction so no
    // buried limb-root seam creates a crease, while keeping all arms beyond 1.3*scale pure addCell SDF.
    for (let i = 0; i < count; i += 1) {
      const dx = pos.getX(i) - origin[0];
      const dy = pos.getY(i) - origin[1];
      const dz = pos.getZ(i) - origin[2];
      const dist = Math.hypot(dx, dy, dz);
      if (dist < scale * 1.38 && dist > 1e-4) {
        const blend = ease(clamp01((scale * 1.38 - dist) / (scale * 0.42)));
        const nx = norm.getX(i);
        const ny = norm.getY(i);
        const nz = norm.getZ(i);
        const rx = dx / dist;
        const ry = dy / dist;
        const rz = dz / dist;
        const bx = mix(nx, rx, blend * 0.96);
        const by = mix(ny, ry, blend * 0.96);
        const bz = mix(nz, rz, blend * 0.96);
        const bl = Math.hypot(bx, by, bz) || 1;
        norm.setXYZ(i, bx / bl, by / bl, bz / bl);
      }
    }
    // Pure edge-weighted normal relaxation inside the soma & root junctions (eliminates buried-root creases cleanly).
    const accum = new Float32Array(count * 3);
    for (let pass = 0; pass < 36; pass += 1) {
      accum.fill(0);
      for (let t = 0; t < idx.count; t += 3) {
        const a = idx.getX(t);
        const b = idx.getX(t + 1);
        const c = idx.getX(t + 2);
        const [ax, ay, az] = [norm.getX(a), norm.getY(a), norm.getZ(a)];
        const [bx, by, bz] = [norm.getX(b), norm.getY(b), norm.getZ(b)];
        const [cx, cy, cz] = [norm.getX(c), norm.getY(c), norm.getZ(c)];
        accum[a * 3]! += bx + cx; accum[a * 3 + 1]! += by + cy; accum[a * 3 + 2]! += bz + cz;
        accum[b * 3]! += ax + cx; accum[b * 3 + 1]! += ay + cy; accum[b * 3 + 2]! += az + cz;
        accum[c * 3]! += ax + bx; accum[c * 3 + 1]! += ay + by; accum[c * 3 + 2]! += az + bz;
      }
      for (let i = 0; i < count; i += 1) {
        const dx = pos.getX(i) - origin[0];
        const dy = pos.getY(i) - origin[1];
        const dz = pos.getZ(i) - origin[2];
        if (Math.hypot(dx, dy, dz) > scale * 1.75) continue;
        const nx = norm.getX(i) * 0.2 + accum[i * 3]! * 0.8;
        const ny = norm.getY(i) * 0.2 + accum[i * 3 + 1]! * 0.8;
        const nz = norm.getZ(i) * 0.2 + accum[i * 3 + 2]! * 0.8;
        const len = Math.hypot(nx, ny, nz);
        if (len > 1e-4) norm.setXYZ(i, nx / len, ny / len, nz / len);
      }
    }
  }
  return tagGeometry(geo, zone, () => 20);
}

/** Builds a plush rounded myelin sleeve matching neuronModel.ts `addSleeve` (3 nested inset layers, smooth analytical normals). */
function buildMyelinSleeve(
  curve: CatmullRomCurve3,
  from: number,
  to: number,
  innerRadius: number,
  outerRadius: number,
  rings: number,
  sides: number,
): BufferGeometry {
  const parts: BufferGeometry[] = [];
  const layers = [0.6, 0.8, 1.0];
  const span = to - from;
  for (const layer of layers) {
    const inset = (1 - layer) * span * 0.16;
    const uStart = from + inset;
    const uEnd = to - inset;
    const layerOuter = innerRadius + (outerRadius - innerRadius) * layer;
    const down = Array.from({ length: rings + 1 }, (_, i) => (1 - Math.cos((i / rings) * Math.PI)) / 2);
    const geo = createSurface(down, sides, (share, angle) => {
      const u = mix(uStart, uEnd, share);
      const center = curve.getPointAt(u);
      const tangent = curve.getTangentAt(u).normalize();
      const up = Math.abs(tangent.y) < 0.9 ? new Vector3(0, 1, 0) : new Vector3(0, 0, 1);
      const side = new Vector3().crossVectors(tangent, up).normalize();
      const normalUp = new Vector3().crossVectors(side, tangent).normalize();
      const endDist = Math.min(share, 1 - share) / 0.22;
      const round = Math.sqrt(1 - (1 - clamp01(endDist)) ** 2.1);
      const r = innerRadius + (layerOuter - innerRadius) * round;
      const at = center.clone()
        .addScaledVector(side, Math.cos(angle) * r)
        .addScaledVector(normalUp, Math.sin(angle) * r);
      return { at, zone: GLIA_ZONES.myelin, along: 20 };
    });
    const pos = geo.getAttribute('position') as BufferAttribute;
    const norm = geo.getAttribute('normal') as BufferAttribute;
    const row = sides + 1;
    for (let rIdx = 0; rIdx <= rings; rIdx += 1) {
      const share = down[rIdx]!;
      const u = mix(uStart, uEnd, share);
      const center = curve.getPointAt(u);
      const tangent = curve.getTangentAt(u).normalize();
      const endDist = Math.min(share, 1 - share) / 0.22;
      const lean = endDist < 1 ? (1 - clamp01(endDist)) ** 1.45 * (share < 0.5 ? -1.45 : 1.45) : 0;
      for (let sIdx = 0; sIdx < row; sIdx += 1) {
        const idx = rIdx * row + sIdx;
        const outward = new Vector3(
          pos.getX(idx) - center.x,
          pos.getY(idx) - center.y,
          pos.getZ(idx) - center.z,
        ).normalize();
        outward.addScaledVector(tangent, lean).normalize();
        norm.setXYZ(idx, outward.x, outward.y, outward.z);
      }
    }
    geo.setAttribute('aura', norm);
    parts.push(tagGeometry(geo, GLIA_ZONES.myelin, () => 20));
  }
  return mergeGeometries(parts);
}

/** Builds a sleek glass tube with zone and along = 20 (non-signalling). */
function buildTube(curve: CatmullRomCurve3, radius: number, segments: number, radialSegments: number, zone: number): BufferGeometry {
  const tube = new TubeGeometry(curve, segments, radius, radialSegments, false);
  return tagGeometry(tube, zone, () => 20);
}

/** Builds the organic cellular debris cluster engulfed by the microglia. */
function buildDebris(center: Spot, detail: 'full' | 'light'): BufferGeometry {
  const seg = detail === 'full' ? 14 : 9;
  const specs: Array<{ at: Spot; r: number }> = [
    { at: [0, 0, 0], r: 0.19 },
    { at: [0.15, 0.08, 0.05], r: 0.13 },
    { at: [-0.13, -0.09, 0.08], r: 0.11 },
  ];
  const parts = specs.map(({ at, r }) => {
    const s = new SphereGeometry(r, seg, seg);
    const pos = s.getAttribute('position') as BufferAttribute;
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const wobble = 1 + 0.15 * Math.sin(x * 16 + y * 11) * Math.cos(z * 14);
      pos.setXYZ(i, x * wobble + center[0] + at[0], y * wobble + center[1] + at[1], z * wobble + center[2] + at[2]);
    }
    s.computeVertexNormals();
    const norm = s.getAttribute('normal') as BufferAttribute;
    for (let i = 0; i < norm.count; i += 1) {
      if (Math.hypot(norm.getX(i), norm.getY(i), norm.getZ(i)) < 0.5) {
        const dx = pos.getX(i) - (center[0] + at[0]);
        const dy = pos.getY(i) - (center[1] + at[1]);
        const dz = pos.getZ(i) - (center[2] + at[2]);
        const len = Math.hypot(dx, dy, dz) || 1;
        norm.setXYZ(i, dx / len, dy / len, dz / len);
      }
    }
    return tagGeometry(s, GLIA_ZONES.microglia, () => 20);
  });
  return mergeGeometries(parts);
}

/** Builds a smooth organic astrocyte with `addCell`: asymmetric star body, clean outward-radiating bushy arms
 * (nothing crossing in front of the soma), flattened saddle endfeet on the blood vessel, curved bare-axon bridge,
 * and two cupped arms hugging the synapse. Every arm root is buried deeply at ~0.44 local radius so there are no gaps. */
function buildAstrocyte(detail: 'full' | 'light'): BufferGeometry {
  const local = toLocal(ASTRO_CENTER, ASTRO_SCALE);
  const { step } = FINENESS[detail];
  const random = createRandom(101);
  const strands: Strand[] = [];
  const bodyFrom = new Vector3(-0.1, -0.04, 0.01);
  const bodyTo = new Vector3(0.14, 0.08, -0.01);
  const bodyMid = bodyFrom.clone().lerp(bodyTo, 0.3);
  const rootOf = (worldTarget: Spot) => local(worldTarget).sub(bodyMid).normalize().multiplyScalar(0.42).add(bodyMid);

  // Two blood-vessel branches ending in flattened splayed endfeet curving along the capillary wall.
  const vesselFeet: readonly [Spot, Spot, number][] = [
    [[1.36, 1.94, -0.2], [1.18, 2.46, -0.52], -1],
    [[2.38, 1.94, -0.22], [2.56, 2.42, -0.54], 1],
  ];
  for (const [mid, tip, dir] of vesselFeet) {
    strands.push(strand([rootOf(mid), local(mid), local(tip)], step, 0.28, 0.15, 0.26, 0.14));
    for (const [dx, dz] of [[-0.42, 0.14], [0.42, 0.12], [0.04 * dir, -0.34]] as const) {
      strands.push(strand([
        local(tip),
        local([tip[0] + dx * 0.55, tip[1] + 0.08, tip[2] + dz * 0.5]),
        local([tip[0] + dx, tip[1] + 0.03, tip[2] + dz]),
      ], step, 0.16, 0.085, 0, 0.04));
    }
  }

  // Curved bridge arm reaching down to the bare axon stretch past the second myelin sheath.
  strands.push(strand([
    rootOf([1.72, 0.42, 0.14]),
    local([1.68, 0.38, 0.14]),
    local([1.75, -0.08, 0.09]),
  ], step, 0.27, 0.13, 0.26, 0.12));
  for (const dx of [-0.22, 0.22]) {
    strands.push(strand([
      local([1.75, -0.08, 0.09]),
      local([1.75 + dx, -0.1, 0.1]),
    ], step, 0.12, 0.065));
  }

  // Two curved synapse-hugging arms cradling the synaptic cleft from above & below like two cupped hands.
  strands.push(strand([
    rootOf([2.85, 0.96, -0.02]),
    local([3.05, 0.92, -0.04]),
    local([3.82, 0.58, -0.02]),
    local([4.22, 0.26, 0.04]),
  ], step, 0.25, 0.095, 0.24, 0.03));
  strands.push(strand([
    rootOf([2.72, 0.38, 0.18]),
    local([2.95, 0.2, 0.18]),
    local([3.72, -0.38, 0.12]),
    local([4.2, -0.46, 0.06]),
  ], step, 0.24, 0.095, 0.24, 0.03));

  // Sleek, outward-radiating arms (no stubby twigs curling in front of the soma).
  const bushDirs: readonly [Spot, number, number][] = [
    [[-0.96, 0.32, 0.12], 2.1, 2],
    [[-0.9, -0.4, -0.18], 1.85, 2],
    [[-0.48, 0.85, -0.14], 1.75, 1],
    [[0.78, 0.58, -0.22], 1.9, 2],
    [[0.88, -0.32, -0.28], 1.75, 1],
  ];
  const forksDelta = detail === 'full' ? 0 : -1;
  for (const [d, len, forks] of bushDirs) {
    const dir = new Vector3(...d).normalize();
    const start = bodyMid.clone().addScaledVector(dir, 0.42);
    growBush(random, start, dir, len, 0.22, Math.max(1, forks + forksDelta), step, strands, 0.24, 0.55);
  }

  const plan: CellPlan = {
    body: {
      from: bodyFrom,
      to: bodyTo,
      start: 0.9,
      end: 0.8,
      along: 20,
    },
    strands,
  };
  const cache = builtPlans.get(detail) ?? ({} as Record<'astrocyte' | 'oligodendrocyte' | 'microglia', CellPlan>);
  cache.astrocyte = plan;
  builtPlans.set(detail, cache);
  return finishCell(plan, detail, ASTRO_CENTER, ASTRO_SCALE, GLIA_ZONES.astrocyte);
}

/** Builds an organic oligodendrocyte with `addCell`: small oval body and 5 soft curved arms
 * that flare smoothly into the surfaces of the three myelin sheaths. */
function buildOligo(detail: 'full' | 'light'): BufferGeometry {
  const local = toLocal(OLIGO_CENTER, OLIGO_SCALE);
  const { step } = FINENESS[detail];
  const strands: Strand[] = [];
  const bodyFrom = new Vector3(-0.12, 0.02, 0);
  const bodyTo = new Vector3(0.28, -0.04, 0);
  const bodyMid = bodyFrom.clone().lerp(bodyTo, 0.3);
  const rootOf = (worldTarget: Spot) => local(worldTarget).sub(bodyMid).normalize().multiplyScalar(0.42).add(bodyMid);

  strands.push(strand([
    rootOf([-0.42, -0.52, 0.2]),
    local([-0.42, -0.52, 0.2]),
    local([-0.06, -0.24, 0.12]),
  ], step, 0.26, 0.15, 0.26, 0.2));
  strands.push(strand([
    rootOf([-1.56, -1.36, -0.02]),
    local([-1.56, -1.36, -0.02]),
    local([-1.78, -1.48, -0.18]),
  ], step, 0.26, 0.15, 0.26, 0.18));
  strands.push(strand([
    rootOf([-0.34, -1.8, 0.28]),
    local([-0.34, -1.8, 0.28]),
    local([0.05, -2.32, 0.23]),
  ], step, 0.26, 0.15, 0.26, 0.18));
  strands.push(strand([
    rootOf([-1.92, -0.78, 0.56]),
    local([-1.92, -0.78, 0.56]),
    local([-2.48, -0.52, 0.64]),
  ], step, 0.2, 0.06, 0.22));
  strands.push(strand([
    rootOf([-0.15, -1.14, 0.52]),
    local([-0.15, -1.14, 0.52]),
    local([0.38, -1.26, 0.58]),
  ], step, 0.19, 0.055, 0.22));

  const plan: CellPlan = {
    body: {
      from: bodyFrom,
      to: bodyTo,
      start: 0.86,
      end: 0.84,
      along: 20,
    },
    strands,
  };
  const cache = builtPlans.get(detail) ?? ({} as Record<'astrocyte' | 'oligodendrocyte' | 'microglia', CellPlan>);
  cache.oligodendrocyte = plan;
  builtPlans.set(detail, cache);
  return finishCell(plan, detail, OLIGO_CENTER, OLIGO_SCALE, GLIA_ZONES.oligodendrocyte);
}

/** Builds a delicate, elongated ramified microglia with `addCell` + small spines (`addSpines`).
 * Every arm root is buried deeply inside the body hull (`0.42` local radius) so there are zero crescent gaps. */
function buildMicroglia(detail: 'full' | 'light'): BufferGeometry {
  const { step } = FINENESS[detail];
  const random = createRandom(207);
  const strands: Strand[] = [];
  const spiny: Strand[] = [];
  const bodyFrom = new Vector3(-0.12, 0.03, 0.01);
  const bodyTo = new Vector3(0.28, -0.06, -0.01);
  const bodyMid = bodyFrom.clone().lerp(bodyTo, 0.3);

  // Two curved reaching front arms rooted deeply inside the body hull, cradling the debris pocket.
  const upperArm = strand([
    bodyMid.clone().add(new Vector3(0.38, 0.18, 0.02)),
    new Vector3(1.55, 1.0, 0.14),
    new Vector3(3.05, 1.08, 0.1),
    new Vector3(3.95, 0.45, 0.0),
  ], step, 0.26, 0.08, 0.28);
  const lowerArm = strand([
    bodyMid.clone().add(new Vector3(0.38, -0.18, -0.02)),
    new Vector3(1.52, -0.98, -0.12),
    new Vector3(3.02, -1.04, -0.08),
    new Vector3(3.9, -0.44, 0.0),
  ], step, 0.26, 0.08, 0.28);
  strands.push(upperArm, lowerArm);
  spiny.push(upperArm, lowerArm);

  // Varied-length slender branching arms radiating organically from deep inside the soma.
  const arms: readonly [Spot, number, number][] = [
    [[-0.85, 0.52, -0.18], 2.9, 1],
    [[-0.92, -0.35, 0.22], 3.3, 1],
    [[0.15, 0.92, 0.22], 2.6, 1],
    [[-0.22, -0.88, -0.2], 2.5, 1],
  ];
  for (const [d, len, forks] of arms) {
    const dir = new Vector3(...d).normalize();
    const start = bodyMid.clone().addScaledVector(dir, 0.42);
    const first = strands.length;
    growBush(random, start, dir, len, 0.24, forks, step, strands, 0.26, 0.65);
    spiny.push(...strands.slice(first));
  }

  const plan: CellPlan = {
    body: {
      from: bodyFrom,
      to: bodyTo,
      start: 0.86,
      end: 0.78,
      along: 20,
    },
    strands,
  };
  const cache = builtPlans.get(detail) ?? ({} as Record<'astrocyte' | 'oligodendrocyte' | 'microglia', CellPlan>);
  cache.microglia = plan;
  builtPlans.set(detail, cache);
  return finishCell(plan, detail, [0, 0, 0], MICRO_SCALE, GLIA_ZONES.microglia, {
    strands: spiny,
    seed: 91,
    spacing: detail === 'full' ? 0.85 : 0,
  });
}

const models = new Map<string, GliaModel>();

/** Creates and caches the complete 3D geometry of the glia scene. */
export function gliaModel(detail: 'full' | 'light'): GliaModel {
  const cached = models.get(detail);
  if (cached) return cached;

  const isFull = detail === 'full';

  // Main neuron on the left; its axon runs towards the synapse at x ~ 4.20.
  const rawNeuron = growNeuron({
    seed: 17,
    detail: isFull ? 'light' : 'far',
    axon: [
      [2.3, -0.1, 0],
      [4.1, -0.35, 0.12],
      [6.1, -0.35, 0.1],
      [8.0, -0.28, 0.06],
    ],
    sleeves: [[2.55, 4.1], [4.55, 6.2]],
    terminals: 3,
  });
  rawNeuron.cell.translate(...NEURON_OFFSET);
  rawNeuron.myelin.translate(...NEURON_OFFSET);
  // Keep rawNeuron's own `along` values so travelling signals run ONLY along the main neuron's axon.
  rawNeuron.cell.setAttribute('zone', new BufferAttribute(new Float32Array(rawNeuron.cell.getAttribute('position').count).fill(GLIA_ZONES.neuron), 1));
  rawNeuron.myelin.setAttribute('zone', new BufferAttribute(new Float32Array(rawNeuron.myelin.getAttribute('position').count).fill(GLIA_ZONES.myelin), 1));

  // Clear, prominent presynaptic terminal bulb directly facing the postsynaptic bulb across a narrow cleft.
  const preBulbGeo = new SphereGeometry(0.28, isFull ? 20 : 12, isFull ? 16 : 10);
  preBulbGeo.scale(0.84, 1.04, 1.0);
  preBulbGeo.translate(3.9, -0.12, 0.05);
  const preBulb = tagGeometry(preBulbGeo, GLIA_ZONES.neuron, () => 9.1);

  const mainAxonCurve = new CatmullRomCurve3([
    new Vector3(-3.3, 0.08, 0),
    new Vector3(-0.9, -0.17, 0.12),
    new Vector3(1.1, -0.17, 0.1),
    new Vector3(3.1, -0.1, 0.06),
    new Vector3(3.9, -0.12, 0.05),
  ]);

  // Two neighbouring axons running cleanly beyond the frame edges.
  const curveA = new CatmullRomCurve3([
    new Vector3(-9.5, -1.78, -0.42),
    new Vector3(-4.5, -1.56, -0.28),
    new Vector3(-1.2, -1.48, -0.2),
    new Vector3(2.4, -1.58, -0.24),
    new Vector3(9.5, -1.85, -0.42),
  ]);
  const curveB = new CatmullRomCurve3([
    new Vector3(-9.5, -2.72, 0.12),
    new Vector3(-4.2, -2.48, 0.2),
    new Vector3(-0.8, -2.38, 0.25),
    new Vector3(2.8, -2.46, 0.22),
    new Vector3(9.5, -2.75, 0.1),
  ]);

  const tubeSeg = isFull ? 44 : 24;
  const tubeRad = isFull ? 10 : 6;
  const extraAxonA = tagGeometry(new TubeGeometry(curveA, tubeSeg, 0.11, tubeRad, false), GLIA_ZONES.neuron, () => 20);
  const extraAxonB = tagGeometry(new TubeGeometry(curveB, tubeSeg, 0.1, tubeRad, false), GLIA_ZONES.neuron, () => 20);

  const sleeveRings = isFull ? 20 : 14;
  const sleeveSides = isFull ? 18 : 12;
  const extraMyelin = mergeGeometries([
    buildMyelinSleeve(curveA, 0.36, 0.51, 0.11, 0.28, sleeveRings, sleeveSides),
    buildMyelinSleeve(curveB, 0.44, 0.59, 0.1, 0.27, sleeveRings, sleeveSides),
  ]);

  const oligo = buildOligo(detail);
  const vesselCurve = new CatmullRomCurve3(VESSEL_POINTS.map((p) => new Vector3(...p)));
  const vessel = buildTube(vesselCurve, 0.38, isFull ? 44 : 24, isFull ? 16 : 10, GLIA_ZONES.vessel);
  const astrocyte = buildAstrocyte(detail);

  // Receiving dendrite with a matching postsynaptic bulb forming a narrow, unmistakable synaptic cleft at x = 4.20.
  const postCurve = new CatmullRomCurve3([
    new Vector3(4.52, -0.12, 0.05),
    new Vector3(5.35, -0.14, 0.06),
    new Vector3(6.8, -0.25, 0.08),
    new Vector3(8.2, -0.4, 0.1),
  ]);
  const postHead = new SphereGeometry(0.28, isFull ? 20 : 12, isFull ? 16 : 10);
  postHead.scale(0.84, 1.04, 1.0);
  postHead.translate(4.5, -0.12, 0.05);
  const postDendrite = mergeGeometries([
    tagGeometry(postHead, GLIA_ZONES.neuron, () => 20),
    tagGeometry(new TubeGeometry(postCurve, isFull ? 20 : 12, 0.17, isFull ? 12 : 8, false), GLIA_ZONES.neuron, () => 20),
  ]);

  const microglia = buildMicroglia(detail);
  const debris = buildDebris(DEBRIS_AT, detail);

  const allNeuron = mergeGeometries([
    rawNeuron.cell.clone(),
    preBulb.clone(),
    extraAxonA.clone(),
    extraAxonB.clone(),
    postDendrite.clone(),
  ]);
  const allMyelin = mergeGeometries([
    rawNeuron.myelin.clone(),
    extraMyelin.clone(),
  ]);

  const model: GliaModel = {
    neuron: rawNeuron,
    neuronOffset: NEURON_OFFSET,
    mainAxonCurve,
    extraAxonA,
    extraAxonB,
    extraMyelin,
    oligo,
    vessel,
    vesselCurve,
    astrocyte,
    postDendrite,
    preBulb,
    microglia,
    microgliaBase: MICRO_BASE,
    debris,
    debrisAt: DEBRIS_AT,
    synapseAt: SYNAPSE_AT,
    allNeuron,
    allMyelin,
    anchors: {
      neuron: [-4.9, 0.22, 0.3],
      oligodendrocyte: [OLIGO_CENTER[0], OLIGO_CENTER[1], OLIGO_CENTER[2] + 0.18],
      myelin: [0.35, -0.18, 0.15],
      astrocyte: [ASTRO_CENTER[0], ASTRO_CENTER[1], ASTRO_CENTER[2] + 0.18],
      vessel: [0.25, 2.82, -0.58],
      nutrients: [2.04, 0.44, 0.22],
      potassium: [1.46, 0.22, 0.22],
      synapse: SYNAPSE_AT,
      debris: DEBRIS_AT,
    },
  };
  models.set(detail, model);
  return model;
}

/** Camera framing for each step. */
const SHOTS: Record<PhaseId, Shot> = {
  overview: { look: [0.2, 0.05, 0], azimuth: -0.16, elevation: 0.1, width: 15.8, height: 8.2, drift: 0.035 },
  oligodendrocyte: { look: [-0.85, -1.1, 0.08], azimuth: -0.1, elevation: 0.12, width: 7.4, height: 4.8, drift: 0.03 },
  astrocyte: { look: [1.55, 1.25, -0.05], azimuth: -0.08, elevation: 0.1, width: 7.0, height: 4.9, drift: 0.03 },
  'synapse-wrap': { look: [3.45, 0.18, 0.06], azimuth: -0.1, elevation: 0.08, width: 5.6, height: 3.7, drift: 0.025 },
  microglia: { look: [3.78, -1.88, 0.55], azimuth: -0.12, elevation: 0.1, width: 5.0, height: 3.2, drift: 0.03 },
  together: { look: [0.2, 0.05, 0], azimuth: -0.14, elevation: 0.1, width: 15.8, height: 8.2, drift: 0.03 },
};

const NARROW: Partial<Record<PhaseId, Partial<Shot>>> = {
  overview: { look: [0.0, -0.35, 0], width: 13.8, height: 11.0, azimuth: -0.04, drift: 0.015 },
  oligodendrocyte: { look: [-0.85, -1.12, 0.08], width: 6.2, height: 5.0, drift: 0.015 },
  astrocyte: { look: [1.55, 1.15, -0.05], width: 6.8, height: 5.8, drift: 0.015 },
  'synapse-wrap': { look: [3.35, 0.12, 0.06], width: 5.2, height: 4.4, drift: 0.015 },
  microglia: { look: [3.78, -1.85, 0.55], width: 4.4, height: 3.6, drift: 0.015 },
  together: { look: [0.0, -0.25, 0], width: 13.8, height: 11.0, azimuth: -0.04, drift: 0.015 },
};

const widePath = createCameraPath(glia.phases, SHOTS);
const narrowPath = createCameraPath(
  glia.phases,
  Object.fromEntries(Object.entries(SHOTS).map(([id, shot]) => [id, { ...shot, ...NARROW[id as PhaseId] }])) as Record<PhaseId, Shot>,
);

/** Returns the camera pose at any moment. */
export const cameraAt = (time: number, aspect: number, compact: boolean) => (compact ? narrowPath : widePath)(time, aspect);

/** Smooth spotlight pulse for a phase. */
function focus(phase: PhaseId, time: number): number {
  const { start, end } = phaseRange(glia, phase);
  return pulse(time, start, end + 0.5, 0.9);
}

/** Returns zone brightness levels (0=neuron, 1=oligo, 2=myelin, 3=astrocyte, 4=vessel, 5=microglia). */
export function levelsAt(time: number): number[] {
  const ov = focus('overview', time);
  const ol = focus('oligodendrocyte', time);
  const as = focus('astrocyte', time);
  const sy = focus('synapse-wrap', time);
  const mi = focus('microglia', time);
  const tg = focus('together', time);
  const breath = (phase: number) => 0.06 * Math.sin(time * 1.9 + phase);

  const neuron = mix(0.42, 0.92, Math.max(tg, sy * 0.65, as * 0.25)) + 0.04 * Math.sin(time * 1.4);
  const oligo = mix(0.44, 0.96, Math.max(ov, tg * 0.85)) + ol * (0.48 + breath(1));
  const myelin = mix(0.46, 0.92, Math.max(ov * 0.85, tg * 0.8)) + ol * (0.46 + breath(2));
  const astro = mix(0.44, 0.96, Math.max(ov, tg * 0.85)) + Math.max(as, sy) * (0.46 + breath(3));
  const vessel = mix(0.4, 0.86, Math.max(ov * 0.75, tg * 0.65)) + as * (0.45 + breath(4));
  // Microglia stays stronger so it has clear volume & rim in both dark and light themes.
  const micro = mix(0.6, 1.08, Math.max(ov, tg * 0.85)) + mi * (0.48 + breath(5));
  return [neuron, oligo, myelin, astro, vessel, micro];
}

/** Opening reveal distance (high enough so along=20 non-signalling parts stay fully lit). */
export const revealAt = (time: number) => mix(1.4, 30, ramp(time, OVERVIEW_REVEAL.start - 2.0, OVERVIEW_REVEAL.start + 1.4));

/** Active warm electrical signal along the neuron axon during the final step. */
export function signalProgressAt(time: number): number | undefined {
  if (time <= TOGETHER_SIGNAL.start || time >= TOGETHER_SIGNAL.end) return undefined;
  return clamp01((time - TOGETHER_SIGNAL.start) / (TOGETHER_SIGNAL.end - TOGETHER_SIGNAL.start));
}

/** Returns TravellingSignal array for glowMaterials.ts. */
export function signalsAt(time: number): TravellingSignal[] {
  const share = signalProgressAt(time);
  if (share === undefined) return [];
  return [{
    at: mix(-0.8, 10.2, share),
    tail: 0.9,
    strength: pulse(time, TOGETHER_SIGNAL.start, TOGETHER_SIGNAL.end, 0.35),
  }];
}

/** Smooth offset applied to the microglia as it glides toward the debris, embraces it, and relaxes. */
export function microgliaOffsetAt(time: number): Spot {
  const approach = ease(ramp(time, MICROGLIA_CLEAR.start, MICROGLIA_CLEAR.start + 2.4));
  const settle = ease(ramp(time, MICROGLIA_CLEAR.end - 0.6, MICROGLIA_CLEAR.end + 1.4));
  const shift = approach * (1 - settle * 0.45);
  const idleX = 0.04 * Math.sin(time * 1.1);
  const idleY = 0.03 * Math.cos(time * 0.9);
  return [
    (DEBRIS_AT[0] - MICRO_BASE[0]) * 0.56 * shift + idleX,
    (DEBRIS_AT[1] - MICRO_BASE[1]) * 0.56 * shift + idleY,
    (DEBRIS_AT[2] - MICRO_BASE[2]) * 0.56 * shift,
  ];
}

/** Scale of the cellular debris cluster: 1 before engulfment, smoothly shrinks & fades inside the microglia's arms. */
export function debrisScaleAt(time: number): number {
  const engulfed = ease(ramp(time, MICROGLIA_CLEAR.start + 1.9, MICROGLIA_CLEAR.end - 0.8));
  return clamp01(1 - engulfed);
}

/** Nutrient beads travelling in a clear right-side lane: blood vessel → astrocyte soma → bare axon. */
export function nutrientBeadsAt(time: number): BeadState[] {
  const active = Math.max(
    pulse(time, NUTRIENT_FLOW.start, NUTRIENT_FLOW.end + 0.5, 0.45),
    0.7 * pulse(time, TOGETHER_SIGNAL.start, TOGETHER_SIGNAL.end, 0.5),
  );
  if (active <= 0.001) return [];
  const path = [
    new Vector3(1.26, 2.66, -0.35),
    new Vector3(1.48, 2.02, 0.14),
    new Vector3(ASTRO_CENTER[0] + 0.16, ASTRO_CENTER[1] + 0.08, 0.46),
    new Vector3(1.94, 0.42, 0.38),
    new Vector3(BARE_CONTACT[0] + 0.14, BARE_CONTACT[1] + 0.02, 0.32),
  ];
  const curve = new CatmullRomCurve3(path);
  return Array.from({ length: NUTRIENT_COUNT }, (_, i) => {
    const t = ((time * 0.34 + i / NUTRIENT_COUNT) % 1 + 1) % 1;
    const p = curve.getPointAt(t);
    const fade = Math.sin(t * Math.PI) ** 0.45;
    return { at: [p.x, p.y, p.z], size: 0.125, strength: active * fade * 1.0 };
  });
}

/** Excess K⁺ ions travelling in a clear left-side lane: bare axon → astrocyte soma (after the signal passes in the final step). */
export function potassiumBeadsAt(time: number): BeadState[] {
  const active = Math.max(
    pulse(time, POTASSIUM_CLEAR.start, POTASSIUM_CLEAR.end + 0.4, 0.45),
    0.7 * pulse(time, TOGETHER_K_WINDOW.start, TOGETHER_K_WINDOW.end, 0.35),
  );
  if (active <= 0.001) return [];
  return Array.from({ length: POTASSIUM_COUNT }, (_, i) => {
    const t = ((time * 0.28 + i / POTASSIUM_COUNT + 0.17) % 1 + 1) % 1;
    const sway = (scatter(i + 40) - 0.5) * 0.16;
    const x = mix(1.56 + sway, ASTRO_CENTER[0] - 0.22, t);
    const y = mix(-0.1, ASTRO_CENTER[1] - 0.12, t);
    const z = mix(0.32, 0.48, t);
    const fade = Math.sin(t * Math.PI) ** 0.5;
    return { at: [x, y, z], size: 0.115, strength: active * fade * 1.0 };
  });
}

/** Leftover neurotransmitter beads in the synaptic cleft swept into the astrocyte's cupped arms. */
export function spilloverBeadsAt(time: number): BeadState[] {
  const active = Math.max(
    pulse(time, SYNAPSE_WRAP.start, SYNAPSE_WRAP.end + 0.4, 0.45),
    0.8 * pulse(time, TOGETHER_SPILLOVER_WINDOW.start, TOGETHER_SPILLOVER_WINDOW.end, 0.25),
  );
  if (active <= 0.001) return [];
  return Array.from({ length: SPILLOVER_COUNT }, (_, i) => {
    const t = ((time * 0.32 + i / SPILLOVER_COUNT) % 1 + 1) % 1;
    const targetY = i % 2 === 0 ? 0.24 : -0.44;
    const x = mix(SYNAPSE_AT[0] + (scatter(i + 90) - 0.5) * 0.12, 4.18, t);
    const y = mix(SYNAPSE_AT[1], targetY, t);
    const z = mix(0.28, 0.26, t);
    const fade = Math.sin(t * Math.PI) ** 0.5;
    return { at: [x, y, z], size: 0.09, strength: active * fade * 1.0 };
  });
}

/** Returns the live world position of any label anchor (so microglia label follows the moving cell). */
export function locateAnchor(model: GliaModel, id: LabelId, time: number): Spot {
  if (id === 'microglia') {
    const off = microgliaOffsetAt(time);
    return [model.microgliaBase[0] + off[0], model.microgliaBase[1] + off[1], model.microgliaBase[2] + off[2] + 0.15];
  }
  return model.anchors[id];
}

/** Visibility of each label (0–1) during its step. */
export function labelStrength(id: LabelId, time: number): number {
  const window = (phase: PhaseId) => {
    const { start, end } = phaseRange(glia, phase);
    return ramp(time, start + 0.9, start + 1.5) * (1 - ramp(time, end - 0.15, end + 0.35));
  };
  switch (id) {
    case 'neuron': return window('overview');
    case 'oligodendrocyte': return clamp01(window('overview') + window('oligodendrocyte'));
    case 'myelin': return window('oligodendrocyte');
    case 'astrocyte': return clamp01(window('overview') + window('astrocyte') + window('synapse-wrap'));
    case 'vessel': return window('astrocyte');
    case 'nutrients': return window('astrocyte');
    case 'potassium': return window('astrocyte');
    case 'synapse': return window('synapse-wrap');
    case 'microglia': return clamp01(window('overview') + window('microglia'));
    case 'debris': return window('microglia') * (1 - ramp(time, MICROGLIA_CLEAR.end - 1.3, MICROGLIA_CLEAR.end - 0.5));
  }
}

const pickable = new MeshBasicMaterial({ side: DoubleSide });

/** Returns which part a ray hits first, accounting for the microglia's live position. */
export function partAt(model: GliaModel, ray: Raycaster, time: number): LabelId | undefined {
  const microMesh = new ThreeMesh(model.microglia, pickable);
  const off = microgliaOffsetAt(time);
  microMesh.position.set(model.microgliaBase[0] + off[0], model.microgliaBase[1] + off[1], model.microgliaBase[2] + off[2]);
  microMesh.updateMatrixWorld();

  const debrisMesh = new ThreeMesh(model.debris, pickable);
  const scale = debrisScaleAt(time);
  if (scale <= 0.05) debrisMesh.visible = false;

  const entries: Array<{ mesh: ThreeMesh; id: LabelId }> = [
    { mesh: new ThreeMesh(model.neuron.cell, pickable), id: 'neuron' },
    { mesh: new ThreeMesh(model.preBulb, pickable), id: 'neuron' },
    { mesh: new ThreeMesh(model.neuron.myelin, pickable), id: 'myelin' },
    { mesh: new ThreeMesh(model.extraAxonA, pickable), id: 'neuron' },
    { mesh: new ThreeMesh(model.extraAxonB, pickable), id: 'neuron' },
    { mesh: new ThreeMesh(model.extraMyelin, pickable), id: 'myelin' },
    { mesh: new ThreeMesh(model.oligo, pickable), id: 'oligodendrocyte' },
    { mesh: new ThreeMesh(model.vessel, pickable), id: 'vessel' },
    { mesh: new ThreeMesh(model.astrocyte, pickable), id: 'astrocyte' },
    { mesh: new ThreeMesh(model.postDendrite, pickable), id: 'neuron' },
    { mesh: microMesh, id: 'microglia' },
    ...(debrisMesh.visible ? [{ mesh: debrisMesh, id: 'debris' as const }] : []),
  ];
  const hits = ray.intersectObjects(entries.map((e) => e.mesh));
  if (!hits.length) return undefined;
  const hitMesh = hits[0]!.object;
  return entries.find((e) => e.mesh === hitMesh)?.id;
}
