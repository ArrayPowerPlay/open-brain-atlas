/**
 * What the engine needs to know about a quiz mode. The drawing part of a mode is in ../modes.
 */
import type { Random } from './random.ts';
import type { Question } from './round.ts';
import type { Card } from './schedule.ts';

/** The rules of one quiz mode: what it can ask and how a question is drawn. */
export interface QuestionSource {
  cards: readonly Card[];
  /** Draws the options of one card. The id must be one of `cards`. */
  build: (cardId: string, random: Random) => Question;
  /** Tells whether a question from an earlier visit still fits the data. */
  isValid: (question: Question) => boolean;
}
