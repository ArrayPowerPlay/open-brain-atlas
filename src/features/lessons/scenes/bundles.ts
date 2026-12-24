/**
 * Small helpers for stories on the 3D brain that draw many lines: turning places to the other half, and picking the
 * strands of a bundle by name.
 */
import type { Place } from '../brain3d/points.ts';

/** A place on a bundle, and how far its outermost strands lie from the middle one there. */
export interface Stop {
  at: Place;
  spread: Place;
}

/** Turns a place to the other half of the brain. */
export const mirror = ([x, y, z]: Place): Place => [-x, y, z];

/** Turns a bundle to the other half. */
export const mirrored = (stops: readonly Stop[]): Stop[] => stops.map(({ at, spread }) => ({ at: mirror(at), spread: mirror(spread) }));

/** Returns the names of all lines, or of those whose name begins with one of the given words. */
export const named = (paths: object, ...names: string[]) => Object.keys(paths).filter((id) => names.length === 0 || names.some((name) => id.startsWith(name)));
