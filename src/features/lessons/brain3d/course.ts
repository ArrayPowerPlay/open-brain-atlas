/**
 * The course of a line through named places: a smooth curve, measured so that a signal can run along it at an even speed.
 * Pure numbers, no Three.js.
 */
import type { Place } from './points.ts';

/** Points that every curve is sampled at, at equal distances. */
export const SAMPLES = 56;

export interface Course {
  /** `SAMPLES` places at equal distances from the beginning to the end. */
  places: readonly Place[];
  /** Length in units of the model. */
  length: number;
}

const distance = (a: Place, b: Place) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Returns the place that lies a share of the way from one place to another. */
const between = (a: Place, b: Place, share: number): Place => [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share, a[2] + (b[2] - a[2]) * share];

/**
 * Returns a place on a curve through all given places (centripetal Catmull–Rom, which never makes loops). `at` counts the
 * given places: 1.5 lies between the second and the third.
 */
function onCurve(places: readonly Place[], at: number): Place {
  const index = Math.min(Math.floor(at), places.length - 2);
  const [b, c] = [places[index]!, places[index + 1]!];
  // Beyond the ends the curve goes straight on.
  const a = places[index - 1] ?? between(b, c, -1);
  const d = places[index + 2] ?? between(b, c, 2);
  const times = [0];
  for (const [from, to] of [[a, b], [b, c], [c, d]] as const) times.push(times.at(-1)! + Math.max(Math.sqrt(distance(from, to)), 1e-4));
  const [t0, t1, t2, t3] = times as [number, number, number, number];
  const t = t1 + (t2 - t1) * (at - index);
  const first = between(a, b, (t - t0) / (t1 - t0));
  const middle = between(b, c, (t - t1) / (t2 - t1));
  const last = between(c, d, (t - t2) / (t3 - t2));
  return between(between(first, middle, (t - t0) / (t2 - t0)), between(middle, last, (t - t1) / (t3 - t1)), (t - t1) / (t2 - t1));
}

/** Lays a curve through two or more places. */
export function createCourse(through: readonly Place[]): Course {
  const fine = Array.from({ length: (through.length - 1) * 40 + 1 }, (_, step) => onCurve(through, step / 40));
  const along = [0];
  fine.slice(1).forEach((place, index) => along.push(along[index]! + distance(fine[index]!, place)));
  const length = along.at(-1)!;
  let index = 0;
  const places = Array.from({ length: SAMPLES }, (_, sample) => {
    const wanted = (length * sample) / (SAMPLES - 1);
    while (index < fine.length - 2 && along[index + 1]! < wanted) index += 1;
    const gap = along[index + 1]! - along[index]!;
    return between(fine[index]!, fine[index + 1]!, gap > 0 ? (wanted - along[index]!) / gap : 0);
  });
  return { places, length };
}

/** Returns the place at a distance from the beginning. Before the beginning and beyond the end it stays there. */
export function placeOn({ places, length }: Course, along: number): Place {
  const at = Math.min(Math.max(along / length, 0), 1) * (SAMPLES - 1);
  const index = Math.min(Math.floor(at), SAMPLES - 2);
  return between(places[index]!, places[index + 1]!, at - index);
}
