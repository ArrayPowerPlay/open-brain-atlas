/**
 * Grows a whole neuron from a seed: cell body, branching dendrites with spines, axon with myelin, and terminals.
 * The same options always give the same neuron. The result is plain Three.js geometry that carries, besides positions:
 * - `zone`: which part a point belongs to (see ZONES); values in between blend two parts
 * - `along`: how far a signal has travelled there, counted from the centre of the cell body and negative in the dendrites
 * - `aura`: where the halo swells to, a direction whose length fades to 0 where a limb grows out of another
 * - `lane`: a number from 0 to 1 per dendrite, so that signals need not arrive everywhere at once; for myelin,
 *   how far out a layer lies
 *
 * Limbs are tapering tubes. Where they meet, their surfaces are pulled onto one smooth common surface, as if the parts
 * had melted together. This is what makes the cell look grown and not assembled.
 */
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, SphereGeometry, Vector3 } from 'three';
import { clamp01, ease, mix } from '../drawing/motion.ts';
import type { Spot } from './cameraPath.ts';
import { createRandom, type Random } from './random.ts';

/** Parts of a neuron in the order in which a signal passes them. Myelin lies around the axon. */
export const ZONES = { dendrites: 0, soma: 1, hillock: 2, axon: 3, terminals: 4, myelin: 5 } as const;

/** Centre and radius of the nucleus, a ball inside the cell body, and of the small nucleolus inside it. */
export const NUCLEUS = { at: [-0.06, 0.05, 0.12], radius: 0.43 } as const;
export const NUCLEOLUS = { at: [0.06, 0.13, 0.32], radius: 0.13 } as const;

export interface NeuronOptions {
  seed: number;
  /** `light` has about a third of the triangles, `far` is only good enough for a blurred neuron in the distance. */
  detail: 'full' | 'light' | 'far';
  /** Places the axon passes through after leaving the cell body, which lies at the origin and has a radius of about 1. */
  axon: readonly Spot[];
  /** Myelin segments, each from one distance along the axon to another, counted from the centre of the cell body. */
  sleeves?: readonly (readonly [from: number, to: number])[];
  /** Number of terminal branches. Each ends in two bulbs. */
  terminals?: number;
  /** Grows the end of the axon in place of the usual terminals, see axonArbor.ts. */
  ending?: GrowEnding;
  /** Leaves out the spines of the dendrites. */
  smooth?: boolean;
}

/** Where the end of the axon starts, how thick the axon is there, and how far a signal has come. */
export interface AxonEnd {
  random: Random;
  at: Vector3;
  heading: Vector3;
  radius: number;
  along: number;
  /** Distance between two rings of a limb. */
  step: number;
}

export type GrowEnding = (end: AxonEnd) => { limbs: Limb[]; bulbs: Bulb[] };

export interface NeuronModel {
  /** The cell itself. Its first `limbs` indices leave out the spines, which are too small for a halo. */
  cell: BufferGeometry;
  limbs: number;
  myelin: BufferGeometry;
  /** Middle line of every dendrite, from the cell body to the second fork. */
  dendrites: Vector3[][];
  /** Returns the place on the axon's middle line at a distance from the centre of the cell body. */
  axonAt: (distance: number) => Vector3;
  /** Centres of the bulbs at the ends of the axon. */
  bulbs: Vector3[];
  /** How far a signal has travelled when it reaches each bulb. */
  bulbWays: number[];
  /** How far signals can travel: to the farthest dendrite tip, the end of the axon, and the farthest bulb. */
  reach: { dendrites: number; axon: number; terminals: number };
}

const DETAIL = {
  full: { sides: 10, stemSides: 24, step: 0.13, body: [64, 44], bulb: [16, 12], spines: 0.19, forks: 3, myelin: [32, 40] },
  light: { sides: 7, stemSides: 14, step: 0.22, body: [40, 26], bulb: [9, 7], spines: 0.3, forks: 3, myelin: [20, 22] },
  far: { sides: 7, stemSides: 9, step: 0.34, body: [24, 16], bulb: [6, 5], spines: 0, forks: 2, myelin: [8, 6] },
} as const;

