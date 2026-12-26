/**
 * What the engine needs to know about a quiz mode. The drawing part of a mode is in ../modes.
 */
import type { Random } from './random.ts';
import type { Question } from './round.ts';
import type { Card } from './schedule.ts';

/** The rules of one quiz mode: what it can ask and how a question is drawn. */
export interface QuestionSource {
  /** Every card there is. */
  cards: readonly Card[];
  /** Returns the cards to draw from at the moment, for a mode with a choice of topics. Left out when that is all of them. */
  chosenCards?: () => readonly Card[];
  /** Number of other questions before a card may come back; see `pickCard`. */
  gap?: number;
  /** Draws the options of one card. The id must be one of `cards`. */
  build: (cardId: string, random: Random) => Question;
  /** Tells whether a question from an earlier visit still fits the data. */
  isValid: (question: Question) => boolean;
}
