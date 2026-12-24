/**
 * Pure model for the visitor's personal lesson pathway: versioned storage, watched scenes,
 * chapter progress, resume target and gentle onboarding suggestions. Nothing here depends on React or storage APIs.
 */
import { phaseIndexAt, type Chapter, type LessonScene } from '../../../data/lessons/index.ts';
import { isRecord, parseJson } from '../../quiz/engine/progress.ts';

/** Raise this when the saved shape changes; older data is ignored unless `parsePathway` migrates it. */
export const PATHWAY_VERSION = 2;

/** How familiar the visitor already feels with the brain. */
export type ExperienceLevel = 'new' | 'basics' | 'curious';

/** What the visitor wants to explore first. */
export type LearningGoal = 'cells' | 'learning' | 'everyday';

export const EXPERIENCE_LEVELS: readonly ExperienceLevel[] = ['new', 'basics', 'curious'];
export const LEARNING_GOALS: readonly LearningGoal[] = ['cells', 'learning', 'everyday'];

/** Answer to the optional first-visit questions. */
export type OnboardingState =
  | { readonly status: 'unset' }
  | { readonly status: 'skipped' }
  | { readonly status: 'done'; readonly level: ExperienceLevel; readonly goal: LearningGoal };

/** Last scene the visitor watched and the timestamp in animation seconds. */
export interface LastPosition {
  readonly sceneId: string;
  readonly time: number;
}

/** Saved result of the most recent attempt at a chapter-end quiz. */
export interface ChapterCheckResult {
  readonly score: number;
  readonly total: number;
  readonly missedQuestionIds: readonly string[];
  readonly missedSceneIds: readonly string[];
}

/** Everything stored for the personal pathway. */
export interface PathwayState {
  readonly watched: readonly string[];
  readonly last: LastPosition | null;
  readonly onboarding: OnboardingState;
  readonly checks: Readonly<Record<string, ChapterCheckResult>>;
}

/** Progress summary for one chapter. */
export interface ChapterProgress {
  readonly watched: number;
  readonly total: number;
  /** Fraction from 0 to 1. Zero when the chapter has no scenes. */
  readonly share: number;
}

/** Where the main call-to-action on the overview leads. */
export interface ContinueTarget {
  readonly kind: 'start' | 'resume' | 'next' | 'complete';
  readonly sceneId: string;
  readonly time: number;
}

/** Suggested starting scene computed from the onboarding answers. */
export interface StartRecommendation {
  readonly sceneId: string;
  readonly chapterId: string;
  readonly chapterNumber: number;
  readonly level: ExperienceLevel;
  readonly goal: LearningGoal;
  /** True when the preferred chapter is not open yet and another open chapter was picked instead. */
  readonly fallback: boolean;
}

export const EMPTY_PATHWAY: PathwayState = {
  watched: [],
  last: null,
  onboarding: { status: 'unset' },
  checks: {},
};

/** Tells whether a value is a non-empty string id. */
const isId = (value: unknown): value is string => typeof value === 'string' && value.length > 0;

/** Tells whether a value is a finite non-negative number of seconds. */
const isTime = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0;

/** Tells whether a value is a valid ExperienceLevel. */
const isLevel = (value: unknown): value is ExperienceLevel =>
  typeof value === 'string' && (EXPERIENCE_LEVELS as readonly string[]).includes(value);

/** Tells whether a value is a valid LearningGoal. */
const isGoal = (value: unknown): value is LearningGoal =>
  typeof value === 'string' && (LEARNING_GOALS as readonly string[]).includes(value);

/** Parses saved onboarding data, falling back to `unset` when malformed. */
function parseOnboarding(value: unknown): OnboardingState {
  if (!isRecord(value)) return { status: 'unset' };
  if (value.status === 'skipped') return { status: 'skipped' };
  if (value.status === 'done' && isLevel(value.level) && isGoal(value.goal)) {
    return { status: 'done', level: value.level, goal: value.goal };
  }
  return { status: 'unset' };
}