/** Half axes of the cell body. */
export const BODY = new Vector3(1.08, 0.94, 0.92);
/** How far apart two surfaces may be to melt together: two limbs, and a limb and the cell body. */
const MELT = 0.16;
const BODY_MELT = 0.5;

/** Returns the zone at a distance from the centre of the cell body, on the way into a dendrite and into the axon. */
const dendriteZone = (way: number) => 1 - ease(clamp01((way - 1.25) / 0.8));
const axonZone = (way: number) => 1 + ease(clamp01((way - 1.05) / 0.5)) + ease(clamp01((way - 1.95) / 0.5));

/** Returns zone and distance for a signal on and around the cell body, which signals enter on all sides and leave on the right. */
function aroundBody(point: Vector3): { zone: number; along: number } {
  const distance = point.length();
  const towardsAxon = ease(clamp01((point.x / distance - 0.4) / 0.4));
  return { zone: mix(dendriteZone(distance), axonZone(distance), towardsAxon), along: distance * mix(-1, 1, towardsAxon) };
}

/** A tapering tube: middle line, radius at each point, and what a signal sees there. */
export interface Limb {
  points: Vector3[];
  radii: number[];
  along: number[];
  zones: number[];
  lane: number;
}

/** A ball at the end of a terminal. */
export interface Bulb {
  centre: Vector3;
  radius: number;
  along: number;
}

/** Collects vertices and triangles. */
export class Mesh {
  position: number[] = [];
  normal: number[] = [];
  aura: number[] = [];
  zone: number[] = [];
  along: number[] = [];
  lane: number[] = [];
  index: number[] = [];

  /** Adds a vertex. Without `aura` its halo swells along the normal. */
  add(position: Vector3, normal: Vector3, zone: number, along: number, lane: number, aura = normal) {
    this.position.push(position.x, position.y, position.z);
    this.normal.push(normal.x, normal.y, normal.z);
    this.aura.push(aura.x, aura.y, aura.z);
    this.zone.push(zone);
    this.along.push(along);
    this.lane.push(lane);
  }

  /** Joins two rings of `sides` vertices each. */
  bridge(first: number, second: number, sides: number) {
    for (let side = 0; side < sides; side += 1) {
      const next = (side + 1) % sides;
      this.index.push(first + side, first + next, second + side, second + side, first + next, second + next);
    }
  }

  /** Returns the finished geometry. */
  build(): BufferGeometry {
    const geometry = new BufferGeometry();
    const lists = { position: 3, normal: 3, aura: 3, zone: 1, along: 1, lane: 1 } as const;
    for (const [name, size] of Object.entries(lists)) {
      geometry.setAttribute(name, new BufferAttribute(new Float32Array(this[name as keyof typeof lists]), size));
    }
    geometry.setIndex(this.index);
    geometry.computeBoundingSphere();
    return geometry;
  }
}

/** Returns two directions that stand at right angles to a line and to each other. */
export function crossAxes(tangent: Vector3): [Vector3, Vector3] {
  const helper = Math.abs(tangent.y) < 0.9 ? new Vector3(0, 1, 0) : new Vector3(1, 0, 0);
  const first = new Vector3().crossVectors(tangent, helper).normalize();
  return [first, new Vector3().crossVectors(tangent, first).normalize()];
}

/** Returns the direction of a line of points at one of them. */
export const tangentAt = (points: readonly Vector3[], index: number) =>
  new Vector3().subVectors(points[Math.min(points.length - 1, index + 1)]!, points[Math.max(0, index - 1)]!).normalize();

/** Returns the smooth line through some places, as points about `step` apart. */
export function smoothLine(places: readonly Vector3[], step: number): Vector3[] {
  const line = new CatmullRomCurve3([...places], false, 'centripetal');
  return line.getSpacedPoints(Math.max(3, Math.ceil(line.getLength() / step)));
}

