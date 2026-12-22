/**
 * Helpers for the tests of the quiz engine.
 */
import type { Random } from './random.ts';

/** Returns a repeatable source of random numbers: the same seed always gives the same row. */
export function seeded(seed: number): Random {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}