/** Parses saved last position, returning null when malformed. */
function parseLast(value: unknown): LastPosition | null {
  if (!isRecord(value) || !isId(value.sceneId) || !isTime(value.time)) return null;
  return { sceneId: value.sceneId, time: value.time };
}

/** Parses saved chapter-check results, dropping malformed entries without throwing. */
function parseChecks(value: unknown): Record<string, ChapterCheckResult> {
  if (!isRecord(value)) return {};
  const result: Record<string, ChapterCheckResult> = {};
  for (const [chapterId, entry] of Object.entries(value)) {
    if (!isId(chapterId) || !isRecord(entry)) continue;
    const { score, total, missedQuestionIds, missedSceneIds } = entry;
    if (
      typeof total !== 'number' ||
      !Number.isInteger(total) ||
      total <= 0 ||
      typeof score !== 'number' ||
      !Number.isInteger(score) ||
      score < 0 ||
      score > total
    ) {
      continue;
    }
    const questions = Array.isArray(missedQuestionIds) ? missedQuestionIds.filter(isId) : [];
    const scenes = Array.isArray(missedSceneIds) ? missedSceneIds.filter(isId) : [];
    result[chapterId] = { score, total, missedQuestionIds: questions, missedSceneIds: scenes };
  }
  return result;
}

/** Reads saved pathway JSON without ever throwing. Migrates version 1 data and drops damaged fields while keeping valid ones. */
export function parsePathway(text: string | null): PathwayState {
  const saved = parseJson(text);
  if (!isRecord(saved) || (saved.version !== 1 && saved.version !== PATHWAY_VERSION)) return EMPTY_PATHWAY;
  const rawWatched = Array.isArray(saved.watched) ? saved.watched : [];
  const watched = [...new Set(rawWatched.filter(isId))];
  return {
    watched,
    last: parseLast(saved.last),
    onboarding: parseOnboarding(saved.onboarding),
    checks: saved.version === 1 ? {} : parseChecks(saved.checks),
  };
}

/** Serializes pathway state with its schema version. */
export function serializePathway(state: PathwayState): string {
  return JSON.stringify({
    version: PATHWAY_VERSION,
    watched: state.watched,
    last: state.last,
    onboarding: state.onboarding,
    checks: state.checks,
  });
}

/** Saves the latest result of a chapter-end quiz inside the pathway state. */
export function recordChapterCheck(state: PathwayState, chapterId: string, result: ChapterCheckResult): PathwayState {
  if (!isId(chapterId)) return state;
  return {
    ...state,
    checks: {
      ...state.checks,
      [chapterId]: result,
    },
  };
}

/** Returns whether a scene has been marked as watched. */
export function isSceneWatched(state: PathwayState, sceneId: string): boolean {
  return state.watched.includes(sceneId);
}

/**
 * Returns whether the visitor has reached the last step of the scene.
 * Opening a scene alone never counts as watched when it has more than one step.
 */
export function shouldMarkWatched(scene: Pick<LessonScene, 'phases'>, time: number): boolean {
  if (scene.phases.length === 0) return false;
  return phaseIndexAt(scene, time) === scene.phases.length - 1;
}

/** Marks a scene as watched without duplicating its id. Returns the same object if already watched. */
export function markWatched(state: PathwayState, sceneId: string): PathwayState {
  if (!sceneId || state.watched.includes(sceneId)) return state;
  return { ...state, watched: [...state.watched, sceneId] };
}

/** Updates the last visited scene and timestamp. */
export function recordPosition(state: PathwayState, sceneId: string, time: number): PathwayState {
  if (!sceneId || !isTime(time)) return state;
  const rounded = Math.round(time * 10) / 10;
  if (state.last?.sceneId === sceneId && state.last.time === rounded) return state;
  return { ...state, last: { sceneId, time: rounded } };
}

/** Saves the visitor's onboarding answers. */
export function saveOnboarding(state: PathwayState, level: ExperienceLevel, goal: LearningGoal): PathwayState {
  return { ...state, onboarding: { status: 'done', level, goal } };
}

