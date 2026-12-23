/**
 * Shapes of the inputs that end on a neuron: a thin fibre that widens into an ending. An excitatory ending is a round
 * bulb, an inhibitory one a broad flat foot, so that the two can be told apart without colour.
 *
 * The geometry carries what the materials of glowMaterials.ts read. `along` counts from the far end of the fibre, plus
 * `LANE` for every further input of the same shape, so that each can have a signal of its own. `zone` fades to 0 at the
 * far end.
 */
import { Vector3, type BufferGeometry } from 'three';
import { clamp01, ease, scatter } from '../drawing/motion.ts';
import { crossAxes, distances, Mesh, smoothLine, tangentAt } from '../stage3d/neuronModel.ts';

/** Difference in `along` between two inputs. */
export const LANE = 100;

/** Half thickness and radius of each kind of ending, and how boxy it is (2 is round). */
export const ENDINGS = {
  excitatory: { half: 0.36, radius: 0.38, boxy: 2 },
  inhibitory: { half: 0.23, radius: 0.54, boxy: 2.7 },
} as const;
export type InputKind = keyof typeof ENDINGS;

const FIBRE = 0.085;
/** How softly the fibre widens into the ending. */
const MELT = 0.2;

/** Sides of a fibre, smallest distance between its rings, and rings of an ending. */
export const FINENESS = {
  full: { sides: 24, step: 0.12, cap: 16 },
  light: { sides: 18, step: 0.15, cap: 10 },
} as const;

/** A fibre gets a new ring once it has turned by this angle or run this far, so straight stretches cost little. */
const RING = { turn: { full: 0.07, light: 0.13 }, run: 1 };

/** Joins fibre and ending into one smooth outline. */
function larger(first: number, second: number): number {
  const overlap = Math.max(MELT - Math.abs(first - second), 0) / MELT;
  return Math.max(first, second) + (overlap * overlap * MELT) / 4;
}

/** Returns the radius at a distance from the tip. */
function radiusAt(kind: InputKind, rest: number, seed: number): number {
  const { half, radius, boxy } = ENDINGS[kind];
  const ending = radius * (1 - Math.min(1, Math.abs(rest - half) / half) ** boxy) ** (1 / boxy);
  // Up to the middle of the ending the outline is that of the ending alone, which closes it at the tip.
  if (rest <= half) return ending;
  return larger(ending, FIBRE * (1 + 0.14 * Math.sin(rest * 3.1 + scatter(seed) * 6)));
}

/** One input: the places its fibre passes, the last of which is the tip of the ending. */
export interface InputCourse {
  kind: InputKind;
  places: readonly Vector3[];
}

/** Returns the middle line of an input and the distance from its far end at each point. */
export function courseLine({ places }: InputCourse, step: number): { points: Vector3[]; ways: number[] } {
  const points = smoothLine(places, step);
  return { points, ways: distances(points, 0) };
}

/** Builds all inputs of one kind as one geometry. */
export function buildInputs(courses: readonly InputCourse[], detail: 'full' | 'light'): { shape: BufferGeometry; lengths: number[] } {
  const { sides, step, cap } = FINENESS[detail];
  const mesh = new Mesh();
  const lengths = courses.map((course, item) => {
    const { points, ways } = courseLine(course, step);
    const length = ways.at(-1)!;
    const { half } = ENDINGS[course.kind];
    /** Returns the place and direction of the middle line at a distance from the tip. */
    const at = (rest: number) => {
      const index = Math.min(points.length - 1, Math.max(1, ways.findIndex((way) => way >= length - rest - 1e-6)));
      const share = clamp01((length - rest - ways[index - 1]!) / (ways[index]! - ways[index - 1]!));
      const tangent = tangentAt(points, index - 1).lerp(tangentAt(points, index), share).normalize();
      return { centre: points[index - 1]!.clone().lerp(points[index]!, share), tangent };
    };
    /** Direction and distance at the last ring of the fibre. */
    let last: { tangent: Vector3; way: number } | undefined;
    /** Tells whether the fibre needs a ring at a point of its middle line. */
    const needed = (way: number, index: number) => {
      const tangent = tangentAt(points, index);
      // Just before the ending the fibre begins to widen, which takes a ring of its own.
      const widens = length - way < half * 3.4 + step * 2;
      if (last && !widens && last.tangent.angleTo(tangent) < RING.turn[detail] && way - last.way < RING.run) return false;
      last = { tangent, way };
      return true;
    };
    // Rings follow the fibre, then stand closer and closer together towards the tip.
    const rests = [
      ...ways.filter((way, index) => length - way > half * 3.4 && needed(way, index)).map((way) => length - way),
      ...Array.from({ length: cap + 1 }, (_, ring) => half * 3.2 * (1 - Math.sin((ring / cap) * (Math.PI / 2)))),
    ];
    const radii = rests.map((rest) => Math.max(0.0005, radiusAt(course.kind, rest, item)));
    let axis: Vector3 | undefined;
    let previous: number | undefined;
    rests.forEach((rest, ring) => {
      const { centre, tangent } = at(rest);
      axis = axis ? axis.addScaledVector(tangent, -axis.dot(tangent)).normalize() : crossAxes(tangent)[0];
      const second = new Vector3().crossVectors(tangent, axis);
      const [before, after] = [Math.max(0, ring - 1), Math.min(rests.length - 1, ring + 1)];
      // The outline's own slope gives the normal: straight out along the fibre, forwards at the tip.
      const [forward, outward] = ring === rests.length - 1 ? [1, 0] : [radii[before]! - radii[after]!, rests[before]! - rests[after]!];
      const start = mesh.zone.length;
      for (let side = 0; side < sides; side += 1) {
        const angle = (side / sides) * Math.PI * 2;
        const across = axis.clone().multiplyScalar(Math.cos(angle)).addScaledVector(second, Math.sin(angle));
        const normal = across.clone().multiplyScalar(outward).addScaledVector(tangent, forward).normalize();
        const way = length - rest;
        mesh.add(centre.clone().addScaledVector(across, radii[ring]!), normal, ease(clamp01((way - 0.4) / 3.5)), item * LANE + way, 0.5);
      }
      if (previous !== undefined) mesh.bridge(previous, start, sides);
      previous = start;
    });
    return length;
  });
  return { shape: mesh.build(), lengths };
}
