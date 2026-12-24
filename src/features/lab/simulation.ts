/**
 * What the parts of an experiment have in common: a clock without an end, and a simulation that follows it. A lesson can
 * show any moment again; an experiment only moves forwards, because the visitor may change something at any time.
 */
import type { LabSettings } from '../../data/lab/index.ts';
import { createClock, type Clock } from '../lessons/clock/clock.ts';

/** What a simulation has to tell the page. A new object each time something worth telling has happened. */
export interface Report {
  /** Which explanation fits, and the numbers in it. */
  outcome: string;
  numbers: Readonly<Record<string, number>>;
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
  /** Takes back what has built up, for experiments in which something does. */
  reset?: () => void;
}

/** Creates the clock of an experiment. It never ends. */
export const createLabClock = (): Clock => createClock({ duration: Infinity });

/** Keeps the latest report and tells listeners about it. */
export function createReporter(outcome: string) {
  const listeners = new Set<() => void>();
  let report: Report = { outcome, numbers: {}, done: [] };
  /** Replaces the report, unless nothing would change. */
  const update = (next: Report) => {
    const same = next.outcome === report.outcome && next.done.length === report.done.length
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
    /** Marks a challenge as done. */
    complete: (challenge: string) => {
      if (!report.done.includes(challenge)) update({ ...report, done: [...report.done, challenge] });
    },
  };
}
