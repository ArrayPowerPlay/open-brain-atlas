/**
 * When the signal of the last phase passes each part of the neuron, as seconds of scene time.
 */
import { neuronAnatomy, phaseRange } from '../../../data/lessons/index.ts';

/** A stretch of time from its first to its last moment. */
interface Stretch {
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
