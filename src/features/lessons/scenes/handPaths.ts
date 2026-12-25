/**
 * Fibres between the left half of the brain and the right hand, shared by "Moving your hand" and "Learning a movement".
 */
import type { Place } from '../brain3d/points.ts';

/** A place that a bundle passes, and how far its outermost strands lie from it. */
export interface Stop { at: Place; spread: Place }

/** From the hand area of the left motor cortex to the medulla. */
export const COMMAND_DOWN: readonly Stop[] = [
  { at: [0.42, 0.61, 0], spread: [0.07, -0.02, 0.02] }, { at: [0.27, 0.2, 0.02], spread: [0.02, 0, 0.02] }, { at: [0.11, -0.1, 0.05], spread: [0.015, 0, 0.01] },
  { at: [0.07, -0.36, 0.01], spread: [0.015, 0, 0] }, { at: [0.062, -0.57, -0.11], spread: [0.018, 0, 0] },
];
/** Across the middle at the lower end of the medulla, down the cord and out to the right hand. */
export const COMMAND_OUT: readonly Stop[] = [
  { at: [0.062, -0.57, -0.11], spread: [0.018, 0, 0] }, { at: [0, -0.71, -0.165], spread: [0.004, 0.026, 0] }, { at: [-0.05, -0.84, -0.175], spread: [0.015, 0, 0] },
  { at: [-0.05, -1.02, -0.185], spread: [0.015, 0, 0] }, { at: [-0.1, -1.14, -0.17], spread: [0, 0.02, 0] }, { at: [-0.42, -1.24, -0.12], spread: [0, 0.03, 0] }, { at: [-0.8, -1.3, -0.04], spread: [0, 0.03, 0] },
];
/** From the right hand into the cord, on its right side. */
export const HAND_IN: readonly Stop[] = [
  { at: [-0.8, -1.34, -0.06], spread: [0, 0.02, 0] }, { at: [-0.42, -1.29, -0.15], spread: [0, 0.02, 0] }, { at: [-0.1, -1.18, -0.205], spread: [0, 0.015, 0] }, { at: [-0.04, -1.02, -0.2], spread: [0.008, 0, 0] },
];
/** On from there to the right half of the cerebellum. */
export const INTO_CEREBELLUM: readonly Stop[] = [
  ...HAND_IN, { at: [-0.045, -0.72, -0.2], spread: [0.008, 0, 0] }, { at: [-0.14, -0.55, -0.26], spread: [0.01, 0.02, 0] }, { at: [-0.4, -0.45, -0.46], spread: [0.05, 0.07, 0.04] },
];
