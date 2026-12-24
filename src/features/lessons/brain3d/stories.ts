/**
 * Every lesson that plays on the 3D brain. Add a new one here: brain3d.test.ts and the browser tests in
 * tests/e2e/lessons-3d-brain.spec.ts then check it as well.
 */
import { brainMap, type LessonScene } from '../../../data/lessons/index.ts';
import { brainMapStory } from '../scenes/brainMapStory.ts';
import type { BrainStory } from './story.ts';

export const BRAIN_STORIES: readonly { scene: LessonScene; story: BrainStory }[] = [
  { scene: brainMap, story: brainMapStory },
];
