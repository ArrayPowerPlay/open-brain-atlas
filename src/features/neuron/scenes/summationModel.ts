/**
 * Simplified adding-up of excitatory and inhibitory inputs in one neuron, as functions of scene time.
 */
import { excitationInhibition, phaseRange } from '../../../data/neuron/index.ts';
import { keyframes, ramp } from '../drawing/motion.ts';

export const REST = -70;
export const THRESHOLD = -55;

/** Rise time of one input's effect in seconds; the effect has faded after about seven times as long. */
const RISE = 0.9;
const EXCITATION = 7;
const INHIBITION = -10;

/** One signal reaching the neuron. Inputs 0–2 are excitatory, input 3 is inhibitory. */
interface Arrival {
  input: number;
  time: number;
}

/** Three excitatory signals in quick succession. */
const volley = (time: number): Arrival[] => [0, 1, 2].map((input) => ({ input, time: time + input * 0.35 }));

const spikePhase = phaseRange(excitationInhibition, 'spike');
const balance = phaseRange(excitationInhibition, 'balance');

/** Every signal of the scene, in the order of the phases. */
export const ARRIVALS: readonly Arrival[] = [
  { input: 1, time: phaseRange(excitationInhibition, 'single').start + 1.3 },
  ...volley(spikePhase.start - 1.1),
  { input: 3, time: phaseRange(excitationInhibition, 'inhibition').start + 1.3 },
  { input: 3, time: balance.start + 1.4 },
  ...volley(balance.start + 1.5),
];

/** The effect of one signal some seconds after it arrived: a quick rise and a slow fade. */
const effect = ({ input }: Arrival, age: number) =>
  age <= 0 ? 0 : (input === 3 ? INHIBITION : EXCITATION) * (age / RISE) * Math.exp(1 - age / RISE);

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
  [0.45, 30],
  [1.1, -76],
  [2.6, REST],
]);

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

/** Seconds a signal travels along an input fibre before it arrives. */
const TRAVEL = 1;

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
      (total, { time: at }) => total + ramp(time, at - 0.1, at + 0.15) * (1 - ramp(time, at + 0.4, at + 1.6)),
      0,
    ),
  );
