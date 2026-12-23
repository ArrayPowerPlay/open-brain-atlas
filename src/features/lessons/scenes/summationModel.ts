/**
 * Simplified adding-up of excitatory and inhibitory inputs in one neuron, as functions of scene time.
 */
import { excitationInhibition, phaseRange } from '../../../data/lessons/index.ts';
import { keyframes, ramp } from '../drawing/motion.ts';

export const REST = -70;
export const THRESHOLD = -55;

/** Course of one input's effect in seconds: it rises, holds for a moment, and has faded at the end. */
const EFFECT = { risen: 2, fading: 2.6, gone: 4.6 };
/** Largest effect of one input in millivolts. Three excitatory ones are just enough to reach the threshold. */
const EXCITATION = 5.15;
const INHIBITION = -6.6;
/** Seconds until the effect of a signal is at its peak. */
export const EFFECT_SECONDS = EFFECT.risen;

/** Seconds a signal travels along an input fibre before it arrives. */
export const TRAVEL = 1.9;

/** One signal reaching the neuron. Inputs 0–2 are excitatory, input 3 is inhibitory. */
interface Arrival {
  input: number;
  time: number;
}

/** Three excitatory signals in quick succession. */
const volley = (time: number): Arrival[] => [0, 1, 2].map((input) => ({ input, time: time + input * 0.5 }));

const balance = phaseRange(excitationInhibition, 'balance');

/** Every signal of the scene, in the order of the phases. */
export const ARRIVALS: readonly Arrival[] = [
  { input: 1, time: phaseRange(excitationInhibition, 'single').start + 1.6 + TRAVEL },
  ...volley(phaseRange(excitationInhibition, 'summation').start + 2 + TRAVEL),
  { input: 3, time: phaseRange(excitationInhibition, 'inhibition').start + 1.6 + TRAVEL },
  { input: 3, time: balance.start + 1.6 + TRAVEL },
  ...volley(balance.start + 1.7 + TRAVEL),
];

/** The effect of one signal some seconds after it arrived. */
const effect = ({ input }: Arrival, age: number) =>
  (input === 3 ? INHIBITION : EXCITATION) * ramp(age, 0, EFFECT.risen) * (1 - ramp(age, EFFECT.fading, EFFECT.gone));

/** Voltage from the inputs alone, without firing. */
const summed = (time: number) =>
  ARRIVALS.reduce((total, arrival) => total + effect(arrival, time - arrival.time), REST);

/** Finds the first moment the inputs reach the threshold. */
function findSpike(): number {
  for (let time = 0; time < balance.end; time += 0.005) if (summed(time) >= THRESHOLD) return time;
  throw new Error('The excitatory inputs never reach the threshold');
}

/** When the neuron fires. */
export const SPIKE_TIME = findSpike();

/** The action potential, in seconds after firing. */
const spike = keyframes([
  [0, THRESHOLD],
  [0.6, 30],
  [1.6, -76],
  [3.6, REST],
]);

/** When the action potential travels along the axon and through its terminals, in seconds after firing. */
export const JOURNEY = { axon: 2.7, terminals: 2.1, end: 3.8 };

/** Voltage at the start of the axon in millivolts. An action potential overrides what is left of the inputs. */
export function voltage(time: number): number {
  const age = time - SPIKE_TIME;
  if (age < 0) return summed(time);
  // From here on, the signals that caused the spike no longer count.
  const later = ARRIVALS.filter((arrival) => arrival.time > SPIKE_TIME);
  return spike(age) + later.reduce((total, arrival) => total + effect(arrival, time - arrival.time), 0);
}

/** Glow of the cell body, from -1 (inhibited) through 0 (rest) to 1 (at the threshold or above). */
export const excitement = (time: number) => {
  const level = (voltage(time) - REST) / (THRESHOLD - REST);
  return Math.min(1, Math.max(-1, level));
};

/** Returns how far (0–1) the current signal of an input has travelled, or undefined when there is none. */
export function inputProgress(input: number, time: number): number | undefined {
  const arrival = ARRIVALS.find((item) => item.input === input && time >= item.time - TRAVEL && time < item.time + 0.25);
  return arrival && ramp(time, arrival.time - TRAVEL, arrival.time + 0.25);
}

/** Returns how strongly the contact of an input glows (0–1) after a signal has arrived. */
export const inputGlow = (input: number, time: number) =>
  Math.min(
    1,
    ARRIVALS.filter((arrival) => arrival.input === input).reduce(
      (total, { time: at }) => total + ramp(time, at - 0.1, at + 0.15) * (1 - ramp(time, at + 1, at + EFFECT.fading)),
      0,
    ),
  );
