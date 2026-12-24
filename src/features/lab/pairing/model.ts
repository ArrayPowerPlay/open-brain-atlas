/**
 * How a synapse changes when neuron A and neuron B fire one shortly after the other, again and again. The curve over the
 * interval is the one of the lesson about STDP. Here every round of pairs moves the synapse a step, and the steps get
 * smaller near its limits. How large the steps and the limits are is chosen for illustration.
 */
import { change } from '../../lessons/scenes/stdpModel.ts';

/** Limits of the strength; 1 is the strength at first. The synapse in the picture cannot be drawn beyond them. */
export const LEAST = 0.56;
export const MOST = 1.9;
/** Pairs of impulses that one pair in the picture stands for. */
export const PAIRS_PER_ROUND = 10;
/** Size of the step for the best interval. */
const STEP = 0.2;

/** Returns the strength after one round of pairs. `gap` is in milliseconds and positive when A fires first. */
export function learn(strength: number, gap: number): number {
  const wanted = STEP * change(gap);
  const room = wanted >= 0 ? (MOST - strength) / (MOST - 1) : (strength - LEAST) / (1 - LEAST);
  return Math.min(MOST, Math.max(LEAST, strength + wanted * room));
}

/** Returns the strength after a number of pairs. */
export function train(strength: number, gap: number, pairs: number): number {
  let now = strength;
  for (let round = 0; round < Math.round(pairs / PAIRS_PER_ROUND); round += 1) now = learn(now, gap);
  return now;
}
