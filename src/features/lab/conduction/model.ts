/**
 * A signal on its way along an axon that is wrapped in five pieces of myelin, of which some may be gone. Under myelin it
 * jumps from node to node and is renewed there. Along a bare piece it creeps and gets weaker, because the membrane
 * there was never made to renew it. That bare pieces slow a signal down or stop it, and how the thickness counts, follows
 * Freeman et al. (2016); how much slower, and after how many pieces it stops, is chosen for illustration.
 */
import { clamp01, ease, mix } from '../../lessons/drawing/motion.ts';

export interface Axon {
  /** One bit per piece of myelin, the first piece in the lowest bit. */
  pieces: number;
  /** Thickness in percent of the axon to compare with. */
  thickness: number;
}

/** Pieces of myelin. There is a node at both ends of each. */
export const PIECES = 5;
export const ALL_PIECES = 2 ** PIECES - 1;
/** The axon to compare with. */
export const REFERENCE: Axon = { pieces: ALL_PIECES, thickness: 100 };

/** Seconds of the picture that a signal needs for one piece of the usual thickness. */
const WRAPPED_SECONDS = 0.42;
const BARE_SECONDS = 1.35;
/** Share of its strength that a signal loses along one bare piece. */
const LOSS = 0.4;
/** Share of the time for a wrapped piece in which the node before it fires. */
const FIRING_SHARE = 0.3;

/** Whether a piece of myelin is there. */
export const hasMyelin = (pieces: number, piece: number) => (pieces & (1 << piece)) !== 0;

/** Returns how many pieces are gone. */
export const missing = (pieces: number) => Array.from({ length: PIECES }, (_, piece) => piece).filter((piece) => !hasMyelin(pieces, piece)).length;

/** Returns the seconds for one piece. Speed grows with the thickness under myelin, but only with its square root on a bare axon. */
const secondsFor = (wrapped: boolean, thickness: number) =>
  wrapped ? WRAPPED_SECONDS / (thickness / 100) : BARE_SECONDS / Math.sqrt(thickness / 100);

/** How a run ends: after how many seconds, and how many pieces along the axon. */
export interface Outcome {
  arrives: boolean;
  seconds: number;
  at: number;
}

/** Works out how a signal fares if nothing is changed on its way. */
export function predict({ pieces, thickness }: Axon): Outcome {
  let [seconds, vigour] = [0, 1];
  for (let piece = 0; piece < PIECES; piece += 1) {
    const wrapped = hasMyelin(pieces, piece);
    const whole = secondsFor(wrapped, thickness);
    if (!wrapped && vigour <= LOSS + 1e-9) {
      const share = vigour / LOSS;
      return { arrives: false, seconds: seconds + whole * share, at: piece + share };
    }
    vigour = wrapped ? 1 : vigour - LOSS;
    seconds += whole;
  }
  return { arrives: true, seconds, at: PIECES };
}

/** The front of a signal. */
export interface Front {
  state: 'waiting' | 'running' | 'arrived' | 'lost';
  /** Distance covered, in pieces. */
  at: number;
  /** Strength (0–1). */
  vigour: number;
  /** Seconds since it set off. */
  seconds: number;
  /** The piece it is in: share of the time spent there, whether it had myelin on entry, and the strength on entry. */
  share: number;
  wrapped: boolean;
  entered: number;
}

/** Creates a signal that has not set off yet. */
export const createFront = (): Front => ({ state: 'waiting', at: 0, vigour: 0, seconds: 0, share: 0, wrapped: true, entered: 1 });

/** Sends the signal off from the first node. */
export const launch = (front: Front) => void Object.assign(front, { state: 'running', at: 0, vigour: 1, seconds: 0, share: -1, wrapped: true, entered: 1 });

/**
 * Moves the signal forward. A piece that changes while the signal is in it only counts for the next signal, so nothing
 * leaps. `onNode` is told each node that is reached and how long before the end of the step.
 */
export function advance(front: Front, { pieces, thickness }: Axon, seconds: number, onNode: (node: number, ago: number) => void = () => undefined) {
  let left = seconds;
  while (front.state === 'running' && left > 0) {
    const piece = Math.floor(front.at + 1e-9);
    if (front.share < 0) {
      front.share = 0;
      front.wrapped = hasMyelin(pieces, piece);
      front.entered = front.vigour;
      onNode(piece, left);
    }
    const whole = secondsFor(front.wrapped, thickness);
    const needs = (1 - front.share) * whole;
    const end = front.wrapped ? 1 : Math.min(1, front.entered / LOSS);
    const untilLost = end < 1 || front.entered <= LOSS + 1e-9 ? (end - front.share) * whole : Infinity;
    if (!front.wrapped && untilLost <= left) {
      Object.assign(front, { state: 'lost', at: piece + end, vigour: 0, seconds: front.seconds + untilLost });
      return;
    }
    if (needs <= left) {
      left -= needs;
      front.seconds += needs;
      front.at = piece + 1;
      front.vigour = front.wrapped ? 1 : front.entered - LOSS;
      front.share = -1;
      if (front.at >= PIECES) {
        front.state = 'arrived';
        onNode(PIECES, left);
      }
      continue;
    }
    front.share += left / whole;
    front.seconds += left;
    left = 0;
    const covered = front.wrapped ? ease(clamp01((front.share - FIRING_SHARE) / (1 - FIRING_SHARE))) : front.share;
    // Just short of the node, or the next step would take it for the next piece.
    front.at = piece + Math.min(covered, 1 - 1e-6);
    front.vigour = front.wrapped ? mix(front.entered, 1, covered) : front.entered - LOSS * covered;
  }
}
