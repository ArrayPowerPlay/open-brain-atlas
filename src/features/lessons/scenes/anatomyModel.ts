/**
 * When the signal of the last phase passes each part of the neuron, as seconds of scene time.
 */
import { neuronAnatomy, phaseRange } from '../../../data/lessons/index.ts';

/** A stretch of time from its first to its last moment. */
export interface Stretch {
  start: number;
  end: number;
}

const { start } = phaseRange(neuronAnatomy, 'signal');

/** The trip: along the dendrites, through the cell body, along the axon, into the terminals, which then light up. */
export const TRIP = {
  dendrites: { start: start + 1.5, end: start + 3 },
  body: { start: start + 2.4, end: start + 4.1 },
  axon: { start: start + 3.2, end: start + 5.6 },
  terminals: { start: start + 5.1, end: start + 6.4 },
  arrival: { start: start + 5.8, end: start + 6.4 },
} as const satisfies Record<string, Stretch>;

/** Small signals that reach the dendrites while those are explained. */
export const INCOMING: Stretch = (() => {
  const phase = phaseRange(neuronAnatomy, 'dendrites');
  return { start: phase.start + 1.5, end: phase.start + 3.9 };
})();

/** Returns a stretch of a phase, given in seconds from its start. */
function within(id: 'hillock' | 'axon' | 'terminals', from: number, to: number): Stretch {
  const phase = phaseRange(neuronAnatomy, id);
  return { start: phase.start + from, end: phase.start + to };
}

/** The 3D view shows a signal in three more steps: it starts at the axon hillock, runs along the axon, reaches the terminals. */
export const IGNITION = within('hillock', 2.1, 3.9);
export const PASSAGE = within('axon', 1.8, 5);
export const DELIVERY = within('terminals', 1.8, 3.4);

/** Moments at which a signal reaches the bulbs, which then release messengers. */
export const ARRIVALS = [DELIVERY.end - 0.5, TRIP.arrival.start] as const;
