/**
 * The state of the quiz and everything that changes it. Progress stays in localStorage. The round in progress is in
 * sessionStorage, so it survives a reload or a visit to a region page, but not closing the tab.
 */
import { useMemo } from 'react';
import { NO_PROGRESS, parseProgress, serializeProgress, type Progress } from '../engine/progress.ts';
import { browserRandom } from '../engine/random.ts';
import {
  advance,
  answer,
  parseRound,
  ROUND_LENGTH,
  serializeRound,
  startRound,
  type Question,
  type Round,
} from '../engine/round.ts';
import { EMPTY_DECK, pickCard, recordAnswer, type Deck } from '../engine/schedule.ts';
import type { QuizMode } from '../modes/types.ts';
import { createSavedText, type SavedText } from './savedText.ts';

export const PROGRESS_KEY = 'oba-quiz-progress';
/** The mode id is added to this. */
export const ROUND_KEY = 'oba-quiz-round-';

const savedProgress = createSavedText(() => localStorage, PROGRESS_KEY);
const savedRounds = new Map<string, SavedText>();

/** Returns the storage of one mode's round. */
function savedRound({ id }: QuizMode): SavedText {
  const saved = savedRounds.get(id) ?? createSavedText(() => sessionStorage, ROUND_KEY + id);
  savedRounds.set(id, saved);
  return saved;
}

/** Returns the round in storage, or null when there is none that still works. */
const readRound = (mode: QuizMode): Round | null => parseRound(savedRound(mode).get(), mode.source.isValid);

/** Returns what is remembered about one mode. */
const getDeck = (progress: Progress, mode: QuizMode): Deck => progress[mode.id] ?? EMPTY_DECK;

/** Returns the cards that a mode may ask at the moment. */
const chosenCards = ({ source }: QuizMode) => source.chosenCards?.() ?? source.cards;

/** Draws the next question from the progress made so far. */
function drawQuestion(mode: QuizMode): Question {
  const { build, gap } = mode.source;
  const card = pickCard(chosenCards(mode), getDeck(parseProgress(savedProgress.get()), mode), browserRandom, gap);
  return build(card.id, browserRandom);
}

/** Begins a new round and forgets the current one. A small choice of cards makes a short round, not one full of repeats. */
export function startNewRound(mode: QuizMode) {
  savedRound(mode).set(serializeRound(startRound(drawQuestion(mode), Math.min(ROUND_LENGTH, chosenCards(mode).length))));
}

/** Begins a round unless one is there already. */
export function ensureRound(mode: QuizMode) {
  if (!readRound(mode)) startNewRound(mode);
}

/** Forgets a round whose result was already shown, so that opening the mode starts a new one. */
export function clearFinishedRound(mode: QuizMode) {
  if (readRound(mode)?.finished) savedRound(mode).set(null);
}

/** Answers the open question and remembers the outcome for later rounds. */
export function answerQuestion(mode: QuizMode, option: string) {
  const round = readRound(mode);
  if (!round) return;
  const answered = answer(round, option);
  if (answered === round) return;
  savedRound(mode).set(serializeRound(answered));
  // Read again right before writing, so that answers from another browser tab are kept.
  const progress = parseProgress(savedProgress.get());
  const { cardId, answer: right } = round.question;
  const deck = recordAnswer(getDeck(progress, mode), cardId, option === right);
  savedProgress.set(serializeProgress({ ...progress, [mode.id]: deck }));
}

/** Goes on after an answer: to the next question or to the result. */
export function goOn(mode: QuizMode) {
  const round = readRound(mode);
  if (round) savedRound(mode).set(serializeRound(advance(round, drawQuestion(mode))));
}

/** Deletes all progress and every open round. */
export function resetQuiz(modes: readonly QuizMode[]) {
  savedProgress.set(null);
  for (const mode of modes) savedRound(mode).set(null);
}

/** Hook that returns the round of a mode, or null before `ensureRound`. */
export function useRound(mode: QuizMode): Round | null {
  const text = savedRound(mode).use();
  return useMemo(() => parseRound(text, mode.source.isValid), [text, mode]);
}

/** Hook that returns the progress of all modes. */
export function useProgress(): Progress {
  const text = savedProgress.use();
  return useMemo(() => (text === null ? NO_PROGRESS : parseProgress(text)), [text]);
}
