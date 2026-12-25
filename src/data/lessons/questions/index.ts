/**
 * Registry of chapter-end quiz questions.
 * To enable a quiz for a future chapter, add its question file here
 * and register it under its chapter id in `chapterQuestionsById`. Chapters without entries show no quiz link.
 */
import type { ChapterId } from '../chapters.ts';
import { brainCellsQuestions } from './brain-cells.ts';
import { connectionsLearningQuestions } from './connections-learning.ts';
import { everydayBrainQuestions } from './everyday-brain.ts';
import { sensingMovingQuestions } from './sensing-moving.ts';
import type { ChapterQuestion } from './schema.ts';

export * from './schema.ts';

/** Written questions grouped by chapter id. */
export const chapterQuestionsById: Readonly<Partial<Record<ChapterId, readonly ChapterQuestion[]>>> = {
  'brain-cells': brainCellsQuestions,
  'connections-learning': connectionsLearningQuestions,
  'sensing-moving': sensingMovingQuestions,
  'everyday-brain': everydayBrainQuestions,
};

/** Every chapter-end question across all enabled chapters. */
export const allChapterQuestions: readonly ChapterQuestion[] = Object.values(chapterQuestionsById).flatMap(
  (list) => list ?? [],
);

/** Returns the questions for a chapter, or an empty array if that chapter has no quiz yet. */
export function questionsForChapter(chapterId: ChapterId): readonly ChapterQuestion[] {
  return chapterQuestionsById[chapterId] ?? [];
}

/** Tells whether a chapter currently has chapter-end quiz questions enabled. */
export function hasChapterCheck(chapterId: string): chapterId is ChapterId {
  const list = chapterQuestionsById[chapterId as ChapterId];
  return Array.isArray(list) && list.length > 0;
}
