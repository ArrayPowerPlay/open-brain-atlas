/**
 * Tests for one round of ten questions.
 */
import { describe, expect, it } from 'vitest';
import {
  advance,
  answer,
  isFinished,
  isLastQuestion,
  missedCards,
  missedRegions,
  parseRound,
  ROUND_LENGTH,
  score,
  serializeRound,
  startRound,
  type Question,
  type Round,
} from './round.ts';

/** Builds a question about a region with the right answer "yes". */
const question = (regionId: Question['regionId'] = 'pons'): Question => ({
  cardId: `about-${regionId}`,
  regionId,
  options: ['yes', 'no', 'maybe', 'never'],
  answer: 'yes',
});

const always = () => true;

describe('round', () => {
  it('counts the first answer to a question only', () => {
    const answered = answer(startRound(question()), 'no');
    expect(answered).toMatchObject({ chosen: 'no', results: [{ regionId: 'pons', correct: false }] });
    expect(answer(answered, 'yes')).toBe(answered);
  });

  it('ignores an answer that is not offered', () => {
    const round = startRound(question());
    expect(answer(round, 'other')).toBe(round);
  });

  it('moves on only after an answer', () => {
    const round = startRound(question());
    expect(advance(round, question('insula'))).toBe(round);
    const next = advance(answer(round, 'yes'), question('insula'));
    expect(next).toMatchObject({ chosen: null, question: { regionId: 'insula' } });
    expect(next.results).toHaveLength(1);
  });

  it('ends after ten answers with a score and every missed region once', () => {
    let round = startRound(question());
    for (let turn = 0; turn < ROUND_LENGTH; turn += 1) {
      expect(isLastQuestion(round)).toBe(turn === ROUND_LENGTH - 1);
      expect(isFinished(round)).toBe(false);
      round = answer(round, turn < 7 ? 'yes' : 'no');
      round = advance(round, question(turn < 7 ? 'thalamus' : 'insula'));
    }
    expect(isFinished(round)).toBe(true);
    expect(score(round)).toBe(7);
    expect(missedRegions(round)).toEqual(['thalamus', 'insula']);
    expect(answer(round, 'yes')).toBe(round);
  });
});

describe('a round of another length, about something else than regions', () => {
  /** Builds a question that belongs to no region. */
  const lessonQuestion = (cardId: string): Question => ({ cardId, options: ['yes', 'no'], answer: 'yes' });

  it('ends after its own number of questions and remembers which ones were missed', () => {
    let round = startRound(lessonQuestion('first'), 2);
    round = advance(answer(round, 'no'), lessonQuestion('second'));
    expect(isLastQuestion(round)).toBe(true);
    round = advance(answer(round, 'yes'), lessonQuestion('third'));
    expect(isFinished(round)).toBe(true);
    expect(missedCards(round)).toEqual(['first']);
    expect(missedRegions(round)).toEqual([]);
    expect(parseRound(serializeRound(round), always)).toEqual(round);
  });

  it('is dropped when its length makes no sense', () => {
    const round = startRound(lessonQuestion('first'), 2);
    for (const length of [0, -1, 1.5, 11, '2', null]) {
      expect(parseRound(JSON.stringify({ ...round, length }), always)).toBeNull();
    }
    expect(parseRound(JSON.stringify({ ...round, length: 1, finished: true }), always)).toBeNull();
  });
});

describe('saved round', () => {
  it('survives saving and reading', () => {
    const round = answer(startRound(question()), 'no');
    expect(parseRound(serializeRound(round), always)).toEqual(round);
  });

  it('is dropped when it is damaged or its question no longer fits', () => {
    const round: Round = startRound(question());
    expect(parseRound(serializeRound(round), () => false)).toBeNull();
    expect(parseRound(null, always)).toBeNull();
    expect(parseRound('{', always)).toBeNull();
    expect(parseRound('{"question":{}}', always)).toBeNull();
    expect(parseRound(JSON.stringify({ ...round, chosen: 'other' }), always)).toBeNull();
    expect(parseRound(JSON.stringify({ ...round, results: [{ regionId: 'left-brain', correct: true }] }), always)).toBeNull();
    // Chosen without a result, or a result too many.
    expect(parseRound(JSON.stringify({ ...round, chosen: 'yes' }), always)).toBeNull();
  });
});
