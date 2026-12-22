/**
 * Simplified long-term potentiation and depression at one synapse, as functions of scene time.
 * Everything follows from the signals: they add up to a drive, the drive pushes Mg²⁺ away, and the open
 * NMDA receptors let Ca²⁺ in. How many AMPA receptors there are sets the size of the response.
 */
import { ltpLtd, phaseRange } from '../../../data/neuron/index.ts';
import { clamp01, ramp } from '../drawing/motion.ts';

const before = phaseRange(ltpLtd, 'before');
const strong = phaseRange(ltpLtd, 'strong');
const insertion = phaseRange(ltpLtd, 'insertion');
const stronger = phaseRange(ltpLtd, 'stronger');
const weak = phaseRange(ltpLtd, 'weak');
const weaker = phaseRange(ltpLtd, 'weaker');

/** Returns evenly spaced moments. */
const series = (start: number, count: number, spacing: number) =>
  Array.from({ length: count }, (_, index) => start + index * spacing);

/** The three single signals whose responses are compared. */
export const TESTS = {
  before: before.start + 2.2,
  potentiated: stronger.start + 1.2,
  depressed: weaker.start + 1.2,
} as const;
export type Test = keyof typeof TESTS;

const BURST = series(strong.start + 0.9, 10, 0.4);
const SLOW = series(weak.start + 1.2, 7, 0.8);

/** Every moment at which the sending neuron releases glutamate. */
export const SIGNALS: readonly number[] = [TESTS.before, ...BURST, TESTS.potentiated, ...SLOW, TESTS.depressed];

/** Seconds glutamate needs to cross the gap. */
export const CROSSING = 0.45;

/** Seconds until one signal has its full effect on the voltage of the spine. */
const RISE = 0.4;

/** Effect of one signal over time: a quick rise to 1 and a slower fade. */
export const effect = (age: number) => (age <= 0 ? 0 : (age / RISE) * Math.exp(1 - age / RISE));

/** Returns how strongly all signals together drive the spine. A single signal reaches 1. */
export const drive = (time: number) => SIGNALS.reduce((sum, signal) => sum + effect(time - signal - CROSSING), 0);

/** Returns how far Mg²⁺ has been pushed out of the NMDA receptors: 0 plugs them, 1 leaves them free. */
export const unplugged = (time: number) => clamp01((drive(time) - 1.1) / 0.9);

/** Returns how far glutamate-gated channels are open (0–1). */
export const receptorOpening = (time: number) =>
  Math.min(1, SIGNALS.reduce((sum, signal) => sum + ramp(time, signal + CROSSING, signal + CROSSING + 0.15) * (1 - ramp(time, signal + CROSSING + 0.45, signal + CROSSING + 0.75)), 0));

/** When single Ca²⁺ ions enter: many during strong activity, few during weak activity. */
export const CALCIUM_ENTRIES: readonly number[] = [...series(BURST[4]!, 9, 0.28), SLOW[3]! + 0.6, SLOW[5]! + 0.6];

/** How each AMPA receptor is involved: always there, added by LTP, or removed by LTD. */
export type AmpaRole = 'constant' | 'added' | 'removed';

/** AMPA receptors of the synapse. LTP brings the last two, LTD takes the middle two away. */
export const AMPA_ROLES: readonly AmpaRole[] = ['constant', 'constant', 'removed', 'removed', 'added', 'added'];

/** Returns how completely an AMPA receptor sits in the membrane (0–1). The weak phase starts with a fresh synapse. */
export function inMembrane(role: AmpaRole, order: number, time: number): number {
  const delay = order * 0.7;
  if (role === 'added') {
    return ramp(time, insertion.start + 0.6 + delay, insertion.start + 2.8 + delay) * (time < weak.start + 0.4 ? 1 : 0);
  }
  if (role === 'removed') return 1 - ramp(time, SLOW[5]! + delay, SLOW[5]! + 2 + delay);
  return 1;
}

/** Returns the size of the response to a test signal, compared with the first one. */
export function responseSize(test: Test): number {
  /** Counts the receptors in the membrane when the signal arrives. */
  const count = (time: number) =>
    AMPA_ROLES.reduce((sum, role, index) => sum + inMembrane(role, index % 2, time), 0);
  return count(TESTS[test]) / count(TESTS.before);
}

/** Visibility of the synapse. It fades out and in again where the scene moves on to another synapse. */
export const synapseVisibility = (time: number) =>
  1 - ramp(time, weak.start - 0.1, weak.start + 0.4) * (1 - ramp(time, weak.start + 0.4, weak.start + 0.9));