/** Marks the optional onboarding question as skipped. */
export function skipOnboarding(state: PathwayState): PathwayState {
  return { ...state, onboarding: { status: 'skipped' } };
}

/** Computes watched count and fraction for a chapter using whatever scenes it currently contains. */
export function chapterProgress(chapter: Pick<Chapter, 'scenes'>, state: PathwayState): ChapterProgress {
  const total = chapter.scenes.length;
  if (total === 0) return { watched: 0, total: 0, share: 0 };
  const watched = chapter.scenes.filter((scene) => state.watched.includes(scene.id)).length;
  return { watched, total, share: watched / total };
}

/**
 * Counts how many scenes from the start of a chapter have been watched without a gap.
 * The glowing progress line along the chapter fibre runs straight to this knot (or to the end when all are watched).
 */
export function consecutiveWatchedCount(chapter: Pick<Chapter, 'scenes'>, state: PathwayState): number {
  let count = 0;
  for (const scene of chapter.scenes) {
    if (!state.watched.includes(scene.id)) break;
    count += 1;
  }
  return count;
}

/** Preferred chapter id order for each learning goal. Falls back to the first open chapter when absent. */
const GOAL_CHAPTERS: Readonly<Record<LearningGoal, readonly string[]>> = {
  cells: ['brain-cells'],
  learning: ['connections-learning', 'brain-cells'],
  everyday: ['everyday-brain', 'sensing-moving', 'connections-learning', 'brain-cells'],
};

/** Returns the recommended starting scene from onboarding answers, or null when unset/skipped. */
export function recommendedStart(chapters: readonly Chapter[], state: PathwayState): StartRecommendation | null {
  if (state.onboarding.status !== 'done') return null;
  const { level, goal } = state.onboarding;
  const open = chapters.filter((chapter) => chapter.scenes.length > 0);
  if (open.length === 0) return null;

  // Complete beginners always get a gentle recommendation to start from the first open chapter.
  const preferences = level === 'new' ? [open[0]!.id] : GOAL_CHAPTERS[goal];
  const preferredId = preferences[0];
  const matched = preferences
    .map((id) => open.findIndex((chapter) => chapter.id === id))
    .find((index) => index >= 0);
  const index = matched !== undefined && matched >= 0 ? matched : 0;
  const chapter = open[index]!;
  const scene = chapter.scenes[0]!;
  return {
    sceneId: scene.id,
    chapterId: chapter.id,
    chapterNumber: index + 1,
    level,
    goal,
    fallback: level !== 'new' && chapter.id !== preferredId,
  };
}

/**
 * Picks the target for the overview's main button:
 * - unfinished last scene that still exists -> resume it at the saved time;
 * - watched last scene -> next unwatched scene in teaching order (wrapping to any earlier unwatched);
 * - no progress yet -> onboarding recommendation when set, otherwise the very first scene;
 * - every scene watched -> first scene as a gentle review link.
 */
export function continueTarget(chapters: readonly Chapter[], state: PathwayState): ContinueTarget | null {
  const all = chapters.flatMap((chapter) => chapter.scenes);
  if (all.length === 0) return null;

  const last = state.last;
  const lastIndex = last ? all.findIndex((scene) => scene.id === last.sceneId) : -1;

  if (last && lastIndex >= 0 && !state.watched.includes(last.sceneId)) {
    return { kind: 'resume', sceneId: last.sceneId, time: last.time };
  }

  const nextAfterLast =
    lastIndex >= 0
      ? all.slice(lastIndex + 1).find((scene) => !state.watched.includes(scene.id))
      : undefined;
  const firstUnwatched = all.find((scene) => !state.watched.includes(scene.id));

  if (state.watched.length === 0 && last === null) {
    const start = recommendedStart(chapters, state);
    return { kind: 'start', sceneId: start?.sceneId ?? all[0]!.id, time: 0 };
  }

  const next = nextAfterLast ?? firstUnwatched;
  if (next) return { kind: 'next', sceneId: next.id, time: 0 };
  return { kind: 'complete', sceneId: all[0]!.id, time: 0 };
}
