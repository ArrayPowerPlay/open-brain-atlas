/**
 * Entry point of the lesson scenes, in teaching order.
 */
import { actionPotential } from './scenes/action-potential.ts';
import { dopaminePredictionError } from './scenes/dopamine-prediction-error.ts';
import { excitationInhibition } from './scenes/excitation-inhibition.ts';
import { hebbianStdp } from './scenes/hebbian-stdp.ts';
import { ltpLtd } from './scenes/ltp-ltd.ts';
import { myelin } from './scenes/myelin.ts';
import { networkFiring } from './scenes/network-firing.ts';
import { neuronAnatomy } from './scenes/neuron-anatomy.ts';
import { synapse } from './scenes/synapse.ts';

export * from './schema.ts';

export { actionPotential, dopaminePredictionError, excitationInhibition, hebbianStdp, ltpLtd, myelin, networkFiring, neuronAnatomy, synapse };

/** Every scene. The page shows them in this order. */
export const lessonScenes = [
  neuronAnatomy,
  actionPotential,
  synapse,
  excitationInhibition,
  myelin,
  ltpLtd,
  hebbianStdp,
  dopaminePredictionError,
  networkFiring,
] as const;
