/**
 * The drawing of every scene. The type makes a scene without a drawing a compile error.
 */
import { attentionDecision, brainDisorders, brainLifespan, brainMap, fearResponse, memoryFormation, neurotransmitters, sleep, type lessonScenes } from '../../../data/lessons/index.ts';
import { brainDrawing } from '../brain3d/drawing.tsx';
import { actionPotentialDrawing } from './ActionPotentialScene.tsx';
import { attentionDecisionStory } from './attentionDecisionStory.ts';
import { brainDisordersStory } from './brainDisordersStory.ts';
import { brainLifespanStory } from './brainLifespanStory.ts';
import { brainMapStory } from './brainMapStory.ts';
import { dopamineDrawing } from './DopamineScene.tsx';
import { excitationInhibitionDrawing } from './ExcitationInhibitionScene.tsx';
import { gliaDrawing } from './GliaScene.tsx';
import { fearResponseStory } from './fearResponseStory.ts';
import { hebbianStdpDrawing } from './HebbianStdpScene.tsx';
import { ltpLtdDrawing } from './LtpLtdScene.tsx';
import { memoryFormationStory } from './memoryFormationStory.ts';
import { myelinDrawing } from './MyelinScene.tsx';
import { networkDrawing } from './NetworkScene.tsx';
import { neuronAnatomyDrawing } from './NeuronAnatomyScene.tsx';
import { neuronTypesDrawing } from './NeuronTypesScene.tsx';
import { reflexArcDrawing } from './ReflexArcScene.tsx';
import { neurotransmittersStory } from './neurotransmittersStory.ts';
import { sleepStory } from './sleepStory.ts';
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
  neurotransmitters: brainDrawing(neurotransmitters, neurotransmittersStory),
  'brain-map': brainDrawing(brainMap, brainMapStory),
  'memory-formation': brainDrawing(memoryFormation, memoryFormationStory),
  'fear-response': brainDrawing(fearResponse, fearResponseStory),
  'attention-decision': brainDrawing(attentionDecision, attentionDecisionStory),
  sleep: brainDrawing(sleep, sleepStory),
  'brain-lifespan': brainDrawing(brainLifespan, brainLifespanStory),
  'brain-disorders': brainDrawing(brainDisorders, brainDisordersStory),
};
