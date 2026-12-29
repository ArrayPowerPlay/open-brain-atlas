/**
 * Unit tests for the pure chapter-check session engine:
 * stable shuffling per attempt, answering, advancing, scoring, missed scene deduplication,
 * building persisted pathway check results, and choosing the few questions of one attempt from all of a chapter.
 */
import { describe, expect, it } from 'vitest';
import { chapterQuestionsById, type ChapterQuestion } from '../../../data/lessons/questions/index.ts';
import { seeded } from '../../quiz/engine/testing.ts';
import { answerCheck, buildCheckResult, CHECK_LENGTH, checkScore, createCheckSession, drawCheckQuestions, missedScenes, nextCheck } from './engine.ts';

const SAMPLE_QUESTIONS: readonly ChapterQuestion[] = [
  {
    id: 'q1',
    chapterId: 'brain-cells',
    sceneId: 'neuron-anatomy',
    phaseId: 'signal',
    prompt: { en: 'Q1', vi: 'C1' },
    options: [
      { id: 'a', text: { en: 'A', vi: 'A' } },
      { id: 'b', text: { en: 'B', vi: 'B' } },
      { id: 'c', text: { en: 'C', vi: 'C' } },
    ],
    answer: 'b',
    explanation: { en: 'E1', vi: 'GT1' },
  },
  {
    id: 'q2',
    chapterId: 'brain-cells',
    sceneId: 'action-potential',
    phaseId: 'peak',
    prompt: { en: 'Q2', vi: 'C2' },
    options: [
      { id: 'x', text: { en: 'X', vi: 'X' } },
      { id: 'y', text: { en: 'Y', vi: 'Y' } },
      { id: 'z', text: { en: 'Z', vi: 'Z' } },
    ],
    answer: 'x',
    explanation: { en: 'E2', vi: 'GT2' },
  },
  {
    id: 'q3',
    chapterId: 'brain-cells',
    sceneId: 'action-potential',
    phaseId: 'stimulus',
    prompt: { en: 'Q3', vi: 'C3' },
    options: [
      { id: 'm', text: { en: 'M', vi: 'M' } },
      { id: 'n', text: { en: 'N', vi: 'N' } },
      { id: 'p', text: { en: 'P', vi: 'P' } },
    ],
    answer: 'p',
    explanation: { en: 'E3', vi: 'GT3' },
  },
];

describe('chapter check session engine', () => {
  it('shuffles option order stably using the provided random source', () => {
    const fixed = () => 0.4;
    const session = createCheckSession(SAMPLE_QUESTIONS, fixed);
    expect(session.questions).toHaveLength(3);
    expect(session.index).toBe(0);
    expect(session.chosen).toBeNull();
    expect(session.finished).toBe(false);
    // Same option ids preserved for every question.
    expect(new Set(session.questions[0]!.options.map((o) => o.id))).toEqual(new Set(['a', 'b', 'c']));
    // Option order does not change after answering.
    const orderBefore = session.questions[0]!.options.map((o) => o.id);
    const answered = answerCheck(session, 'b');
    expect(answered.questions[0]!.options.map((o) => o.id)).toEqual(orderBefore);
  });

  it('tracks right/wrong answers, ignores duplicate clicks, and finishes after the last question', () => {
    let session = createCheckSession(SAMPLE_QUESTIONS, () => 0);
    session = answerCheck(session, 'b'); // right (q1)
    const ignored = answerCheck(session, 'a');
    expect(ignored).toBe(session);
    expect(session.chosen).toBe('b');
    expect(checkScore(session)).toBe(1);

    session = nextCheck(session);
    expect(session.index).toBe(1);
    expect(session.chosen).toBeNull();
    expect(session.finished).toBe(false);

    session = answerCheck(session, 'y'); // wrong (q2 -> action-potential/peak)
    session = nextCheck(session);
    session = answerCheck(session, 'm'); // wrong (q3 -> action-potential/stimulus)
    expect(checkScore(session)).toBe(1);

    session = nextCheck(session);
    expect(session.finished).toBe(true);
    expect(missedScenes(session)).toEqual([{ sceneId: 'action-potential', phaseId: 'peak' }]);
    expect(buildCheckResult(session)).toEqual({
      score: 1,
      total: 3,
      missedQuestionIds: ['q2', 'q3'],
      missedSceneIds: ['action-potential', 'action-potential'],
    });
  });

  it('ignores nextCheck before answering the current question', () => {
    const session = createCheckSession(SAMPLE_QUESTIONS, () => 0);
    expect(nextCheck(session)).toBe(session);
  });
});

describe('questions of one attempt', () => {
  const chapters = Object.entries(chapterQuestionsById);
  const idsOf = (questions: readonly ChapterQuestion[]) => questions.map(({ id }) => id);

  it.each(chapters)('are five about five different lessons, in teaching order: %s', (_chapter, pool) => {
    for (let seed = 1; seed <= 30; seed += 1) {
      const drawn = drawCheckQuestions(pool, {}, seeded(seed));
      expect(drawn).toHaveLength(CHECK_LENGTH);
      expect(new Set(drawn.map(({ sceneId }) => sceneId)).size).toBe(CHECK_LENGTH);
      expect(drawn).toEqual(pool.filter((question) => drawn.includes(question)));
    }
  });

  it.each(chapters)('reach every question sooner or later: %s', (_chapter, pool) => {
    const random = seeded(2);
    const seen = new Set(Array.from({ length: 60 }, () => idsOf(drawCheckQuestions(pool, {}, random))).flat());
    expect(seen.size).toBe(pool.length);
  });

  it.each(chapters)('ask the missed ones again and leave out those answered right: %s', (_chapter, pool) => {
    for (let seed = 1; seed <= 30; seed += 1) {
      const random = seeded(seed);
      const before = idsOf(drawCheckQuestions(pool, {}, random));
      const [missed, right] = [before.slice(0, 2), before.slice(2)];
      const again = idsOf(drawCheckQuestions(pool, { missed, right }, random));
      expect(again).toHaveLength(CHECK_LENGTH);
      expect(again).toEqual(expect.arrayContaining(missed));
      expect(again.filter((id) => right.includes(id))).toEqual([]);
    }
  });

  it('ask every missed one again, also when several are about the same lesson, as in results saved earlier', () => {
    const missed = ['bc-below-threshold', 'bc-na-k-order', 'bc-slow-k-close', 'a-question-that-is-gone'];
    const again = idsOf(drawCheckQuestions(chapterQuestionsById['brain-cells']!, { missed }, seeded(4)));
    expect(again).toHaveLength(CHECK_LENGTH);
    expect(again).toEqual(expect.arrayContaining(missed.slice(0, 3)));
  });

  it('are all there are when a chapter has only a few', () => {
    expect(idsOf(drawCheckQuestions(SAMPLE_QUESTIONS, {}, seeded(1)))).toEqual(['q1', 'q2', 'q3']);
  });
});
