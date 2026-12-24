/**
 * The drawing of every scene. The type makes a scene without a drawing a compile error.
 */
import { brainMap, type lessonScenes } from '../../../data/lessons/index.ts';
import { brainDrawing } from '../brain3d/drawing.tsx';
import { actionPotentialDrawing } from './ActionPotentialScene.tsx';
import { brainMapStory } from './brainMapStory.ts';
import { dopamineDrawing } from './DopamineScene.tsx';
import { excitationInhibitionDrawing } from './ExcitationInhibitionScene.tsx';
import { gliaDrawing } from './GliaScene.tsx';
import { hebbianStdpDrawing } from './HebbianStdpScene.tsx';
import { ltpLtdDrawing } from './LtpLtdScene.tsx';
import { myelinDrawing } from './MyelinScene.tsx';
import { networkDrawing } from './NetworkScene.tsx';
import { neuronAnatomyDrawing } from './NeuronAnatomyScene.tsx';
import { neuronTypesDrawing } from './NeuronTypesScene.tsx';
import { reflexArcDrawing } from './ReflexArcScene.tsx';
import { synapseDrawing } from './SynapseScene.tsx';
import type { SceneDrawing } from './types.ts';

export type SceneId = (typeof lessonScenes)[number]['id'];

export const drawings: Record<SceneId, SceneDrawing> = {
  'neuron-anatomy': neuronAnatomyDrawing,
  'neuron-types': neuronTypesDrawing,
  'action-potential': actionPotentialDrawing,
  glia: gliaDrawing,
  synapse: synapseDrawing,
  'excitation-inhibition': excitationInhibitionDrawing,
  myelin: myelinDrawing,
  'ltp-ltd': ltpLtdDrawing,
  'hebbian-stdp': hebbianStdpDrawing,
  'dopamine-prediction-error': dopamineDrawing,
  'network-firing': networkDrawing,
  'reflex-arc': reflexArcDrawing,
  'brain-map': brainDrawing(brainMap, brainMapStory),
};
