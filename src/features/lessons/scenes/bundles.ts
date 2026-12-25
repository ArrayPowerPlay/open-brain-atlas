/**
 * Small helpers for stories on the 3D brain that draw many lines: turning places to the other half, and picking the
 * strands of a bundle by name.
 */
import type { BrainPoint, Place } from '../brain3d/points.ts';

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

/**
 * The area for hearing, as `points` of a story: nearer to the outside of the temporal lobe than the shared place, which lies
 * in the fold. Lit on the surface only, no more than a splinter of the shared one could be seen from the side.
 */
export const HEARING = { auditory: { at: [0.68, 0.075, -0.08], region: 'temporal-lobe', radius: 0.14, approximate: true } } as const satisfies Record<string, BrainPoint>;
