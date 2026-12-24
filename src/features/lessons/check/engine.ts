/**
 * Pure session logic for chapter-end quizzes.
 * Shuffles options once per attempt (so choices stay steady until retry), tracks answers,
 * deduplicates missed scenes for review, and builds a result object for the pathway store.
 */
import type { ChapterQuestion } from '../../../data/lessons/questions/schema.ts';
import { browserRandom, shuffle, type Random } from '../../quiz/engine/random.ts';
import type { ChapterCheckResult } from '../pathway/model.ts';

/** Outcome of one answered question inside a chapter-check session. */
export interface CheckAnswerResult {
  readonly questionId: string;
  readonly sceneId: string;
  readonly phaseId?: string;
  readonly correct: boolean;
}

/** A missed scene worth reviewing after finishing a chapter check. */
export interface MissedSceneRef {
  readonly sceneId: string;
  readonly phaseId?: string;
}

/** Full state of an in-progress or finished chapter-end quiz attempt. */
export interface CheckSession {
  readonly questions: readonly ChapterQuestion[];
  readonly index: number;
  readonly chosen: string | null;
  readonly results: readonly CheckAnswerResult[];
  readonly finished: boolean;
}

/** Starts a fresh session with each question's options shuffled stably using `random`. */
export function createCheckSession(questions: readonly ChapterQuestion[], random: Random = browserRandom): CheckSession {
  const shuffled = questions.map((question) => ({
    ...question,
    options: shuffle(question.options, random) as unknown as ChapterQuestion['options'],
  }));
  return {
    questions: shuffled,
    index: 0,
    chosen: null,
    results: [],
    finished: shuffled.length === 0,
  };
}

/** Records an answer for the current question. Returns the same session if already answered or finished. */
export function answerCheck(session: CheckSession, optionId: string): CheckSession {
  if (session.finished || session.chosen !== null) return session;
  const question = session.questions[session.index];
  if (!question) return session;
  const correct = optionId === question.answer;
  return {
    ...session,
    chosen: optionId,
    results: [
      ...session.results,
      {
        questionId: question.id,
        sceneId: question.sceneId,
        phaseId: question.phaseId,
        correct,
      },
    ],
  };
}

/** Advances to the next question, or marks the session finished after the last question. */
export function nextCheck(session: CheckSession): CheckSession {
  if (session.finished || session.chosen === null) return session;
  if (session.index + 1 >= session.questions.length) {
    return { ...session, chosen: null, finished: true };
  }
  return { ...session, index: session.index + 1, chosen: null };
}

/** Counts how many questions were answered correctly so far. */
export function checkScore(session: CheckSession): number {
  return session.results.filter((entry) => entry.correct).length;
}

/** Returns unique missed scenes (keeping the first missed phase for each scene). */
export function missedScenes(session: CheckSession): MissedSceneRef[] {
  const seen = new Set<string>();
  const list: MissedSceneRef[] = [];
  for (const entry of session.results) {
    if (entry.correct || seen.has(entry.sceneId)) continue;
    seen.add(entry.sceneId);
    list.push({ sceneId: entry.sceneId, phaseId: entry.phaseId });
  }
  return list;
}

/** Builds the persistable result object stored in the personal pathway store. */
export function buildCheckResult(session: CheckSession): ChapterCheckResult {
  const wrong = session.results.filter((entry) => !entry.correct);
  return {
    score: checkScore(session),
    total: session.questions.length,
    missedQuestionIds: wrong.map((entry) => entry.questionId),
    missedSceneIds: wrong.map((entry) => entry.sceneId),
  };
}
