/**
 * The running experiment "Take away myelin": two signals set off together, one along an axon with all its myelin, one along
 * the visitor's own. When both have come to an end, the next two follow. How a signal moves is in model.ts.
 */
import type { LabSettings } from '../../../data/lab/index.ts';
import { ramp } from '../../lessons/drawing/motion.ts';
import type { TravellingSignal } from '../../lessons/stage3d/glowMaterials.ts';
import { createReporter, type Simulation } from '../simulation.ts';
import { advance, createFront, hasMyelin, launch, missing, PIECES, REFERENCE, type Axon, type Front } from './model.ts';

export type FibreId = 'reference' | 'yours';
export const FIBRES: readonly FibreId[] = ['reference', 'yours'];

/** The nodes lie at even steps between these two distances along both axons. */
export const COURSE = { from: -6.25, to: 6.25 } as const;
export const STEP = (COURSE.to - COURSE.from) / PIECES;
/** Returns the distance along an axon for a number of pieces covered. */
export const alongOf = (at: number) => COURSE.from + at * STEP;

/** Seconds before the first race, and between the end of one and the start of the next. */
const FIRST = 1.4;
const PAUSE = 1.7;
/** Seconds that a signal needs from the last node into the terminals, where it fades. */
const LAST_STRETCH = 0.7;
/** Distance along both axons of the farthest terminals. */
export const REACH = 8.8;
/** Seconds in which light, myelin and thickness follow what they should be. */
const FOLLOW = { light: 0.06, myelin: 0.28, girth: 0.22 } as const;
/** How much weaker a signal looks in the middle of a jump. */
const DIP = 0.55;

interface Fibre {
  front: Front;
  signal: TravellingSignal;
  /** When the signal last passed each node, and when it came to its end. */
  passed: number[];
  ended: number;
}

export interface Conduction extends Simulation {
  /** The signal of an axon, with its place as a distance along the axon. */
  signal: (id: FibreId) => TravellingSignal;
  /** Returns the seconds since the signal passed a node. */
  sinceNode: (id: FibreId, node: number, time: number) => number;
  /** Returns how brightly the terminals shine because the signal has arrived (0–1). */
  goal: (id: FibreId, time: number) => number;
  /** How far each piece of myelin on the visitor's axon is there (0–1). */
  presence: () => readonly number[];
  /** Thickness of the visitor's axon compared with the other one. */
  girth: () => number;
  /** Where the visitor's signal was lost, in pieces, and how visible the note about it is (0–1). */
  lost: (time: number) => { at: number; strength: number };
}