/** Returns the distance along a line up to each of its points, starting from `start`. */
export function distances(points: readonly Vector3[], start: number): number[] {
  let total = start;
  return points.map((point, index) => {
    if (index > 0) total += point.distanceTo(points[index - 1]!);
    return total;
  });
}

/** Typical length of a limb at each level of branching. */
const LENGTHS = [1.25, 1.35, 1.2, 1] as const;

/** Where a limb of a dendrite starts, and what it takes over from the limb it leaves. */
interface Shoot {
  start: Vector3;
  /** Direction of the older limb. The new one starts that way and bends towards its own direction, so forks look soft. */
  heading: Vector3;
  direction: Vector3;
  level: number;
  radius: number;
  along: number;
}

/** Grows a dendrite and everything that branches off it. Adds the limbs to `limbs`; the first one is the main stem. */
export function growDendrite(random: Random, { start, heading, direction, level, radius, along }: Shoot, lane: number, forks: number, step: number, limbs: Limb[]) {
  const last = level >= forks;
  const length = LENGTHS[Math.min(level, 3)]! * random.between(0.8, 1.2);
  const bend = random.direction().multiplyScalar(0.16);
  const current = heading.clone();
  const places = [start.clone()];
  const pieces = 5;
  for (let piece = 0; piece < pieces; piece += 1) {
    // Turn into the new direction, wander a little, and lean outwards but not too far towards or away from the viewer.
    current.lerp(direction, 0.5).add(bend).add(random.direction().multiplyScalar(0.1)).add(start.clone().normalize().multiplyScalar(0.09));
    current.z *= 0.88;
    current.normalize();
    places.push(places.at(-1)!.clone().addScaledVector(current, length / pieces));
  }
  const points = smoothLine(places, step);
  const ways = distances(points, along);
  const end = last ? 0.02 : radius * 0.68;
  const total = ways.at(-1)! - along;
  limbs.push({
    points,
    radii: ways.map((way) => {
      const share = (way - along) / total;
      // The stem flares into the cell body; every limb is a little uneven, like a real one.
      const flare = level === 0 ? 0.26 * Math.exp(-Math.max(0, way - 0.75) / 0.36) : 0;
      return mix(radius, end, share ** 0.85) * (1 + 0.07 * Math.sin(way * 4.1 + lane * 40)) + flare;
    }),
    along: ways.map((way) => -way),
    zones: ways.map(dendriteZone),
    lane,
  });
  if (last) return;
  const [first, second] = crossAxes(current);
  const roll = random.between(0, Math.PI * 2);
  const side = first.multiplyScalar(Math.cos(roll)).addScaledVector(second, Math.sin(roll));
  side.z *= 0.55;
  side.normalize();
  /** Returns the direction that leaves the current one sideways by an angle. */
  const aside = (angle: number) => current.clone().multiplyScalar(Math.cos(angle)).addScaledVector(side, Math.sin(angle)).normalize();
  const tip = { start: points.at(-1)!, heading: current, along: ways.at(-1)! };
  growDendrite(random, { ...tip, direction: aside(random.between(0.2, 0.42)), level: level + 1, radius: end }, lane, forks, step, limbs);
  growDendrite(random, { ...tip, direction: aside(-random.between(0.5, 0.85)), level: level + 1, radius: end * 0.82 }, lane, forks, step, limbs);
  // Now and then a thin twig leaves the middle of a limb.
  if (level > 0 && random.next() < 0.4) {
    const middle = Math.floor(points.length * 0.5);
    const direct = tangentAt(points, middle);
    const twig = { start: points[middle]!, heading: direct, direction: direct.clone().addScaledVector(side, random.next() < 0.5 ? 1 : -1).normalize() };
    growDendrite(random, { ...twig, level: forks, radius: end * 0.6, along: ways[middle]! }, lane, forks, step, limbs);
  }
}

