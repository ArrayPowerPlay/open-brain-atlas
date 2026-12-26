/**
 * One round of the quiz: a number of questions known from the start, one after the other, with a result at the end.
 * A round is a plain value; every step returns a new one.
 */
import { isRegionId, type RegionId } from '../../../data/regions/index.ts';
import { isRecord, parseJson } from './progress.ts';

/** The usual number of questions, which is also the largest. */
export const ROUND_LENGTH = 10;

/**
 * One question as it was drawn. It holds ids only, so a change of language keeps the question and the order of
 * its answers.
 */
export interface Question {
  cardId: string;
  /** The region the question is about. Absent when it is about something else. */
  regionId?: RegionId;
  /** Ids of everything that can be chosen, in the order shown. */
  options: readonly string[];
  /** Id of the right option. */
  answer: string;
}

/** The outcome of one question. It names what to look at again: the region, or the card when there is no region. */
export interface Result {
  regionId?: RegionId;
  cardId?: string;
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
  /** Number of questions, when it is not ROUND_LENGTH. */
  length?: number;
}

/** Starts a round with its first question. There may be fewer questions than usual, but not more. */
export function startRound(question: Question, length = ROUND_LENGTH): Round {
  const round = { question, chosen: null, results: [], finished: false };
  return length < ROUND_LENGTH ? { ...round, length } : round;
}

/** Returns the number of questions in a round. */
export const roundLength = ({ length = ROUND_LENGTH }: Pick<Round, 'length'>): number => length;

/** Returns the region a question is about. Only for modes that ask about regions; anything else is a programming error. */
export function regionOf({ cardId, regionId }: Question): RegionId {
  if (!regionId) throw new Error(`This question is about no region: ${cardId}`);
  return regionId;
}

/** Answers the open question. A second answer or an unknown option changes nothing. */
export function answer(round: Round, option: string): Round {
  const { question, chosen, results, finished } = round;
  if (finished || chosen !== null || !question.options.includes(option)) return round;
  const { cardId, regionId } = question;
  const result = { ...(regionId ? { regionId } : { cardId }), correct: option === question.answer };
  return { ...round, chosen: option, results: [...results, result] };
}

/** Moves on after an answer: to the given question, or to the end of the round. */
export function advance(round: Round, next: Question): Round {
  if (round.chosen === null || round.finished) return round;
  if (isLastQuestion(round)) return { ...round, finished: true };
  return { ...round, question: next, chosen: null };
}

/** Tells whether the current question, open or answered, is the last of the round. */
export function isLastQuestion(round: Round): boolean {
  return round.results.length + (round.chosen === null ? 1 : 0) >= roundLength(round);
}

/** Tells whether the result page should be shown. */
export const isFinished = (round: Round): boolean => round.finished;

/** Returns the number of right answers so far. */
export const score = ({ results }: Round): number => results.filter(({ correct }) => correct).length;

/** Returns every region with a wrong answer once, in the order of the first mistake. */
export function missedRegions({ results }: Round): RegionId[] {
  return [...new Set(results.flatMap(({ correct, regionId }) => (correct || !regionId ? [] : [regionId])))];
}

/** Returns every missed question that is about no region once, in the order of the first mistake. */
export function missedCards({ results }: Round): string[] {
  return [...new Set(results.flatMap(({ correct, cardId }) => (correct || !cardId ? [] : [cardId])))];
}

/** Returns the text to save. */
export const serializeRound = (round: Round): string => JSON.stringify(round);

/** Tells whether a parsed value is a region id or missing. */
const isRegionOrAbsent = (value: unknown) => value === undefined || (typeof value === 'string' && isRegionId(value));

/** Tells whether a parsed value is a question by shape. The mode must check it against its data. */
function isQuestion(value: unknown): value is Question {
  if (!isRecord(value)) return false;
  const { cardId, regionId, options, answer: right } = value;
  return (
    typeof cardId === 'string' &&
    isRegionOrAbsent(regionId) &&
    Array.isArray(options) &&
    options.every((option) => typeof option === 'string') &&
    typeof right === 'string'
  );
}

/** Tells whether a parsed value is the outcome of one question. */
function isResult(value: unknown): value is Result {
  if (!isRecord(value) || typeof value.correct !== 'boolean') return false;
  return value.regionId === undefined ? typeof value.cardId === 'string' : isRegionOrAbsent(value.regionId);
}

/** Tells whether a parsed value is a number of questions that a round can have. */
const isLength = (value: unknown): value is number =>
  Number.isInteger(value) && (value as number) >= 1 && (value as number) <= ROUND_LENGTH;

/** Reads a saved round. Returns null when it is damaged or when `isValid` no longer accepts its question. */
export function parseRound(text: string | null, isValid: (question: Question) => boolean): Round | null {
  const saved = parseJson(text);
  if (!isRecord(saved)) return null;
  const { question, chosen, results, finished, length = ROUND_LENGTH } = saved;
  if (!isQuestion(question) || !isValid(question)) return null;
  if (!Array.isArray(results) || !results.every(isResult) || !isLength(length) || results.length > length) return null;
  if (typeof finished !== 'boolean' || (finished && results.length !== length)) return null;
  const state = { question, results, finished, ...(length < ROUND_LENGTH && { length }) };
  if (chosen === null) return finished || results.length === length ? null : { ...state, chosen };
  if (typeof chosen !== 'string' || !question.options.includes(chosen) || results.length === 0) return null;
  return { ...state, chosen };
}
