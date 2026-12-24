/**
 * Every lesson that plays on the 3D brain. Add a new one here: brain3d.test.ts and the browser tests in
 * tests/e2e/lessons-3d-brain.spec.ts then check it as well.
 */
import { attentionDecision, brainDisorders, brainLifespan, brainMap, fearResponse, memoryFormation, neurotransmitters, sleep, type LessonScene } from '../../../data/lessons/index.ts';
import { attentionDecisionStory } from '../scenes/attentionDecisionStory.ts';
import { brainDisordersStory } from '../scenes/brainDisordersStory.ts';
import { brainLifespanStory } from '../scenes/brainLifespanStory.ts';
import { brainMapStory } from '../scenes/brainMapStory.ts';
import { fearResponseStory } from '../scenes/fearResponseStory.ts';
import { memoryFormationStory } from '../scenes/memoryFormationStory.ts';
import { neurotransmittersStory } from '../scenes/neurotransmittersStory.ts';
import { sleepStory } from '../scenes/sleepStory.ts';
import type { BrainStory } from './story.ts';

export const BRAIN_STORIES: readonly { scene: LessonScene; story: BrainStory }[] = [
  { scene: brainMap, story: brainMapStory },
  { scene: neurotransmitters, story: neurotransmittersStory },
  { scene: memoryFormation, story: memoryFormationStory },
  { scene: fearResponse, story: fearResponseStory },
  { scene: attentionDecision, story: attentionDecisionStory },
  { scene: sleep, story: sleepStory },
  { scene: brainLifespan, story: brainLifespanStory },
  { scene: brainDisorders, story: brainDisordersStory },
];