/** Directions in which dendrites leave the cell body: all around it, except where the axon leaves to the right. */
const DENDRITE_DIRECTIONS: readonly Spot[] = [
  [-0.9, 0.36, 0.3], [-0.36, 0.9, -0.28], [0.48, 0.84, 0.22], [-0.9, -0.34, -0.34], [-0.36, -0.9, 0.28], [0.52, -0.82, -0.2],
];

/** The smooth common surface of the cell body, all limbs and all bulbs, given as a distance to it. */
export class Surface {
  /** Straight pieces of all limbs. */
  private readonly pieces: { from: Vector3; to: Vector3; start: number; end: number; limb: number; middle: Vector3; size: number }[];

  private readonly bulbs: readonly Bulb[];

  constructor(limbs: readonly Limb[], bulbs: readonly Bulb[]) {
    this.bulbs = bulbs;
    this.pieces = limbs.flatMap(({ points, radii }, limb) =>
      points.slice(1).map((to, index) => {
        const from = points[index]!;
        const [start, end] = [radii[index]!, radii[index + 1]!];
        return { from, to, start, end, limb, middle: from.clone().lerp(to, 0.5), size: from.distanceTo(to) / 2 + Math.max(start, end) };
      }),
    );
  }

  /** Returns how deep a place lies inside the limb around it, or 0 outside. */
  depthInLimb(place: Vector3): number {
    const way = new Vector3();
    return this.pieces.reduce((deepest, { from, to, start, end, middle, size }) => {
      if (middle.distanceToSquared(place) > size * size) return deepest;
      way.subVectors(to, from);
      const share = clamp01(way.dot(new Vector3().subVectors(place, from)) / way.lengthSq());
      return Math.max(deepest, mix(start, end, share) - way.multiplyScalar(share).add(from).distanceTo(place));
    }, 0);
  }

  /** Returns a function that measures distances near a place, where `size` is the size of the neighbourhood. */
  near(place: Vector3, size: number): (point: Vector3) => number {
    const withBody = place.length() < 1.1 + size + BODY_MELT;
    // Away from the cell body only what is closer than MELT can matter, with a little to spare.
    const reach = size + (withBody ? BODY_MELT : MELT + 0.16);
    const pieces = this.pieces.filter((piece) => piece.middle.distanceToSquared(place) < (piece.size + reach) ** 2);
    const bulbs = this.bulbs.filter(({ centre, radius }) => centre.distanceTo(place) < radius + size + MELT);
    return (point) => {
      // This runs a million times while a neuron grows, so it makes no objects and avoids the slow Math.hypot.
      let result = Infinity;
      let current = -1;
      let nearest = Infinity;
      for (const { from, to, start, end, limb } of pieces) {
        // The pieces of a limb follow one another: only the nearest of them counts.
        if (limb !== current) {
          if (nearest !== Infinity) result = melt(result, nearest);
          current = limb;
          nearest = Infinity;
        }
        const [x, y, z] = [to.x - from.x, to.y - from.y, to.z - from.z];
        const [px, py, pz] = [point.x - from.x, point.y - from.y, point.z - from.z];
        const share = clamp01((px * x + py * y + pz * z) / (x * x + y * y + z * z));
        const [dx, dy, dz] = [px - x * share, py - y * share, pz - z * share];
        nearest = Math.min(nearest, Math.sqrt(dx * dx + dy * dy + dz * dz) - mix(start, end, share));
      }
      if (nearest !== Infinity) result = melt(result, nearest);
      for (const { centre, radius } of bulbs) result = melt(result, point.distanceTo(centre) - radius);
      if (withBody) {
        const scaled = Math.sqrt((point.x / BODY.x) ** 2 + (point.y / BODY.y) ** 2 + (point.z / BODY.z) ** 2);
        result = melt(result, (scaled - 1) * 0.95, BODY_MELT);
      }
      return result;
    };
  }
}

/** How deep inside a limb the surface of a ball is no longer needed, because that of the limb covers it. */
const COVERED = 0.24;

