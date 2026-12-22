/**
 * The drawing of every scene. The type makes a scene without a drawing a compile error.
 */
import type { neuronScenes } from '../../../data/neuron/index.ts';
import { actionPotentialDrawing } from './ActionPotentialScene.tsx';
import { excitationInhibitionDrawing } from './ExcitationInhibitionScene.tsx';
import { neuronAnatomyDrawing } from './NeuronAnatomyScene.tsx';
import { synapseDrawing } from './SynapseScene.tsx';
import type { SceneDrawing } from './types.ts';

export type SceneId = (typeof neuronScenes)[number]['id'];

export const drawings: Record<SceneId, SceneDrawing> = {
  'neuron-anatomy': neuronAnatomyDrawing,
  'action-potential': actionPotentialDrawing,
  synapse: synapseDrawing,
  'excitation-inhibition': excitationInhibitionDrawing,
};
