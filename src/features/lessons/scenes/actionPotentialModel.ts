/**
 * Simplified course of one action potential: membrane voltage, channel gates and ion crossings as
 * functions of scene time. The values and the order of events follow the sources cited in the scene data.
 */
import { actionPotential, phaseRange } from '../../../data/lessons/index.ts';
import { keyframes, ramp } from '../drawing/motion.ts';

const rest = phaseRange(actionPotential, 'rest');
const depolarization = phaseRange(actionPotential, 'depolarization');
const peak = phaseRange(actionPotential, 'peak');
const repolarization = phaseRange(actionPotential, 'repolarization');
const hyperpolarization = phaseRange(actionPotential, 'hyperpolarization');
const recovery = phaseRange(actionPotential, 'recovery');

export const REST = -70;
export const THRESHOLD = -55;
export const PEAK = 30;

/** Membrane voltage in millivolts. */
export const voltage = keyframes([
  [rest.end, REST],
  [depolarization.start, THRESHOLD],
  [depolarization.start + 2.4, -18],
  [peak.start + 1.9, PEAK],
  [repolarization.start + 2, -30],
  [repolarization.end, REST],
  [hyperpolarization.start + 2, -78],
  [recovery.start + 4.5, REST],
]);

/** How far the Na⁺ channel's main gate is open (0–1). It opens at the threshold and shuts late in repolarization. */
export const sodiumGate = (time: number) =>
  ramp(time, depolarization.start, depolarization.start + 0.6) *
  (1 - ramp(time, repolarization.end - 1.2, repolarization.end - 0.4));

/** How far the Na⁺ channel's second gate plugs it (0–1). It lets go only after the main gate has shut. */
export const sodiumPlug = (time: number) =>
  ramp(time, peak.start + 1.5, peak.start + 2.3) *
  (1 - ramp(time, hyperpolarization.start + 0.5, hyperpolarization.start + 1.7));

/** How far the K⁺ channel is open (0–1). It opens later than the Na⁺ channel and is slow to close. */
export const potassiumGate = (time: number) =>
  ramp(time, peak.start + 2.6, peak.start + 4.4) *
  (1 - ramp(time, hyperpolarization.start + 2.6, hyperpolarization.end - 0.2));

/** Time one ion needs from its place on one side to its place on the other. */
export const CROSSING_SECONDS = 1.7;

/** Returns evenly spaced start times whose crossings all end by `end`. */
const crossings = (count: number, start: number, end: number) =>
  Array.from({ length: count }, (_, index) => start + ((end - CROSSING_SECONDS - start) * index) / (count - 1));

/** When each Na⁺ sets off into the cell, and each K⁺ out of it. Only a few do: see actionPotentialLayout.ts. */
export const SODIUM_CROSSINGS = crossings(4, depolarization.start, peak.start + 1.5);
export const POTASSIUM_CROSSINGS = crossings(4, peak.start + 3.3, hyperpolarization.start + 3.2);
