/**
 * The running experiment "Teach two neurons". Now and then A sends a test signal, which shows how much gets across. A
 * training adds pairs of impulses, each of which moves the synapse a step (see model.ts). Pairs are planned a moment
 * ahead and never changed afterwards, so new settings only count for what comes next and nothing leaps.
 */
import type { LabSettings } from '../../../data/lab/index.ts';
import { ramp } from '../../lessons/drawing/motion.ts';
import { receiverTime, TRAVEL, type Pair } from '../../lessons/scenes/stdpModel.ts';
import { createReporter, type Simulation } from '../simulation.ts';
import { learn, PAIRS_PER_ROUND } from './model.ts';

/** Seconds between two pairs of a training, and between two test signals. */
const ROUND = 2.1;
const TEST = 3.8;
/** How long ahead a pair is planned. If B leads, it fires up to 0.9 seconds before A. */
const AHEAD = 1;
/** Seconds in which the synapse changes after a pair. */
const GROWTH = 0.9;
/** A moment that never comes: B stays silent after a test signal. */
const NEVER = 1e9;
/** Seconds after which a pair has left the picture. */
const GONE = 8;
/** What the challenge asks for. */
const STRENGTHENED = 1.4;
/** A change in percent below which the link counts as unchanged. */
const BARELY = 4;

/** A change of the strength, spread over a short time. */
interface Growth {
  start: number;
  amount: number;
}

/** What one training with one timing has led to. `gap` is negative if B led; `change` is a share of the strength before. */
export interface Try {
  gap: number;
  change: number;
}

export interface Pairing extends Simulation {
  /** When A and B fire, in order of time. The array grows while the experiment runs. */
  pairs: readonly Pair[];
  /** Starts a training with the current settings. Does nothing while one is running. */
  train: () => void;
  isTraining: () => boolean;
  /** Brings the synapse back to its first strength and forgets all tries. */
  reset: () => void;
  /** Returns the strength of the link at a moment, 1 at first. */
  strength: (time: number) => number;
  tries: () => readonly Try[];
}

/** Creates the experiment. */
export function createPairing(settings: LabSettings): Pairing {
  let { first, gap: distance, repeats } = settings as { first: number; gap: number; repeats: number };
  let now = 0;
  const pairs: Pair[] = [];
  const growths: Growth[] = [];
  /** Strength before all growths in the list, and after them. */
  let base = 1;
  let planned = 1;
  let nextTest = 1.6;
  let nextPair = 0;
  let rounds = 0;
  let training = false;
  let strengthened = false;
  let current: { gap: number; from: number; ends: number } | undefined;
  /** Tries whose last change is still to be seen. */
  let pending: { result: Try; ends: number; after: number }[] = [];
  let tries: readonly Try[] = [];
  const { tell, complete, ...reporter } = createReporter('ready');

  const gapNow = () => (first === 1 ? distance : -distance);
  /** Returns the strength at a moment. */
  const strength = (time: number) => growths.reduce((sum, { start, amount }) => sum + amount * ramp(time, start, start + GROWTH), base);

  /** Ends the try that is under way; its result is told once it can be seen. */
  function closeTry() {
    if (current) pending.push({ result: { gap: current.gap, change: planned / current.from - 1 }, ends: current.ends, after: planned });
    current = undefined;
  }

  /** Plans the next pair of the training. */
  function plan(sender: number) {
    const gap = gapNow();
    if (current && current.gap !== gap) closeTry();
    current ??= { gap, from: planned, ends: 0 };
    const receiver = receiverTime(sender, gap);
    pairs.push({ sender, receiver });
    const after = learn(planned, gap);
    const start = Math.max(sender + TRAVEL, receiver);
    growths.push({ start, amount: after - planned });
    planned = after;
    current.ends = start + GROWTH;
    tell('training', { gap: distance });
    rounds -= 1;
    nextPair = sender + ROUND;
    if (rounds === 0) closeTry();
  }

  /** Tells what a try has led to. */
  function report({ result, after }: (typeof pending)[number]) {
    tries = [...tries, result];
    const percent = Math.round(Math.abs(result.change) * 100);
    const numbers = { gap: Math.abs(result.gap), percent };
    if (percent < BARELY) tell('barely', { gap: numbers.gap });
    else tell(result.change > 0 ? 'stronger' : 'weaker', numbers);
    if (after >= STRENGTHENED) {
      strengthened = true;
      complete('strengthen');
    }
    if (strengthened && after < 1) complete('undo');
  }

  return {
    ...reporter,
    pairs,
    strength,
    tries: () => tries,
    isTraining: () => training,
    train: () => {
      if (training) return;
      training = true;
      rounds = Math.round(repeats / PAIRS_PER_ROUND);
      nextPair = Math.max(now + AHEAD, (pairs.at(-1)?.sender ?? -ROUND) + ROUND);
      tell('training', { gap: distance });
    },
    reset: () => {
      // Pairs that are planned already stay, but what they would have changed is taken back.
      rounds = 0;
      training = false;
      current = undefined;
      pending = [];
      tries = [];
      strengthened = false;
      const start = Math.max(now + 0.5, ...growths.map((growth) => growth.start));
      if (planned !== 1) growths.push({ start, amount: 1 - planned });
      planned = 1;
      tell('ready');
    },
    set: (next) => {
      ({ first, gap: distance, repeats } = next as { first: number; gap: number; repeats: number });
    },
    advance: (time) => {
      now = time;
      while (rounds > 0 && nextPair <= now + AHEAD) plan(nextPair);
      if (!training && nextTest <= now + AHEAD) {
        const sender = Math.max(nextTest, (pairs.at(-1)?.sender ?? -ROUND) + ROUND);
        pairs.push({ sender, receiver: NEVER });
        nextTest = sender + TEST;
      }
      while (pairs.length > 2 && pairs[0]!.sender < now - GONE) pairs.shift();
      while (growths.length > 0 && growths[0]!.start < now - GONE) base += growths.shift()!.amount;
      while (pending.length > 0 && pending[0]!.ends <= now) {
        const [done, ...rest] = pending;
        pending = rest;
        // Before the report, so that the page finds the button ready when it hears of the result.
        if (rounds === 0 && rest.length === 0 && !current) {
          training = false;
          nextTest = now + 1.4;
        }
        report(done!);
      }
    },
  };
}
