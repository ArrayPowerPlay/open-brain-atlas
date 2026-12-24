/**
 * The experiment "When you…" in the form in which the stage of the 3D brain expects a lesson. Only name, description and
 * labels are used by it: the steps come from the simulation.
 */
import { when } from '../../../data/lab/index.ts';
import type { LessonScene } from '../../../data/lessons/index.ts';

export const whenScene: LessonScene = { ...when, phases: [] };
