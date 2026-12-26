/**
 * Browser-local storage for the personal lesson pathway.
 * Uses only `localStorage` (never `sessionStorage`). Falls back to memory when storage is blocked or full,
 * and never touches the quiz progress keys.
 */
import { useMemo } from 'react';
import { createSavedText } from '../../quiz/state/savedText.ts';
import {
  EMPTY_PATHWAY,
  markWatched,
  parsePathway,
  recordChapterCheck,
  recordPosition,
  saveOnboarding,
  serializePathway,
  skipOnboarding,
  type ChapterCheckResult,
  type ExperienceLevel,
  type LearningGoal,
  type PathwayState,
} from './model.ts';

export const PATHWAY_KEY = 'oba-pathway-progress';

const savedPathway = createSavedText(() => localStorage, PATHWAY_KEY);

/** Reads the current pathway state from storage. */
export function readPathway(): PathwayState {
  return parsePathway(savedPathway.get());
}

/** Writes updated pathway state only when it actually changed. */
function writeIfChanged(current: PathwayState, next: PathwayState) {
  if (next === current) return;
  savedPathway.set(serializePathway(next));
}

/** Saves the visitor's last watched scene and time. */
export function saveScenePosition(sceneId: string, time: number) {
  const current = readPathway();
  writeIfChanged(current, recordPosition(current, sceneId, time));
}

/** Marks a scene as watched once the visitor reaches its final step. */
export function markSceneWatched(sceneId: string) {
  const current = readPathway();
  writeIfChanged(current, markWatched(current, sceneId));
}

/** Saves both progress actions together so only one storage write happens. */
export function recordSceneProgress(sceneId: string, time: number, watched: boolean) {
  const current = readPathway();
  const positioned = recordPosition(current, sceneId, time);
  const next = watched ? markWatched(positioned, sceneId) : positioned;
  writeIfChanged(current, next);
}

/** Saves the optional onboarding answers. */
export function saveOnboardingChoice(level: ExperienceLevel, goal: LearningGoal) {
  const current = readPathway();
  savedPathway.set(serializePathway(saveOnboarding(current, level, goal)));
}

/** Records that the visitor skipped the onboarding questions. */
export function skipOnboardingChoice() {
  const current = readPathway();
  savedPathway.set(serializePathway(skipOnboarding(current)));
}

/** Saves the latest result of a chapter-end quiz in the same pathway store. */
export function saveChapterCheckResult(chapterId: string, result: ChapterCheckResult) {
  const current = readPathway();
  savedPathway.set(serializePathway(recordChapterCheck(current, chapterId, result)));
}

/** Deletes only the lesson pathway progress, leaving quiz progress untouched. */
export function resetPathway() {
  savedPathway.set(null);
}

/** One-shot in-memory marker so "Continue learning" or "Review this scene" jumps cleanly without polluting the URL hash. */
let pendingResumeId: string | null = null;
let pendingJump: { sceneId: string; time: number } | null = null;

/** Schedules the next mount of `sceneId` to start from its saved timestamp. */
export function requestResume(sceneId: string) {
  pendingJump = null;
  pendingResumeId = sceneId;
}

/** Schedules the next mount of `sceneId` to start at a specific animation timestamp (e.g. a missed question's step). */
export function requestSceneTime(sceneId: string, time: number) {
  pendingResumeId = null;
  pendingJump = { sceneId, time: Math.max(0, time) };
}

/**
 * Returns the requested start timestamp if the visitor just jumped to or resumed this scene, else 0. It changes nothing,
 * because React may draw a page more than once before it appears. Call `clearRequestedStart` once it is there.
 */
export function requestedStart(sceneId: string): number {
  if (pendingJump?.sceneId === sceneId) return pendingJump.time;
  if (pendingResumeId !== sceneId) return 0;
  const current = readPathway();
  if (current.last?.sceneId !== sceneId || current.watched.includes(sceneId)) return 0;
  return current.last.time;
}

/** Forgets the request, so that it counts for one opening only. */
export function clearRequestedStart() {
  pendingJump = null;
  pendingResumeId = null;
}

/** Resets onboarding back to `unset` so the visitor can change their preference. */
export function reopenOnboarding() {
  const current = readPathway();
  savedPathway.set(serializePathway({ ...current, onboarding: { status: 'unset' } }));
}

/** React hook that returns the live pathway state and updates whenever it changes. */
export function usePathway(): PathwayState {
  const text = savedPathway.use();
  return useMemo(() => (text === null ? EMPTY_PATHWAY : parsePathway(text)), [text]);
}
