/**
 * Timing of the reflex-arc scene, shared by the 3D stage, the SVG fallback and the tests.
 * Every main event starts 1.4–2.6 s after its phase begins and stays active until near the end of the phase.
 */
import { phaseRange, reflexArc } from '../../../data/lessons/index.ts';

/** A start and end time in scene seconds. */
export interface Stretch {
  readonly start: number;
  readonly end: number;
}

const span = (id: (typeof reflexArc.phases)[number]['id'], from: number, to: number): Stretch => {
  const { start, end } = phaseRange(reflexArc, id);
  return { start: start + from, end: end - to };
};

/** Phase 1: heat glows and sensory nerve endings in the fingertip light up. */
export const STIMULUS = span('stimulus', 1.6, 1.0);

/** Phase 2: sensory signal travels up the forearm and into the dorsal horn of the spinal cord. */
export const SENSORY_TRIP = span('spinal-entry', 1.6, 0.8);

/** Phase 3: interneurons in the cord split the signal — excite flexor, inhibit extensor. */
export const RELAY = span('relay', 1.7, 0.9);
export const RELAY_EXCITE: Stretch = { start: RELAY.start + 0.5, end: RELAY.end };
export const RELAY_INHIBIT: Stretch = { start: RELAY.start + 0.8, end: RELAY.end };

/** Phase 4: the motor signal runs out and reaches the flexor muscle; only then does the muscle contract and the hand pull back. */
const withdraw = phaseRange(reflexArc, 'withdraw');
export const MOTOR_TRIP: Stretch = { start: withdraw.start + 1.5, end: withdraw.start + 3.1 };
export const WITHDRAW: Stretch = { start: MOTOR_TRIP.end, end: withdraw.end - 0.6 };

/** Phase 5: the branch to the brain carries the message up, after the withdrawal; it hurts once the message is there. */
const painLater = phaseRange(reflexArc, 'pain-later');
export const PAIN_TRIP: Stretch = { start: painLater.start + 1.6, end: painLater.start + 4 };
export const BRAIN_PAIN: Stretch = { start: PAIN_TRIP.end, end: painLater.end - 0.5 };

/** Phase 6: the pathway from the brain reaches the circuit in the cord and adjusts it. */
const modulation = phaseRange(reflexArc, 'modulation');
export const MODULATION_TRIP: Stretch = { start: modulation.start + 1.7, end: modulation.start + 4.3 };
export const MODULATION_EFFECT: Stretch = { start: MODULATION_TRIP.end, end: modulation.end - 0.6 };
