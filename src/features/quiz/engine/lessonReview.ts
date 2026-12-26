/**
 * Questions of the mode "Review the lessons": the questions at the end of the chapters, about one chapter or all.
 */
import {
  allChapterQuestions,
  hasChapterCheck,
  questionsForChapter,
  type ChapterQuestion,
} from '../../../data/lessons/questions/index.ts';
import { openChapters, type ChapterId } from '../../../data/lessons/index.ts';
import type { QuestionSource } from './mode.ts';
import { shuffle } from './random.ts';
import { INTERVALS, type Card } from './schedule.ts';

/** What the visitor wants to be asked about. */
export type Scope = 'all' | ChapterId;

/** Every choice, in teaching order. */
export const SCOPES: readonly Scope[] = ['all', ...openChapters.map(({ id }) => id).filter(hasChapterCheck)];

/** Tells whether a text is one of the choices. */
export const isScope = (value: string | null): value is Scope => SCOPES.some((scope) => scope === value);

/** Returns the card of a question. The scene is its group, so that questions about one scene do not follow each other. */
const cardOf = ({ id, sceneId }: ChapterQuestion): Card => ({ id, group: sceneId, level: 1 });

const ALL_CARDS = allChapterQuestions.map(cardOf);

/** Returns the cards of one chapter, or of all. */
export const cardsIn = (scope: Scope): readonly Card[] =>
  scope === 'all' ? ALL_CARDS : questionsForChapter(scope).map(cardOf);

/** Returns a question about a lesson, or undefined when no question has this id. */
export function findLessonQuestion(id: string): ChapterQuestion | undefined {
  return allChapterQuestions.find((question) => question.id === id);
}

export const lessonReview = {
  cards: ALL_CARDS,
  // A chapter has only a few questions, so the shortest interval must hold even when all of them have been asked.
  gap: (INTERVALS[0] ?? 1) - 1,
  build: (cardId, random) => {
    const written = findLessonQuestion(cardId);
    if (!written) throw new Error(`Unknown question id: ${cardId}`);
    return { cardId, options: shuffle(written.options.map(({ id }) => id), random), answer: written.answer };
  },
  isValid: ({ cardId, options, answer }) => {
    const written = findLessonQuestion(cardId);
    return (
      written?.answer === answer &&
      written.options.length === options.length &&
      written.options.every(({ id }) => options.includes(id))
    );
  },
} satisfies QuestionSource;