/** Joins two distances so that the surfaces melt together where they are close. */
export function melt(first: number, second: number, reach = MELT): number {
  if (first === Infinity) return second;
  const overlap = Math.max(reach - Math.abs(first - second), 0) / reach;
  return Math.min(first, second) - (overlap * overlap * reach) / 4;
}

/** Corners of a tetrahedron: four measurements towards them give the slope in all three directions. */
const CORNERS = [[1, -1, -1], [-1, -1, 1], [-1, 1, -1], [1, 1, 1]] as const;

/** Returns the direction in which a distance grows fastest: the normal of the surface there. */
function slope(measure: (point: Vector3) => number, point: Vector3): Vector3 {
  const reach = 0.008;
  const probe = new Vector3();
  const result = new Vector3();
  for (const [x, y, z] of CORNERS) {
    const distance = measure(probe.set(point.x + x * reach, point.y + y * reach, point.z + z * reach));
    result.set(result.x + x * distance, result.y + y * distance, result.z + z * distance);
  }
  return result.lengthSq() > 1e-12 ? result.normalize() : result.set(0, 1, 0);
}

/** Pulls a point onto the common surface and returns its normal there. Points deep inside stay where they are, unseen. */
export function settle(measure: (point: Vector3) => number, point: Vector3, outward: Vector3): Vector3 {
  if (measure(point) < -0.45) return outward;
  let normal = slope(measure, point);
  for (const steps of [2, 1]) {
    for (let step = 0; step < steps; step += 1) point.addScaledVector(normal, -measure(point));
    normal = slope(measure, point);
  }
  return normal;
}

/** Adds a limb with a round tip. */
export function addLimb(mesh: Mesh, limb: Limb, sides: number, surface: Surface) {
  const { points, radii } = limb;
  let previous: number | undefined;
  let axis: Vector3 | undefined;
  /** Adds one ring of vertices around the middle line. */
  const addRing = (centre: Vector3, tangent: Vector3, radius: number, item: number, lean = 0) => {
    // Carry the first direction along, so that the tube does not twist.
    axis = axis ? axis.addScaledVector(tangent, -axis.dot(tangent)).normalize() : crossAxes(tangent)[0];
    const second = new Vector3().crossVectors(tangent, axis);
    const measure = surface.near(centre, radius);
    const start = mesh.zone.length;
    // The surface normals of thin limbs are too uneven for a large halo, so it swells straight away from the middle line.
    const fade = ease(clamp01(Math.abs(limb.along[item]! - limb.along[0]!) / 0.4));
    for (let side = 0; side < sides; side += 1) {
      const angle = (side / sides) * Math.PI * 2;
      const outward = axis.clone().multiplyScalar(Math.cos(angle)).addScaledVector(second, Math.sin(angle));
      const point = centre.clone().addScaledVector(outward, radius);
      const normal = settle(measure, point, outward);
      const aura = outward.clone().multiplyScalar(Math.sqrt(1 - lean ** 2)).addScaledVector(tangent, lean).multiplyScalar(fade);
      // Next to the cell body, limb and body agree on every value, so that no edge shows between them.
      const body = aroundBody(point);
      const own = ease(clamp01((point.length() - 1.4) / 0.5));
      mesh.add(point, normal, mix(body.zone, limb.zones[item]!, own), mix(body.along, limb.along[item]!, own), mix(0.5, limb.lane, own), aura);
    }
    if (previous !== undefined) mesh.bridge(previous, start, sides);
    previous = start;
  };
  points.forEach((point, index) => addRing(point, tangentAt(points, index), radii[index]!, index));
  const item = points.length - 1;
  const tangent = tangentAt(points, item);
  for (const share of [0.5, 0.85, 0.99]) {
    addRing(points[item]!.clone().addScaledVector(tangent, radii[item]! * share), tangent, radii[item]! * Math.sqrt(1 - share ** 2), item, share);
  }
}

