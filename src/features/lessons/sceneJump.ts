/**
 * Opens a lesson scene at one of its steps, for links that lead from a question back to the lesson.
 */
import { phaseRange, type LessonScene } from '../../data/lessons/index.ts';
import { requestSceneTime } from './pathway/pathwayState.ts';

/** Makes the scene start at a step when it opens next. Call it when its link is clicked. Unknown steps change nothing. */
export function prepareSceneJump(scene: LessonScene | undefined, phaseId: string | undefined) {
  if (!scene || !scene.phases.some(({ id }) => id === phaseId) || !phaseId) return;
  requestSceneTime(scene.id, phaseRange(scene, phaseId).start);
}
