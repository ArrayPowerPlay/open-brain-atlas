/**
 * Grows a stretch of a single axon seen from close by, bare or wrapped in myelin, with the terminals at its end, and a
 * cell that wraps myelin around it. The shapes carry the same attributes as a whole neuron (see neuronModel.ts), so the
 * same glass and the same signals work on them. The same options always give the same shapes.
 */
import { BufferGeometry, Vector3 } from 'three';
import { clamp01, ease, mix } from '../drawing/motion.ts';
import type { Spot } from './cameraPath.ts';
import {
  addBall, addLimb, BODY, crossAxes, distances, growDendrite, growTerminals, Mesh, smoothLine, Surface, tangentAt, ZONES, type Limb,
} from './neuronModel.ts';
import { createRandom } from './random.ts';

export type Detail = 'full' | 'light';

const DETAIL = {
  full: { sides: 22, twigSides: 10, step: 0.2, bulb: [14, 10], sheath: { sides: 28, rings: 26 }, body: [32, 22], armSides: 10 },
  light: { sides: 14, twigSides: 7, step: 0.26, bulb: [9, 7], sheath: { sides: 18, rings: 16 }, body: [20, 14], armSides: 7 },
} as const;

/** The functions for neurons melt everything near the origin into a cell body. A fibre has none, so it grows out here. */
const FAR_AWAY = new Vector3(0, 0, 200);

/** Layers of a piece of myelin as shares of its thickness, from the inside out. */
const LAYERS = [0.4, 0.6, 0.8, 1] as const;

export interface FibreOptions {
  seed: number;
  detail: Detail;
  /** Places that the axon passes through. */
  line: readonly Spot[];
  /** Distance along the axon of the first place. */
  start: number;
  radius: number;
  /** Pieces of myelin, each from one distance along the axon to another, and how far they reach from its middle. */
  sheaths?: { spans: readonly (readonly [from: number, to: number])[]; radius: number };
  /** Number of terminal branches. Each ends in two bulbs. */
  terminals: number;
}

export interface Fibre {
  axon: BufferGeometry;
  myelin: BufferGeometry;
  /** Which indices of the myelin belong to its outermost layer; a halo needs only that one. */
  outerLayer: { start: number; count: number };
  /** Returns the middle of the axon at a distance along it. */
  axonAt: (distance: number) => Vector3;
  /** Centres of the bulbs at the end. */
  bulbs: Vector3[];
  /** Distance along the axon at which it branches, and that of the farthest bulb. */
  reach: { axon: number; terminals: number };
}

/** Returns two directions at right angles to the axon: one as far up as possible, one towards the viewer. */
export function around(axonAt: Fibre['axonAt'], distance: number): { up: Vector3; front: Vector3 } {
  const tangent = axonAt(distance + 0.05).sub(axonAt(distance - 0.05)).normalize();
  const front = tangent.clone().cross(new Vector3(0, 1, 0)).normalize();
  return { up: front.clone().cross(tangent).normalize(), front };
}

/** Adds one layer of a piece of myelin: a sleeve that closes in on the axon at both ends. */
function addLayer(
  mesh: Mesh, axonAt: Fibre['axonAt'], [from, to]: readonly [number, number], layer: number,
  size: { axon: number; sheath: number }, { sides, rings }: { sides: number; rings: number },
) {
  let previous: number | undefined;
  // Every layer covers the ends of the ones below it, as the wraps of real myelin do.
  const inset = (1 - layer) * 0.3;
  const [first, last] = [from + inset, to - inset];
  const widest = mix(size.axon, size.sheath, layer);
  for (let ring = 0; ring <= rings; ring += 1) {
    // Rings stand closer together at the rounded ends.
    const way = mix(first, last, (1 - Math.cos((ring / rings) * Math.PI)) / 2);
    const nearEnd = clamp01(Math.min(way - first, last - way) / 0.42);
    const radius = mix(size.axon * 1.01, widest, Math.sqrt(1 - (1 - nearEnd) ** 2.2));
    const lean = (1 - nearEnd) ** 1.4 * (way - first < last - way ? -1.6 : 1.6);
    const { up, front } = around(axonAt, way);
    const tangent = up.clone().cross(front);
    const centre = axonAt(way);
    const start = mesh.zone.length;
    for (let side = 0; side < sides; side += 1) {
      const angle = (side / sides) * Math.PI * 2;
      const outward = up.clone().multiplyScalar(Math.cos(angle)).addScaledVector(front, Math.sin(angle));
      const point = centre.clone().addScaledVector(outward, radius);
      mesh.add(point, outward.addScaledVector(tangent, lean).normalize(), ZONES.myelin, way, layer);
    }
    if (previous !== undefined) mesh.bridge(previous, start, sides);
    previous = start;
  }
}

