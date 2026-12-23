/**
 * Firing of a dopamine neuron in trials with and without a light and juice, and when the scene shows them.
 * Times inside a trial are in seconds from the moment of the light.
 */
import { dopaminePredictionError, phaseRange } from '../../../data/lessons/index.ts';
import { clamp01, scatter } from '../drawing/motion.ts';

/** What happens in a trial, and how well the neuron has learned that the light announces juice (0–1). */
export interface Trial {
  learned: number;
  light: boolean;
  juice: boolean;
}

export const LIGHT = 0;
export const JUICE = 1.5;
/** First and last moment shown of each trial. */
export const TRIAL_START = -0.8;
export const TRIAL_END = 2.7;

/** Spikes per second when nothing happens. */
export const BASELINE = 4;
/** Highest rate of a burst above the baseline. */
const BURST = 17;
/** Seconds between an event and the middle of the response. */
export const DELAY = 0.17;

/** Highest rate that can occur. */
export const HIGHEST_RATE = BASELINE + BURST;

/** A bump of height 1 around a moment. */
const bump = (time: number, middle: number, width: number) => Math.exp(-(((time - middle) / width) ** 2));

/** Returns the firing rate at a moment of a trial, in spikes per second. */
export function rate({ learned, light, juice }: Trial, time: number): number {
  const expected = light ? learned : 0;
  const burst = expected * bump(time, LIGHT + DELAY, 0.11) + (juice ? 1 - expected : 0) * bump(time, JUICE + DELAY, 0.11);
  // A missing reward keeps the neuron quiet for longer than a burst lasts.
  const dip = juice ? 0 : expected * bump(time, JUICE + DELAY + 0.08, 0.17);
  return (BASELINE + BURST * burst) * (1 - 0.97 * dip);
}

/** Length of the steps in which spikes are drawn by lot. A neuron cannot fire twice within one step. */
const STEP = 0.04;

/** Returns the spike times of one trial. The same trial and seed always give the same spikes. */
export function spikes(trial: Trial, seed: number): number[] {
  const count = Math.round((TRIAL_END - TRIAL_START) / STEP);
  return Array.from({ length: count }, (_, index) => TRIAL_START + (index + scatter(seed * 97 + index)) * STEP).filter(
    (time, index) => scatter(seed * 131 + index * 7 + 0.5) < rate(trial, time) * STEP,
  );
}

/** Trials shown together. */
export const ROWS = 8;

/** One set of trials: what they are, and when the scene plays them. */
export interface Block {
  /** When it takes the place of the set before, and when its trials start to run. */
  appears: number;
  start: number;
  /** Scene seconds that one trial takes on screen. */
  seconds: number;
  /** Trials run one after another instead of all at once. */
  oneByOne: boolean;
  trials: readonly Trial[];
}

/** Builds eight equal trials that are played together. */
function together(start: number, trial: Trial): Block {
  return { appears: start + 0.1, start: start + 1.5, seconds: 4.6, oneByOne: false, trials: Array.from({ length: ROWS }, () => trial) };
}

const learning = phaseRange(dopaminePredictionError, 'learning');

/** Every set of trials, in the order of the phases. */
export const BLOCKS: readonly Block[] = [
  together(phaseRange(dopaminePredictionError, 'baseline').start, { learned: 0, light: false, juice: false }),
  together(phaseRange(dopaminePredictionError, 'surprise').start, { learned: 0, light: false, juice: true }),
  {
    appears: learning.start + 0.1,
    start: learning.start + 1.5,
    seconds: 0.97,
    oneByOne: true,
    trials: Array.from({ length: ROWS }, (_, row) => ({ learned: row / (ROWS - 1), light: true, juice: true })),
  },
  together(phaseRange(dopaminePredictionError, 'predicted').start, { learned: 1, light: true, juice: true }),
  together(phaseRange(dopaminePredictionError, 'omission').start, { learned: 1, light: true, juice: false }),
];

const error = phaseRange(dopaminePredictionError, 'error');

/** When the curves of the three outcomes are drawn at the end. */
export const COMPARISON = [0, 1, 2].map((index) => ({ start: error.start + 1.5 + index * 1.4, end: error.start + 3.1 + index * 1.4 }));

/** Returns the set of trials on screen: the latest one whose phase has begun. */
export function blockAt(time: number): Block {
  return BLOCKS.findLast(({ appears }) => time >= appears) ?? BLOCKS[0]!;
}

/** Returns the row that is playing. When all rows play together it is the first one. */
export const currentRow = ({ start, seconds, oneByOne }: Block, time: number) =>
  oneByOne ? Math.min(ROWS - 1, Math.max(0, Math.floor((time - start) / seconds))) : 0;

/** Returns the moment inside the trial that a row has reached, from `TRIAL_START` to `TRIAL_END`. */
export function rowTime(block: Block, row: number, time: number): number {
  const start = block.start + (block.oneByOne ? row * block.seconds : 0);
  return TRIAL_START + clamp01((time - start) / block.seconds) * (TRIAL_END - TRIAL_START);
}