/** Adds a ball whose surface melts into the limbs around it. */
export function addBall(mesh: Mesh, centre: Vector3, size: Vector3, [across, down]: readonly [number, number], surface: Surface, zone: (point: Vector3) => number, along: (point: Vector3) => number) {
  const ball = new SphereGeometry(1, across, down);
  const source = ball.getAttribute('position');
  const start = mesh.zone.length;
  const covered: boolean[] = [];
  for (let item = 0; item < source.count; item += 1) {
    const outward = new Vector3().fromBufferAttribute(source, item);
    const point = outward.clone().multiply(size).add(centre);
    const depth = surface.depthInLimb(point) / COVERED;
    covered.push(depth > 1);
    const normal = settle(surface.near(point, 0.05), point, outward);
    mesh.add(point, normal, zone(point), along(point), 0.5, normal.clone().multiplyScalar(1 - ease(clamp01(depth))));
  }
  // Leave out what limbs cover: pulled onto the same surface, both would show through each other.
  const corners = [...ball.index!.array];
  for (let corner = 0; corner < corners.length; corner += 3) {
    const triangle = corners.slice(corner, corner + 3);
    if (!triangle.every((item) => covered[item])) mesh.index.push(...triangle.map((item) => start + item));
  }
  ball.dispose();
}

/** Adds small spines to the outer dendrites: a short stalk with a round head. */
function addSpines(mesh: Mesh, random: Random, limb: Limb, spacing: number) {
  const { points, radii, along } = limb;
  const profile = [[0, 0.4], [0.55, 0.34], [0.8, 0.95], [1.1, 1], [1.32, 0.1]] as const;
  let next = random.between(0.2, 1) * spacing;
  for (let index = 1; index < points.length - 1; index += 1) {
    next -= points[index]!.distanceTo(points[index - 1]!);
    if (next > 0 || radii[index]! > 0.2 || along[index]! > -1.7) continue;
    next = spacing * random.between(0.5, 1.6);
    const tangent = tangentAt(points, index);
    const [first, second] = crossAxes(tangent);
    const angle = random.between(0, Math.PI * 2);
    const outward = first.multiplyScalar(Math.cos(angle)).addScaledVector(second, Math.sin(angle)).addScaledVector(tangent, random.between(-0.4, 0.4)).normalize();
    const base = points[index]!.clone().addScaledVector(outward, radii[index]! * 0.85);
    const length = random.between(0.1, 0.17);
    const width = random.between(0.032, 0.05);
    const [side, other] = crossAxes(outward);
    const sides = 6;
    let previous: number | undefined;
    for (const [height, radius] of profile) {
      const start = mesh.zone.length;
      for (let corner = 0; corner < sides; corner += 1) {
        const turn = (corner / sides) * Math.PI * 2;
        const across = side.clone().multiplyScalar(Math.cos(turn)).addScaledVector(other, Math.sin(turn));
        const normal = across.clone().addScaledVector(outward, height > 1 ? 1.4 : height > 0.7 ? 0 : 0.2).normalize();
        mesh.add(base.clone().addScaledVector(outward, length * height).addScaledVector(across, width * radius), normal, ZONES.dendrites, along[index]!, limb.lane);
      }
      if (previous !== undefined) mesh.bridge(previous, start, sides);
      previous = start;
    }
  }
}

