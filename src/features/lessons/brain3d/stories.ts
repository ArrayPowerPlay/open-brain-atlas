/**
 * Every lesson that plays on the 3D brain. Add a new one here: brain3d.test.ts and the browser tests in
 * tests/e2e/lessons-3d-brain.spec.ts then check it as well.
 */
import { attentionDecision, brainDisorders, brainLifespan, brainMap, cerebellumLearning, fearResponse, handMovement, hearingSpeech, memoryFormation, neurotransmitters, sleep, touchPain, vision, type LessonScene } from '../../../data/lessons/index.ts';
import { attentionDecisionStory } from '../scenes/attentionDecisionStory.ts';
import { brainDisordersStory } from '../scenes/brainDisordersStory.ts';
import { brainLifespanStory } from '../scenes/brainLifespanStory.ts';
import { brainMapStory } from '../scenes/brainMapStory.ts';
import { cerebellumLearningStory } from '../scenes/cerebellumLearningStory.ts';
import { fearResponseStory } from '../scenes/fearResponseStory.ts';
import { handMovementStory } from '../scenes/handMovementStory.ts';
import { hearingSpeechStory } from '../scenes/hearingSpeechStory.ts';
import { memoryFormationStory } from '../scenes/memoryFormationStory.ts';
import { neurotransmittersStory } from '../scenes/neurotransmittersStory.ts';
import { sleepStory } from '../scenes/sleepStory.ts';
import { touchPainStory } from '../scenes/touchPainStory.ts';
import { visionStory } from '../scenes/visionStory.ts';
import type { BrainStory } from './story.ts';

export const BRAIN_STORIES: readonly { scene: LessonScene; story: BrainStory }[] = [
  { scene: brainMap, story: brainMapStory },
  { scene: touchPain, story: touchPainStory },
  { scene: vision, story: visionStory },
  { scene: hearingSpeech, story: hearingSpeechStory },
  { scene: handMovement, story: handMovementStory },
  { scene: cerebellumLearning, story: cerebellumLearningStory },
  { scene: neurotransmitters, story: neurotransmittersStory },
  { scene: memoryFormation, story: memoryFormationStory },
  { scene: fearResponse, story: fearResponseStory },
  { scene: attentionDecision, story: attentionDecisionStory },
  { scene: sleep, story: sleepStory },
  { scene: brainLifespan, story: brainLifespanStory },
  { scene: brainDisorders, story: brainDisordersStory },
];