/** Creates the experiment. */
export function createConduction(settings: LabSettings): Conduction {
  let axon = settings as LabSettings & Axon;
  let now = 0;
  let nextRace = FIRST;
  let changed = false;
  let told = false;
  let lostAt = 0;
  const presence: number[] = Array.from({ length: PIECES }, (_, piece) => (hasMyelin(axon.pieces, piece) ? 1 : 0));
  let girth = axon.thickness / 100;
  const { tell, complete, ...reporter } = createReporter('waiting');
  /** Creates an axon whose signal has not set off yet. */
  const create = (): Fibre => ({
    front: createFront(), signal: { at: COURSE.from, tail: 0.55, strength: 0 }, passed: Array<number>(PIECES + 1).fill(-1000), ended: -1000,
  });
  const fibres: Record<FibreId, Fibre> = { reference: create(), yours: create() };
  const isOver = ({ front }: Fibre) => front.state === 'arrived' || front.state === 'lost';

  /** Tells how the race has ended. */
  function report() {
    const { reference, yours } = fibres;
    const gone = missing(axon.pieces);
    if (yours.front.state === 'lost') {
      tell('lost');
      complete('lose');
      return;
    }
    const ratio = yours.front.seconds / reference.front.seconds;
    const numbers = { times: Math.round(ratio * 10) / 10, percent: Math.round(ratio * 100) };
    if (gone === 0) {
      if (Math.abs(ratio - 1) < 0.02) tell('same');
      else if (ratio < 1) tell('thicker', { percent: numbers.percent });
      else tell('thinner', { times: numbers.times });
    } else if (ratio < 1.05) tell('made', { percent: numbers.percent });
    else tell('slower', { times: numbers.times });
    if (gone >= 3) complete('three-gone');
  }

  /** Moves the signal of one axon, and its light. */
  function follow(fibre: Fibre, course: Axon, seconds: number) {
    const { front, signal, passed } = fibre;
    if (front.state === 'running') {
      advance(front, course, seconds, (node, ago) => (passed[node] = now - ago));
      if (isOver(fibre)) fibre.ended = now;
      signal.at = alongOf(front.at);
    } else if (front.state === 'arrived') signal.at += (seconds * (REACH - COURSE.to)) / LAST_STRETCH;
    const within = front.at - Math.floor(front.at);
    const light = front.state === 'running' ? front.vigour * (front.wrapped ? 1 - DIP * Math.sin(within * Math.PI) ** 2 : 1)
      : front.state === 'arrived' ? 1 - ramp(now - fibre.ended, LAST_STRETCH * 0.5, LAST_STRETCH) : 0;
    signal.strength += (light - signal.strength) * (1 - Math.exp(-seconds / FOLLOW.light));
  }

  return {
    ...reporter,
    set: (next) => {
      if (next.pieces === axon.pieces && next.thickness === axon.thickness) return;
      axon = next as LabSettings & Axon;
      changed = true;
      told = false;
      // What was said is about the axon before. While a race is only announced, nothing has been said about it yet.
      if (reporter.getReport().outcome !== 'waiting') tell('changed');
      // Whoever changes something between two races should not have to wait.
      if (FIBRES.every((id) => isOver(fibres[id]))) nextRace = Math.min(nextRace, Math.max(now + 0.5, fibres.yours.ended + 1));
    },
    advance: (time) => {
      const seconds = time - now;
      if (seconds <= 0) return;
      now = time;
      presence.forEach((here, piece) => (presence[piece] = here + ((hasMyelin(axon.pieces, piece) ? 1 : 0) - here) * (1 - Math.exp(-seconds / FOLLOW.myelin))));
      girth += (axon.thickness / 100 - girth) * (1 - Math.exp(-seconds / FOLLOW.girth));
      if (now >= nextRace) {
        for (const id of FIBRES) launch(fibres[id].front);
        nextRace = Infinity;
        if (changed || !told) tell('waiting');
        changed = false;
      }
      follow(fibres.reference, REFERENCE, seconds);
      follow(fibres.yours, axon, seconds);
      if (fibres.yours.ended === now && fibres.yours.front.state === 'lost') lostAt = fibres.yours.front.at;
      if (nextRace === Infinity && FIBRES.every((id) => isOver(fibres[id]))) {
        nextRace = now + (changed ? 1 : PAUSE);
        // A race during which something was changed says nothing about the axon as it is now.
        if (!changed) {
          report();
          told = true;
        }
      }
    },
    signal: (id) => fibres[id].signal,
    sinceNode: (id, node, time) => time - fibres[id].passed[node]!,
    goal: (id, time) => {
      const { front, ended } = fibres[id];
      const age = time - ended;
      return front.state === 'arrived' || age < 3 ? (front.state === 'lost' ? 0 : ramp(age, LAST_STRETCH * 0.6, LAST_STRETCH) * (1 - ramp(age, 1.1, 1.7))) : 0;
    },
    presence: () => presence,
    girth: () => girth,
    lost: (time) => {
      const { front, ended } = fibres.yours;
      return { at: lostAt, strength: front.state === 'lost' ? ramp(time - ended, 0, 0.35) * (1 - ramp(time - ended, 1.25, 1.65)) : 0 };
    },
  };
}
