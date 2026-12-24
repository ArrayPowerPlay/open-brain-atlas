/**
 * Spike-timing-dependent plasticity as functions of scene time: when A and B fire, how far apart, and how
 * strong their synapse is. Intervals are in milliseconds and positive when A fires first.
 */
import { hebbianStdp, phaseRange } from '../../../data/lessons/index.ts';
import { keyframes, pulse, ramp } from '../drawing/motion.ts';

const hebb = phaseRange(hebbianStdp, 'hebb');
const before = phaseRange(hebbianStdp, 'before');
const after = phaseRange(hebbianStdp, 'after');
const windowPhase = phaseRange(hebbianStdp, 'window');
const variety = phaseRange(hebbianStdp, 'variety');

/** Longest interval shown on either side. */
export const LONGEST = 60;

/** Relative change of the synapse for an interval: up to 1 when A leads, about half as much down when B leads. */
export function change(interval: number): number {
  const distance = Math.abs(interval);
  // The jump between both sides takes only a few milliseconds.
  const jump = 1 - Math.exp(-distance / 1.5);
  return interval >= 0 ? Math.exp(-distance / 17) * jump : -0.6 * Math.exp(-distance / 34) * jump;
}

/** When the window phase runs through all intervals, from B far ahead to A far ahead. */
export const SWEEP = { start: windowPhase.start + 1.5, end: windowPhase.end - 0.9 };

/** Interval between the spikes at a moment of the scene. The window phase sweeps over all of them. */
export const interval = keyframes([
  [after.start + 0.2, 10],
  [after.start + 1, -10],
  [windowPhase.start + 0.2, -10],
  [SWEEP.start, -LONGEST],
  [SWEEP.end, LONGEST],
  [windowPhase.end - 0.4, LONGEST],
  [variety.start + 1, 10],
]);

/** One pair of spikes in scene seconds. */
export interface Pair {
  /** When A fires; its signal then travels to the synapse. */
  sender: number;
  receiver: number;
}

/** Seconds a signal travels from A to the synapse, and seconds until its messengers have crossed the cleft and their effect has reached the body of B. */
export const TRAVEL = 0.75;
export const CROSSING = 0.6;

/** How long before A fires B when it leads. Long intervals are squeezed, or two pairs would run into each other. */
const lead = (gap: number) => 0.9 * (1 - Math.exp(gap / 9));

/** Returns when B fires if A fires at a moment. Milliseconds are stretched so that the order is easy to see. */
export const receiverTime = (sender: number, gap: number) => (gap >= 0 ? sender + TRAVEL + CROSSING + gap * 0.01 : sender - lead(gap));

/** Builds a pair of the scene. */
const pair = (sender: number): Pair => ({ sender, receiver: receiverTime(sender, interval(sender)) });

/** Every pair of spikes, in order. */
export const PAIRS: readonly Pair[] = [
  hebb.start + 1.6, hebb.start + 3.7, hebb.start + 5.8,
  before.start + 1.6, before.start + 3.5, before.start + 5.4, before.start + 7.3,
  after.start + 2.1, after.start + 3.9, after.start + 5.7,
  windowPhase.start + 2.7, windowPhase.start + 4.6, windowPhase.start + 7,
  variety.start + 1.6, variety.start + 3.6, variety.start + 5.6,
].map(pair);

/** Strength of the synapse, 1 at the start. Each pair moves it a step; it starts afresh for the window phase. */
export function strength(time: number): number {
  if (time >= windowPhase.start) {
    const settled = 1 - ramp(time, windowPhase.start, windowPhase.start + 1);
    const swept = pulse(time, SWEEP.start, windowPhase.end, 0.5);
    return 1 + settled * (strength(windowPhase.start - 0.001) - 1) + 0.6 * swept * change(interval(time));
  }
  return PAIRS.filter(({ sender }) => sender >= before.start).reduce((total, { sender, receiver }) => {
    const done = Math.max(sender + TRAVEL, receiver);
    return total + 0.38 * change(interval(sender)) * (sender < after.start ? 1 : 2.4) * ramp(time, done, done + 0.9);
  }, 1);
}
