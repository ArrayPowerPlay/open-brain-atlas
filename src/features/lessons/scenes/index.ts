/**
 * The drawing of every scene. The type makes a scene without a drawing a compile error.
 */
import type { lessonScenes } from '../../../data/lessons/index.ts';
import { actionPotentialDrawing } from './ActionPotentialScene.tsx';
import { dopamineDrawing } from './DopamineScene.tsx';
import { excitationInhibitionDrawing } from './ExcitationInhibitionScene.tsx';
import { hebbianStdpDrawing } from './HebbianStdpScene.tsx';
import { ltpLtdDrawing } from './LtpLtdScene.tsx';
import { myelinDrawing } from './MyelinScene.tsx';
import { networkDrawing } from './NetworkScene.tsx';
import { neuronAnatomyDrawing } from './NeuronAnatomyScene.tsx';
import { synapseDrawing } from './SynapseScene.tsx';
import type { SceneDrawing } from './types.ts';

export type SceneId = (typeof lessonScenes)[number]['id'];

export const drawings: Record<SceneId, SceneDrawing> = {
  'neuron-anatomy': neuronAnatomyDrawing,
  'action-potential': actionPotentialDrawing,
  synapse: synapseDrawing,
  'excitation-inhibition': excitationInhibitionDrawing,
  myelin: myelinDrawing,
  'ltp-ltd': ltpLtdDrawing,
  'hebbian-stdp': hebbianStdpDrawing,
  'dopamine-prediction-error': dopamineDrawing,
  'network-firing': networkDrawing,
};
