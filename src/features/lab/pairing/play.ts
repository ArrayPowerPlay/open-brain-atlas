/**
 * Turns what happens in the experiment "Teach two neurons" into the picture of the lesson about Hebb and STDP.
 */
import { mix, ramp } from '../../lessons/drawing/motion.ts';
import { createHebbianPlay, type HebbianPlay } from '../../lessons/scenes/hebbianStage.ts';
import type { Pairing } from './live.ts';
import { MOST } from './model.ts';

/** Creates the answers to what the picture asks. */
export const createPairingPlay = ({ pairs, strength }: Pairing): HebbianPlay =>
  createHebbianPlay({
    pairs,
    strength,
    smoothing: () => 0.45,
    // How much of a signal gets across shows how strong the link is.
    effect: ({ sender, receiver }) => (receiver < sender ? 0.45 : mix(0.3, 0.95, (strength(sender) - 0.5) / (MOST - 0.5))),
    openness: () => 1,
    neuronLevel: () => 0.85,
    synapseLevel: () => 1.1,
    firstLineAt: (time) => ramp(time, 1, 2),
  });
