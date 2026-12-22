/**
 * Entry point of the neuron scenes, in teaching order.
 */
import { actionPotential } from './scenes/action-potential.ts';
import { excitationInhibition } from './scenes/excitation-inhibition.ts';
import { neuronAnatomy } from './scenes/neuron-anatomy.ts';
import { synapse } from './scenes/synapse.ts';

export * from './schema.ts';

export { actionPotential, excitationInhibition, neuronAnatomy, synapse };

/** Every scene. The page shows them in this order. */
export const neuronScenes = [neuronAnatomy, actionPotential, synapse, excitationInhibition] as const;