/** Grows the branches at the end of the axon. Each forks once more, and each twig ends in a bulb. */
export function growTerminals(random: Random, end: Vector3, heading: Vector3, count: number, radius: number, along: number, step: number): { limbs: Limb[]; bulbs: Bulb[] } {
  const limbs: Limb[] = [];
  const bulbs: Bulb[] = [];
  const [side, up] = crossAxes(heading);
  /** Adds a branch through some places and returns its points and distances. */
  const branch = (places: Vector3[], from: number, to: number, start: number) => {
    const points = smoothLine(places, step);
    const ways = distances(points, start);
    limbs.push({
      points,
      radii: ways.map((way) => mix(from, to, ((way - start) / (ways.at(-1)! - start)) ** 0.7)),
      along: ways,
      zones: ways.map((way) => mix(ZONES.axon, ZONES.terminals, ease(clamp01((way - along) / 0.6)))),
      lane: 0.5,
    });
    return { points, ways };
  };
  for (let item = 0; item < count; item += 1) {
    // Fan out evenly around the axon's direction, more in height than in depth.
    const angle = ((item + 0.5) / count) * Math.PI * 2 + random.between(-0.2, 0.2);
    const outward = up.clone().multiplyScalar(Math.sin(angle) * 1.15).addScaledVector(side, Math.cos(angle) * 0.7);
    const spread = random.between(0.5, 0.75);
    const length = random.between(1.15, 1.5);
    const stem = branch(
      [0, 0.35, 0.7, 1].map((share) => end.clone().addScaledVector(heading, length * share).addScaledVector(outward, spread * length * share ** 1.6)),
      radius * 0.72, 0.065, along,
    );
    const fork = stem.points.at(-1)!;
    const direction = tangentAt(stem.points, stem.points.length - 1);
    const [first, second] = crossAxes(direction);
    const roll = random.between(-0.6, 0.6);
    const apart = second.multiplyScalar(Math.cos(roll)).addScaledVector(first, Math.sin(roll) * 0.7);
    for (const way of [1, -1]) {
      const reach = random.between(0.75, 1.25);
      const twig = branch(
        [0, 0.4, 0.75, 1].map((share) =>
          fork.clone().addScaledVector(direction, reach * share).addScaledVector(apart, way * reach * 0.5 * share ** 1.4).addScaledVector(random.direction(), share * 0.07),
        ),
        0.06, 0.042, stem.ways.at(-1)!,
      );
      bulbs.push({ centre: twig.points.at(-1)!, radius: random.between(0.135, 0.18), along: twig.ways.at(-1)! });
    }
  }
  return { limbs, bulbs };
}

/** Adds one myelin segment: a rounded sleeve around the axon with smaller ones inside, like the layers of a real one. */
export function addSleeve(mesh: Mesh, axonAt: (distance: number) => Vector3, [from, to]: readonly [number, number], [sides, rings]: readonly [number, number]) {
  for (const layer of [0.6, 0.8, 1]) {
    let previous: number | undefined;
    let axis: Vector3 | undefined;
    for (let ring = 0; ring <= rings; ring += 1) {
      // Rings stand closer together at the rounded ends.
      const share = (1 - Math.cos((ring / rings) * Math.PI)) / 2;
      const inset = (1 - layer) * 0.62;
      const way = mix(from + inset, to - inset, share);
      const tangent = new Vector3().subVectors(axonAt(way + 0.05), axonAt(way - 0.05)).normalize();
      axis = axis ? axis.addScaledVector(tangent, -axis.dot(tangent)).normalize() : crossAxes(tangent)[0];
      const second = new Vector3().crossVectors(tangent, axis);
      const nearEnd = Math.min(way - from - inset, to - inset - way) / 0.55;
      const round = Math.sqrt(1 - (1 - clamp01(nearEnd)) ** 2.1);
      const radius = 0.15 + (0.44 * layer - 0.15) * round;
      const lean = nearEnd < 1 ? (1 - clamp01(nearEnd)) ** 1.4 * (share < 0.5 ? -1.6 : 1.6) : 0;
      const start = mesh.zone.length;
      for (let side = 0; side < sides; side += 1) {
        const angle = (side / sides) * Math.PI * 2;
        const outward = axis.clone().multiplyScalar(Math.cos(angle)).addScaledVector(second, Math.sin(angle));
        const point = axonAt(way).addScaledVector(outward, radius);
        mesh.add(point, outward.addScaledVector(tangent, lean).normalize(), ZONES.myelin, way, layer);
      }
      if (previous !== undefined) mesh.bridge(previous, start, sides);
      previous = start;
    }
  }
}

