/**
 * Moments of the extra pictures that must fit the signals on the 3D brain: throws and grip. causes.test.ts compares them.
 */
import { cerebellumLearning, handMovement, phaseRange } from '../../../../data/lessons/index.ts';

const PRACTICE = phaseRange(cerebellumLearning, 'practice');
const SMOOTH = phaseRange(cerebellumLearning, 'smooth');
/** Seconds that a ball flies. */
export const FLIGHT = 1.1;
/** When each ball leaves the hand, where it lands, and until when its error is shown. */
export const THROWS = [
  { start: phaseRange(cerebellumLearning, 'throw').start + 5.7, x: 170, y: 140, until: phaseRange(cerebellumLearning, 'correct').start },
  { start: PRACTICE.start + 1.4, x: 143, y: 118, until: PRACTICE.start + 3.8 },
  { start: PRACTICE.start + 3.5, x: 118, y: 99, until: PRACTICE.start + 5.8 },
  { start: PRACTICE.start + 5.6, x: 101, y: 86, until: PRACTICE.end },
  { start: SMOOTH.start + 1.6, x: 93, y: 80, until: 0 },
  { start: SMOOTH.start + 3.9, x: 90, y: 82, until: 0 },
];

/** The command arrives at the muscle, and the messenger is released. */
export const ARRIVE = phaseRange(handMovement, 'muscle').start + 3.3;
export const RELEASE = ARRIVE + 0.9;