/** Grows an axon with its myelin and terminals. */
export function growFibre({ seed, detail, line, start, radius, sheaths, terminals }: FibreOptions): Fibre {
  const { sides, twigSides, step, bulb, sheath } = DETAIL[detail];
  const points = smoothLine(line.map((place) => new Vector3(...place).add(FAR_AWAY)), step);
  const ways = distances(points, start);
  const length = ways.at(-1)!;
  const stem: Limb = {
    points,
    // Slightly uneven, like a real axon.
    radii: ways.map((way) => radius * (1 + 0.035 * Math.sin(way * 2.3 + seed) + 0.02 * Math.sin(way * 5.1))),
    along: ways,
    zones: ways.map(() => ZONES.axon),
    lane: 0.5,
  };
  const end = growTerminals(createRandom(seed), points.at(-1)!, tangentAt(points, points.length - 1), terminals, radius, length, step * 0.7);
  const surface = new Surface([stem, ...end.limbs], end.bulbs);
  const cell = new Mesh();
  addLimb(cell, stem, sides, surface);
  end.limbs.forEach((limb) => addLimb(cell, limb, twigSides, surface));
  end.bulbs.forEach(({ centre, radius: size, along }) =>
    addBall(cell, centre, new Vector3(size, size, size), bulb, surface, () => ZONES.terminals, () => along),
  );

  /** Finds the place at a distance along the axon, before the first and after the last point in a straight line. */
  const axonAt = (distance: number) => {
    const found = ways.findIndex((way) => way >= distance);
    const next = found === -1 ? ways.length - 1 : Math.max(1, found);
    const [before, after] = [ways[next - 1]!, ways[next]!];
    return points[next - 1]!.clone().lerp(points[next]!, (distance - before) / (after - before)).sub(FAR_AWAY);
  };

  const myelin = new Mesh();
  let outer = 0;
  if (sheaths) {
    // All outermost layers come last: they are drawn over the inner ones, and the halo can use them alone.
    for (const layer of LAYERS) {
      outer = myelin.index.length;
      sheaths.spans.forEach((span) => addLayer(myelin, axonAt, span, layer, { axon: radius, sheath: sheaths.radius }, sheath));
    }
  }
  return {
    axon: cell.build().translate(-FAR_AWAY.x, -FAR_AWAY.y, -FAR_AWAY.z),
    myelin: myelin.build(),
    outerLayer: { start: outer, count: myelin.index.length - outer },
    axonAt,
    bulbs: end.bulbs.map(({ centre }) => centre.clone().sub(FAR_AWAY)),
    reach: { axon: length, terminals: Math.max(...end.bulbs.map(({ along }) => along)) },
  };
}

export interface WrappingCellOptions {
  seed: number;
  detail: Detail;
  /** Centre of the cell body, and its size compared with that of a neuron. */
  at: Spot;
  size: number;
  /** The piece of myelin that one arm wraps: where on which axon, and how far it reaches from the axon's middle. */
  wraps: { axonAt: Fibre['axonAt']; from: number; to: number; radius: number };
  /** Directions of its other arms, which lead away to axons that are not part of the scene. */
  others: readonly Spot[];
}

/** How many times the arm of a wrapping cell goes round the myelin before it thins out. */
const TURNS = 1.75;

/**
 * Grows a cell that makes myelin. Its `along` counts how far away from the picture's subject a point is: about 0 on the
 * arm that wraps the axon, and growing along the others. With a small `reveal` the others therefore fade into the dark.
 */
export function growWrappingCell({ seed, detail, at, size, wraps, others }: WrappingCellOptions): BufferGeometry {
  const { body, armSides, step: usual } = DETAIL[detail];
  // Measured on the scale of a neuron, on which this small cell is grown.
  const step = (usual * 0.85) / size;
  const random = createRandom(seed);
  const centre = new Vector3(...at);
  /** Returns a place of the scene as seen from the cell, in which its body is as large as that of a neuron. */
  const local = (place: Vector3) => place.sub(centre).divideScalar(size);

  // The arm meets the myelin on the side of the cell, then winds around it.
  const { up, front } = around(wraps.axonAt, wraps.from);
  const towards = centre.clone().sub(wraps.axonAt(wraps.from));
  const meets = Math.atan2(towards.dot(front), towards.dot(up));
  const pieces = Math.ceil(TURNS * 14);
  const coil = Array.from({ length: pieces + 1 }, (_, piece) => {
    const share = piece / pieces;
    const way = mix(wraps.from, wraps.to, share);
    const angle = meets - share * TURNS * Math.PI * 2;
    const axes = around(wraps.axonAt, way);
    const outward = axes.up.multiplyScalar(Math.cos(angle)).addScaledVector(axes.front, Math.sin(angle));
    return local(wraps.axonAt(way).addScaledVector(outward, wraps.radius + 0.012 + 0.25 * (1 - share) ** 24));
  });
  const heading = coil[0]!.clone().normalize();
  const reach = coil[0]!.length();
  const sway = crossAxes(heading)[1].multiplyScalar(0.22);
  const points = smoothLine([
    heading.clone().multiplyScalar(0.5),
    heading.clone().multiplyScalar(mix(0.5, reach, 0.4)).add(sway),
    heading.clone().multiplyScalar(mix(0.5, reach, 0.75)).addScaledVector(sway, 0.4),
    ...coil,
  ], step);
  const ways = distances(points, 0.5);
  const total = ways.at(-1)!;
  const limbs: Limb[] = [{
    points,
    radii: ways.map((way) => mix(0.17, 0.012 / size, ease(clamp01((way - reach) / (total - reach)))) + 0.3 * Math.exp(-Math.max(0, way - 0.75) / 0.36)),
    along: ways.map(() => 0),
    zones: ways.map(() => ZONES.soma),
    lane: 0.5,
  }];
  others.forEach((towardsOther, index) => {
    const direction = new Vector3(...towardsOther).normalize();
    const shoot = { start: direction.clone().multiplyScalar(0.55), heading: direction, direction, level: 0, radius: 0.15, along: 0.55 };
    growDendrite(random, shoot, index / others.length, 2, step, limbs);
  });
  const surface = new Surface(limbs, []);
  const mesh = new Mesh();
  addBall(mesh, new Vector3(), BODY, body, surface, () => ZONES.soma, () => 0);
  limbs.forEach((limb) => addLimb(mesh, limb, armSides, surface));
  // The whole cell is one part; there is nothing to tell apart by light.
  mesh.zone.fill(ZONES.soma);
  return mesh.build().scale(size, size, size).translate(...at);
}
