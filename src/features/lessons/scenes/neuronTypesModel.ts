/**
 * When what happens in the scene "Many shapes of neurons", in seconds of scene time. The 3D view and the flat drawing
 * share these moments.
 */
import { neuronTypes, phaseRange } from '../../../data/lessons/index.ts';

export type PhaseId = (typeof neuronTypes.phases)[number]['id'];

/** A stretch of time from its first to its last moment. */
export interface Stretch {
  start: number;
  end: number;
}

/** The things that signals run through. The interneurons are a small group: `first` talks to `second`, and so on. */
export type CellId = 'sensory' | 'motor' | 'interneurons' | 'pyramidal' | 'purkinje';

/** Returns a stretch of a phase, given in seconds from its start. */
function within(id: PhaseId, from: number, to: number): Stretch {
  const { start } = phaseRange(neuronTypes, id);
  return { start: start + from, end: start + to };
}

/** The view pulls back from the well-known neuron, and the others appear. */
export const APPEARING = within('lineup', 1.4, 3.6);

/** Something touches the skin: it arrives, presses and leaves again. */
export const TOUCHES = [within('sensory', 0.9, 3.6), within('chain', 0.7, 3)] as const;
/** From when on the skin gives way, counted from the start of a touch. */
export const CONTACT = 0.6;

/** Signals: through the sensory neuron, from its endings in the skin to its far end. */
export const SENSORY_RUNS = [within('sensory', 1.6, 5.2), within('chain', 1.45, 3.1)] as const;

/** Through the motor neuron: in through the dendrites, then out along the axon. */
export const MOTOR_RUNS = [
  { gather: within('motor', 1.6, 3), out: within('motor', 2.8, 5) },
  { gather: within('chain', 3.95, 4.65), out: within('chain', 4.55, 5.75) },
] as const;

/** The muscle shortens and lets go again. */
export const TWITCHES = [within('motor', 5, 6.9), within('chain', 5.75, 6.95)] as const;

/** Through one interneuron after another, from its dendrite to the end of its axon: first, second, third, first again. */
export const INTERNEURON_RUNS = [
  { cell: 0, ...within('interneuron', 1.5, 2.6) },
  { cell: 1, ...within('interneuron', 2.6, 3.6) },
  { cell: 2, ...within('interneuron', 3.6, 4.6) },
  { cell: 0, ...within('interneuron', 4.6, 5.7) },
  { cell: 0, ...within('chain', 3.1, 3.95) },
] as const;

/** Through the two famous cells: from all twigs to the body, then out along the thin axon. */
export const FAMOUS_RUNS = {
  pyramidal: { gather: within('pyramidal', 1.6, 3.6), out: within('pyramidal', 3.5, 4.8) },
  purkinje: { gather: within('purkinje', 1.5, 3.2), out: within('purkinje', 3.1, 4) },
} as const;

/** The Purkinje cell turns its narrow side to the viewer, and back again. */
export const TURNING = { away: within('purkinje', 3, 4.5), back: within('purkinje', 5.1, 6.6) } as const;
