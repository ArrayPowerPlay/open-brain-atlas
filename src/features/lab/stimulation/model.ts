/**
 * A neuron that adds up its inputs, as a leaky integrate-and-fire model: a steady push lifts the voltage, some of it
 * leaks away, and at the threshold the cell fires an impulse of fixed size and starts again after a short rest.
 * Voltages count from 0 (at rest) to 1 (threshold). Time runs in seconds of the picture, 100 times slower than life.
 * The shape of the model follows Neuronal Dynamics, section 1.3; its numbers are chosen for illustration.
 */
import { keyframes } from '../../lessons/drawing/motion.ts';

export interface Stimulus {
  /** How hard each excitatory input pushes, in percent. */
  strength: number;
  /** Excitatory inputs at work (1–3). */
  inputs: number;
  /** How hard the inhibitory input holds back, in percent. */
  inhibition: number;
}

/** How much slower the picture runs than a real neuron. */
export const SLOWED = 100;
/** Seconds in which the voltage follows the push, and the rest after an impulse. */
const FOLLOW = 1.3;
export const REFRACTORY = 0.35;
/** Push of one input at full strength, compared with the push that just reaches the threshold; and that of full inhibition. */
const EXCITATION = 4 / 3;
const INHIBITION = 2.2;
/** Inhibition cannot pull the voltage below this. */
const FLOOR = -0.6;
/** Seconds that the push needs to follow a change of the settings, because the signals under way still arrive. */
const SETTLE = 0.4;
/** Longest step of the calculation, so that the course does not depend on the frame rate. */
const STEP = 0.005;

/** Returns the steady push of all inputs together. Above 1 the neuron fires. */
export const driveOf = ({ strength, inputs, inhibition }: Stimulus) =>
  Math.max(FLOOR, (EXCITATION * inputs * strength - INHIBITION * inhibition) / 100);

/** Returns the seconds of the picture between two impulses under a steady push, or Infinity when it stays silent. */
export const periodOf = (drive: number) => (drive > 1 ? REFRACTORY + FOLLOW * Math.log(drive / (drive - 1)) : Infinity);

/** Returns the impulses per second of a real neuron. */
export const rateOf = (drive: number) => SLOWED / periodOf(drive);
/** Impulses per second that no push can exceed. */
export const FASTEST = SLOWED / REFRACTORY;

export interface Neuron {
  /** The push as it acts now, which follows the settings softly. */
  drive: number;
  /** Voltage from 0 (rest) to 1 (threshold). */
  level: number;
  /** Seconds since the last impulse. */
  age: number;
}

/** Creates a neuron at rest. */
export const createNeuron = (): Neuron => ({ drive: 0, level: 0, age: 1000 });

/** Moves the neuron forward. `onFire` is told how long before the end of the step it fired. */
export function advance(neuron: Neuron, goal: number, seconds: number, onFire: (ago: number) => void) {
  const steps = Math.max(1, Math.ceil(seconds / STEP - 1e-9));
  const step = seconds / steps;
  for (let index = 1; index <= steps; index += 1) {
    neuron.drive += (goal - neuron.drive) * (1 - Math.exp(-step / SETTLE));
    neuron.age += step;
    if (neuron.age < REFRACTORY) continue;
    neuron.level += (neuron.drive - neuron.level) * (1 - Math.exp(-step / FOLLOW));
    if (neuron.level >= 1) {
      neuron.level = 0;
      neuron.age = 0;
      onFire((steps - index) * step);
    }
  }
}

export const REST = -70;
export const THRESHOLD = -55;
/** The impulse in millivolts, always the same. */
const IMPULSE = keyframes([[0, THRESHOLD], [0.09, 30], [0.22, -75], [REFRACTORY, REST]]);

/** Returns the voltage in millivolts. */
export const voltageOf = ({ level, age }: Neuron) => (age < REFRACTORY ? IMPULSE(age) : REST + (THRESHOLD - REST) * level);
