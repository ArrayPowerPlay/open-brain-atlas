/**
 * Random numbers that are the same on every visit, for shapes that should look irregular but never change.
 */
import { Vector3 } from 'three';

export interface Random {
  /** Returns the next number from 0 up to 1. */
  next: () => number;
  between: (least: number, most: number) => number;
  /** Returns the next direction, a vector of length 1. All directions are equally likely. */
  direction: () => Vector3;
}

/** Creates a row of numbers that depends only on the seed (mulberry32). */
export function createRandom(seed: number): Random {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    between: (least, most) => least + (most - least) * next(),
    direction: () => {
      const height = next() * 2 - 1;
      const angle = next() * Math.PI * 2;
      const flat = Math.sqrt(1 - height * height);
      return new Vector3(Math.cos(angle) * flat, height, Math.sin(angle) * flat);
    },
  };
}
