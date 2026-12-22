/**
 * One round of the quiz: a fixed number of questions, one after the other, with a result at the end.
 * A round is a plain value; every step returns a new one.
 */
import { isRegionId, type RegionId } from '../../../data/regions/index.ts';
import { isRecord, parseJson } from './progress.ts';

export const ROUND_LENGTH = 10;

/**
 * One question as it was drawn. It holds ids only, so a change of language keeps the question and the order of
 * its answers.
 */
export interface Question {
  cardId: string;
  /** The region the question is about. */
  regionId: RegionId;
  /** Ids of everything that can be chosen, in the order shown. */
  options: readonly string[];
  /** Id of the right option. */
  answer: string;
}

/** The outcome of one question. */
export interface Result {
  regionId: RegionId;
  correct: boolean;
}

/** A round in progress or finished. */
export interface Round {
  question: Question;
  /** The chosen option, or null while the question is open. */
  chosen: string | null;
  results: readonly Result[];
  /** True once the visitor has moved on from the last question. */
  finished: boolean;
}

/** Starts a round with its first question. */
export function startRound(question: Question): Round {
  return { question, chosen: null, results: [], finished: false };
}

/** Answers the open question. A second answer or an unknown option changes nothing. */
export function answer(round: Round, option: string): Round {
  const { question, chosen, results, finished } = round;
  if (finished || chosen !== null || !question.options.includes(option)) return round;
  const result = { regionId: question.regionId, correct: option === question.answer };
  return { ...round, chosen: option, results: [...results, result] };
}

/** Moves on after an answer: to the given question, or to the end of the round. */
export function advance(round: Round, next: Question): Round {
  if (round.chosen === null || round.finished) return round;
  if (isLastQuestion(round)) return { ...round, finished: true };
  return { ...round, question: next, chosen: null };
}

/** Tells whether the current question, open or answered, is the last of the round. */
export function isLastQuestion({ chosen, results }: Round): boolean {
  return results.length + (chosen === null ? 1 : 0) >= ROUND_LENGTH;
}

/** Tells whether the result page should be shown. */
export const isFinished = (round: Round): boolean => round.finished;

/** Returns the number of right answers so far. */
export const score = ({ results }: Round): number => results.filter(({ correct }) => correct).length;

/** Returns every region with a wrong answer once, in the order of the first mistake. */
export function missedRegions({ results }: Round): RegionId[] {
  return [...new Set(results.filter(({ correct }) => !correct).map(({ regionId }) => regionId))];
}

/** Returns the text to save. */
export const serializeRound = (round: Round): string => JSON.stringify(round);

/** Tells whether a parsed value is a question by shape. The mode must check it against its data. */
function isQuestion(value: unknown): value is Question {
  if (!isRecord(value)) return false;
  const { cardId, regionId, options, answer: right } = value;
  return (
    typeof cardId === 'string' &&
    typeof regionId === 'string' &&
    isRegionId(regionId) &&
    Array.isArray(options) &&
    options.every((option) => typeof option === 'string') &&
    typeof right === 'string'
  );
}

/** Tells whether a parsed value is the outcome of one question. */
function isResult(value: unknown): value is Result {
  return (
    isRecord(value) && typeof value.regionId === 'string' && isRegionId(value.regionId) && typeof value.correct === 'boolean'
  );
}

/** Reads a saved round. Returns null when it is damaged or when `isValid` no longer accepts its question. */
export function parseRound(text: string | null, isValid: (question: Question) => boolean): Round | null {
  const saved = parseJson(text);
  if (!isRecord(saved)) return null;
  const { question, chosen, results, finished } = saved;
  if (!isQuestion(question) || !isValid(question)) return null;
  if (!Array.isArray(results) || !results.every(isResult) || results.length > ROUND_LENGTH) return null;
  if (typeof finished !== 'boolean' || (finished && results.length !== ROUND_LENGTH)) return null;
  if (chosen === null) return finished || results.length === ROUND_LENGTH ? null : { question, chosen, results, finished };
  if (typeof chosen !== 'string' || !question.options.includes(chosen) || results.length === 0) return null;
  return { question, chosen, results, finished };
}
