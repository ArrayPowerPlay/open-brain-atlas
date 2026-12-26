/**
 * The running experiment "Stimulate a neuron": signals come in at an even beat, and the neuron of model.ts adds them up.
 * Knows nothing about the picture; play.ts turns what happens here into light.
 */
import type { LabSettings } from '../../../data/lab/index.ts';
import { createReporter, type Simulation } from '../simulation.ts';
import { advance, createNeuron, driveOf, rateOf, voltageOf, type Neuron, type Stimulus } from './model.ts';

/** Seconds between two signals of one input, and from when an input's signal is seen until it arrives. */
export const BEAT = 1.8;
export const TRAVEL = 1.1;
/** When the first signal of each input sets off. */
const OFFSETS = [0.6, 0, 1.2, 0.9] as const;
/** The last input holds the neuron back; the others excite it. */
export const INHIBITORY = 3;
/** Seconds that an input needs to follow a change of the settings. */
const SETTLE = 0.3;

/** Seconds after which an impulse has left the picture. */
const GONE = 7;

/** Seconds that the graph looks back, and the time between two of its points. */
export const LOOK_BACK = 5;
const SAMPLE = 1 / 60;

/** One input: how hard it pushes now, and the signal that it has sent last. */
export interface Input {
  power: number;
  arrival: number;
  sent: number;
}

/** One impulse of the neuron. All are equally strong. */
export interface Impulse {
  time: number;
  strength: number;
}

export interface Stimulation extends Simulation {
  neuron: Readonly<Neuron>;
  inputs: readonly Readonly<Input>[];
  /** The neuron's impulses of the last seconds, the oldest first. */
  impulses: readonly Impulse[];
  /** The voltage of the last seconds in millivolts, the newest last. */
  voltages: readonly number[];
  /** Returns the impulses per second that the settings lead to, once the neuron has settled. */
  getRate: () => number;
}

/** Creates the experiment. */
export function createStimulation(settings: LabSettings): Stimulation {
  let stimulus = settings as LabSettings & Stimulus;
  let now = 0;
  const neuron = createNeuron();
  const impulses: Impulse[] = [];
  const voltages: number[] = Array<number>(Math.round(LOOK_BACK / SAMPLE)).fill(voltageOf(neuron));
  let nextSample = SAMPLE;
  const isIdle = driveOf(stimulus) === 0;
  const { tell, complete, ...reporter } = createReporter(isIdle ? 'quiet' : 'waiting');
  let hasFired = false;

  /** Returns how hard an input should push (0–1). */
  const wanted = (input: number) => (input === INHIBITORY ? stimulus.inhibition : input < stimulus.inputs ? stimulus.strength : 0) / 100;
  const inputs: Input[] = OFFSETS.map((offset, input) => ({ power: wanted(input), arrival: offset + TRAVEL - BEAT, sent: 0 }));

  /** Tells what the settings have led to, once it can be seen. */
  function report(fired: boolean) {
    const goal = driveOf(stimulus);
    const free = driveOf({ ...stimulus, inhibition: 0 });
    if (goal > 1) {
      if (!fired) return;
      hasFired = true;
      if (stimulus.inhibition > 0) tell('slowed', { rate: Math.round(rateOf(goal)), free: Math.round(rateOf(free)) });
      else tell('fires', { rate: Math.round(rateOf(goal)) });
      if (stimulus.inputs === 1) complete('one-input');
      return;
    }
    if (Math.abs(neuron.drive - goal) > 0.02 || Math.abs(neuron.level - goal) > 0.04) return;
    if (free > 1) {
      tell('held');
      if (hasFired) complete('silence');
    } else if (goal < 0) tell('lowered');
    else if (goal === 0) tell('quiet');
    else tell('below', { percent: Math.round(goal * 100) });
  }

  /** Moves on by some seconds. */
  function step(seconds: number) {
    now += seconds;
    let fired = false;
    advance(neuron, driveOf(stimulus), seconds, (ago) => {
      impulses.push({ time: now - ago, strength: 1 });
      fired = true;
    });
    while (impulses.length > 0 && impulses[0]!.time < now - GONE) impulses.shift();
    inputs.forEach((input, index) => {
      input.power += (wanted(index) - input.power) * (1 - Math.exp(-seconds / SETTLE));
      if (now >= input.arrival + BEAT - TRAVEL) {
        input.arrival += BEAT;
        input.sent = input.power;
      }
    });
    report(fired);
  }

  return {
    ...reporter,
    neuron,
    inputs,
    impulses,
    voltages,
    getRate: () => rateOf(driveOf(stimulus)),
    set: (next) => {
      const { strength, inputs: count, inhibition } = next as LabSettings & Stimulus;
      if (strength === stimulus.strength && count === stimulus.inputs && inhibition === stimulus.inhibition) return;
      stimulus = next as LabSettings & Stimulus;
      // What was said is about the settings before. The new result takes some seconds to show.
      tell('changed');
    },
    advance: (time) => {
      // Up to each point of the graph in turn, so that no impulse falls between two of them.
      while (nextSample <= time) {
        step(nextSample - now);
        voltages.shift();
        voltages.push(voltageOf(neuron));
        nextSample += SAMPLE;
      }
      if (time > now) step(time - now);
    },
  };
}
