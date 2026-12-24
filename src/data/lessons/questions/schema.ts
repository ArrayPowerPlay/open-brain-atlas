/**
 * Schema for chapter-end quiz questions in the Lessons tab.
 * Each question checks understanding of a specific scene (and optionally a specific phase)
 * using only ideas already taught in that scene's text.
 */
import type { Localized } from '../../../i18n/index.ts';
import type { ChapterId } from '../chapters.ts';

/** One selectable answer choice inside a chapter question. */
export interface ChapterQuestionOption {
  /** Stable id unique within the question. */
  readonly id: string;
  readonly text: Localized;
}

/** Three or four answer choices. The UI shuffles them stably for each attempt. */
export type ChapterQuestionOptions =
  | readonly [ChapterQuestionOption, ChapterQuestionOption, ChapterQuestionOption]
  | readonly [ChapterQuestionOption, ChapterQuestionOption, ChapterQuestionOption, ChapterQuestionOption];

/** One understanding question shown at the end of a chapter. */
export interface ChapterQuestion {
  /** Stable kebab-case id used in tests and saved results. Never reuse or rename. */
  readonly id: string;
  /** Chapter this question checks. */
  readonly chapterId: ChapterId;
  /** Lesson scene whose text supports this question and its explanation. */
  readonly sceneId: string;
  /** Optional phase id inside that scene so "Review this scene" can jump to the right step. */
  readonly phaseId?: string;
  /** The question shown to the learner. */
  readonly prompt: Localized;
  /** Three or four plausible choices, exactly one of which is right. */
  readonly options: ChapterQuestionOptions;
  /** Id of the single right option. */
  readonly answer: string;
  /** Short explanation (1–2 sentences) shown immediately after answering. */
  readonly explanation: Localized;
}

/** Identity helper that preserves literal types when authoring question lists. */
export function defineChapterQuestions<const List extends readonly ChapterQuestion[]>(questions: List): List {
  return questions;
}
