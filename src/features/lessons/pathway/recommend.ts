/**
 * Pure mapper from quiz progress to review suggestions.
 * Suggests up to 3 brain regions whose quiz cards were missed (box < 2), linking primarily to each region on the 3D brain.
 * Attaches a lesson link ONLY when `REGION_LESSON_LINKS` records an open lesson whose own text discusses that region.
 */
import { REGION_LESSON_LINKS, type Chapter, type LessonScene } from '../../../data/lessons/index.ts';
import type { FunctionQuestion } from '../../../data/quiz/index.ts';
import { isRegionId, type RegionId } from '../../../data/regions/index.ts';
import type { Progress } from '../../quiz/engine/progress.ts';
import type { PathwayState } from './model.ts';

/** Cards below this Leitner box were missed and have not yet recovered to "known". */
const KNOWN_BOX = 2;

/** Maximum number of regions suggested for review at once. */
const MAX_SUGGESTIONS = 3;

/** One brain region worth reviewing, with an optional lesson link when that lesson actually mentions the region. */
export interface ReviewSuggestion {
  readonly regionId: RegionId;
  readonly missCount: number;
  /** Present only when an open lesson explicitly mentions this region in its text. */
  readonly lesson: LessonScene | null;
}

/** Counts missed quiz cards per valid brain region across all quiz modes. */
function countMissedByRegion(progress: Progress, questions: readonly FunctionQuestion[]): Map<RegionId, number> {
  const questionRegion = new Map(questions.map((question) => [question.id, question.regionId]));
  const counts = new Map<RegionId, number>();

  for (const [modeId, deck] of Object.entries(progress)) {
    for (const [cardId, memory] of Object.entries(deck.cards)) {
      if (memory.box >= KNOWN_BOX) continue;
      const candidate = modeId === 'by-function' ? questionRegion.get(cardId) : cardId;
      if (!isRegionId(candidate)) continue;
      counts.set(candidate, (counts.get(candidate) ?? 0) + 1);
    }
  }
  return counts;
}

/**
 * Returns up to three brain regions worth reviewing based on missed quiz questions,
 * sorted by miss count descending.
 */
export function suggestReviews(
  progress: Progress,
  chapters: readonly Chapter[],
  questions: readonly FunctionQuestion[],
): ReviewSuggestion[] {
  const openScenes = new Map<string, LessonScene>();
  for (const chapter of chapters) {
    for (const scene of chapter.scenes) openScenes.set(scene.id, scene);
  }

  const missed = countMissedByRegion(progress, questions);
  if (missed.size === 0) return [];

  return [...missed.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, MAX_SUGGESTIONS)
    .map(([regionId, missCount]) => {
      const linkedIds = REGION_LESSON_LINKS[regionId] ?? [];
      const lessonId = linkedIds.find((id) => openScenes.has(id));
      return {
        regionId,
        missCount,
        lesson: lessonId ? openScenes.get(lessonId)! : null,
      };
    });
}

/** One lesson scene suggested for review because the visitor missed a chapter-end quiz question about it. */
export interface ChapterReviewSuggestion {
  readonly scene: LessonScene;
  readonly chapter: Chapter;
  readonly missCount: number;
}

/**
 * Returns up to three lesson scenes worth reviewing based on missed questions
 * in the visitor's most recent chapter-end quiz attempts.
 */
export function suggestChapterReviews(pathway: PathwayState, chapters: readonly Chapter[]): ChapterReviewSuggestion[] {
  const sceneLookup = new Map<string, { scene: LessonScene; chapter: Chapter }>();
  for (const chapter of chapters) {
    for (const scene of chapter.scenes) {
      sceneLookup.set(scene.id, { scene, chapter });
    }
  }

  const counts = new Map<string, number>();
  for (const result of Object.values(pathway.checks)) {
    for (const sceneId of result.missedSceneIds) {
      if (!sceneLookup.has(sceneId)) continue;
      counts.set(sceneId, (counts.get(sceneId) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, MAX_SUGGESTIONS)
    .map(([sceneId, missCount]) => {
      const match = sceneLookup.get(sceneId)!;
      return { scene: match.scene, chapter: match.chapter, missCount };
    });
}