/** Grows a neuron. This takes a noticeable moment, so do it once and keep the result. */
export function growNeuron({ seed, detail, axon, sleeves = [], terminals = 4, ending, smooth = false }: NeuronOptions): NeuronModel {
  const { sides, stemSides, step, body, bulb, spines, forks, myelin: myelinDetail } = DETAIL[detail];
  const random = createRandom(seed);

  const limbs: Limb[] = [];
  const mainLines: Vector3[][] = [];
  DENDRITE_DIRECTIONS.forEach((towards, item) => {
    const direction = new Vector3(...towards).normalize();
    const first = limbs.length;
    const stem = { start: direction.clone().multiplyScalar(0.55), heading: direction, direction, level: 0, radius: random.between(0.2, 0.25), along: 0.55 };
    // Every other dendrite branches once less, so that the crown has gaps to look through.
    growDendrite(random, stem, item / DENDRITE_DIRECTIONS.length, forks - (item % 2), step, limbs);
    // The limb that continues another one directly follows it in the list.
    mainLines.push(limbs.slice(first, first + 2).flatMap(({ points }) => points));
  });
  const dendriteCount = limbs.length;

  const axonLine = smoothLine([new Vector3(0.45, 0, 0), new Vector3(1.3, -0.02, 0), ...axon.map((place) => new Vector3(...place))], step);
  const ways = distances(axonLine, 0.45);
  const axonEnd = ways.at(-1)!;
  limbs.push({
    points: axonLine,
    radii: ways.map((way) => 0.15 + 0.6 * Math.exp(-(Math.max(0, way - 0.55) ** 1.4) / 0.78)),
    along: ways,
    zones: ways.map(axonZone),
    lane: 0.5,
  });
  const tip = { at: axonLine.at(-1)!, heading: tangentAt(axonLine, axonLine.length - 1), radius: 0.15, along: axonEnd };
  const end = ending ? ending({ random, ...tip, step }) : growTerminals(random, tip.at, tip.heading, terminals, tip.radius, tip.along, step);
  limbs.push(...end.limbs);

  const surface = new Surface(limbs, end.bulbs);
  const cell = new Mesh();
  addBall(cell, new Vector3(), BODY, body, surface, (point) => aroundBody(point).zone, (point) => aroundBody(point).along);
  // Limbs that flare into the body are thick there. With few sides their edges would show against the round body.
  limbs.forEach((limb) => addLimb(cell, limb, Math.max(...limb.radii) > 0.3 ? stemSides : sides, surface));
  end.bulbs.forEach(({ centre, radius, along }) =>
    addBall(cell, centre, new Vector3(radius, radius, radius), bulb, surface, () => ZONES.terminals, () => along),
  );
  const limbIndices = cell.index.length;
  if (spines > 0 && !smooth) limbs.slice(0, dendriteCount).forEach((limb) => addSpines(cell, random, limb, spines));

  /** Finds the place at a distance along the axon. */
  const axonAt = (distance: number) => {
    const next = Math.max(1, ways.findIndex((way) => way >= distance));
    const [before, after] = [ways[next - 1]!, ways[next]!];
    return axonLine[next - 1]!.clone().lerp(axonLine[next]!, clamp01((distance - before) / (after - before)));
  };
  const myelin = new Mesh();
  sleeves.forEach((span) => addSleeve(myelin, axonAt, span, myelinDetail));

  return {
    cell: cell.build(),
    limbs: limbIndices,
    myelin: myelin.build(),
    dendrites: mainLines,
    axonAt,
    bulbs: end.bulbs.map(({ centre }) => centre),
    bulbWays: end.bulbs.map((bulb) => bulb.along),
    reach: {
      dendrites: Math.min(...limbs.slice(0, dendriteCount).flatMap(({ along }) => along)),
      axon: axonEnd,
      terminals: Math.max(...end.bulbs.map(({ along }) => along)),
    },
  };
}
