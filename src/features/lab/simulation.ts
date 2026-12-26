/**
 * What the parts of an experiment have in common: a clock without an end, and a simulation that follows it. A lesson can
 * show any moment again; an experiment only moves forwards, because the visitor may change something at any time.
 */
import type { LabSettings } from '../../data/lab/index.ts';
import type { Localized } from '../../i18n/index.ts';
import { createClock, type Clock } from '../lessons/clock/clock.ts';

/** Words that a simulation brings itself, for one that tells a story step by step. */
export interface Telling {
  title: Localized;
  text: Localized;
  /** Position of the step, from 0, and how many there are. */
  step: number;
  steps: number;
  /** What the visitor has read before this step, so that no difficult word is marked twice. Without it, none is marked at all. */
  before?: readonly Localized[];
}

/** What a simulation has to tell the page. A new object each time something worth telling has happened. */
export interface Report {
  /** Which explanation fits, and the numbers in it. */
  outcome: string;
  numbers: Readonly<Record<string, number>>;
  /** Takes the place of the explanation in the data. */
  telling?: Telling;
  /** Challenges that are done. They stay done. */
  done: readonly string[];
}

export interface Simulation {
  /** Moves on to a moment of the clock. */
  advance: (time: number) => void;
  /** Takes over new settings. What is under way goes on. */
  set: (settings: LabSettings) => void;
  getReport: () => Report;
  /** Calls the listener after every new report. Returns a function that unsubscribes. */
  subscribe: (listener: () => void) => () => void;
  /** Starts a training, for experiments that have one. */
  train?: () => void;
  isTraining?: () => boolean;
  /** Sends one more signal, for experiments in which the visitor can. */
  send?: () => void;
  /** Jumps to a step, for experiments that tell a story. */
  goTo?: (step: number) => void;
  /** Takes back what has built up, for experiments in which something does. */
  reset?: () => void;
}

/** Creates the clock of an experiment. It never ends. */
export const createLabClock = (): Clock => createClock({ duration: Infinity });

/** Keeps the latest report and tells listeners about it. */
export function createReporter(outcome: string, telling?: Telling) {
  const listeners = new Set<() => void>();
  let report: Report = { outcome, numbers: {}, done: [], ...(telling && { telling }) };
  /** Replaces the report, unless nothing would change. */
  const update = (next: Report) => {
    const same = next.telling === report.telling && next.outcome === report.outcome && next.done.length === report.done.length
      && Object.entries(next.numbers).every(([name, value]) => report.numbers[name] === value);
    if (same) return;
    report = next;
    listeners.forEach((listener) => listener());
  };
  return {
    getReport: () => report,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    /** Says what has just happened. */
    tell: (latest: string, numbers: Report['numbers'] = {}) => update({ ...report, outcome: latest, numbers }),
    /** Says it in the words of the simulation itself. */
    narrate: (latest: string, telling: Telling) => update({ ...report, outcome: latest, numbers: {}, telling }),
    /** Marks a challenge as done. */
    complete: (challenge: string) => {
      if (!report.done.includes(challenge)) update({ ...report, done: [...report.done, challenge] });
    },
  };
}
