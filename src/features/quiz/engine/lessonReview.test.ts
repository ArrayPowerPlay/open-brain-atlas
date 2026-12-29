/**
 * Tests for the questions of the mode "Review the lessons".
 */
import { describe, expect, it } from 'vitest';
import { allChapterQuestions, chapterQuestionsById } from '../../../data/lessons/questions/index.ts';
import { cardsIn, isScope, lessonReview, SCOPES } from './lessonReview.ts';
import { EMPTY_DECK, pickCard, recordAnswer } from './schedule.ts';
import { seeded } from './testing.ts';

describe('lessonReview', () => {
  it('has one card per question, grouped by scene, and can be limited to a chapter', () => {
    expect(lessonReview.cards.map(({ id }) => id)).toEqual(allChapterQuestions.map(({ id }) => id));
    expect(cardsIn('all')).toBe(lessonReview.cards);
    for (const [chapterId, questions] of Object.entries(chapterQuestionsById)) {
      if (!isScope(chapterId)) throw new Error(`Not a choice: ${chapterId}`);
      expect(cardsIn(chapterId).map(({ id, group }) => [id, group])).toEqual(questions.map(({ id, sceneId }) => [id, sceneId]));
    }
    expect(SCOPES).toHaveLength(5);
    expect(isScope('left-brain')).toBe(false);
  });

  it('shuffles the answers, so that the right one stands in every place equally often', () => {
    const random = seeded(5);
    for (const { id, answer, options } of allChapterQuestions) {
      const places = options.map(() => 0);
      for (let turn = 0; turn < 400; turn += 1) {
        const question = lessonReview.build(id, random);
        expect(question.answer).toBe(answer);
        expect(lessonReview.isValid(question)).toBe(true);
        const place = question.options.indexOf(answer);
        places[place] = (places[place] ?? 0) + 1;
      }
      const share = 400 / options.length;
      places.forEach((count) => expect(Math.abs(count - share), `${id}: ${places.join()}`).toBeLessThan(share * 0.4));
    }
  });

  it.each([['longest', Math.max], ['shortest', Math.min]] as const)('cannot be guessed by picking the %s answer', (_name, pick) => {
    for (const language of ['en', 'vi'] as const) {
      const guessed = allChapterQuestions.filter(({ options, answer }) => {
        const length = pick(...options.map(({ text }) => text[language].length));
        return options.find(({ id }) => id === answer)?.text[language].length === length;
      });
      expect(guessed.length, language).toBeLessThanOrEqual(allChapterQuestions.length * 0.4);
    }
  });

  it('recognises questions that no longer fit the data', () => {
    const question = lessonReview.build(allChapterQuestions[0]?.id ?? '', seeded(1));
    expect(lessonReview.isValid({ ...question, cardId: 'removed-question' })).toBe(false);
    expect(lessonReview.isValid({ ...question, options: question.options.slice(1) })).toBe(false);
    expect(lessonReview.isValid({ ...question, answer: 'something-else' })).toBe(false);
    expect(() => lessonReview.build('removed-question', seeded(1))).toThrow();
  });

  it('keeps three other questions between repeats, also when only one short chapter is played after another', () => {
    const random = seeded(3);
    let deck = EMPTY_DECK;
    const asked: string[] = [];
    for (let turn = 0; turn < 80; turn += 1) {
      const scope = turn < 40 ? 'brain-cells' : 'sensing-moving';
      const { id } = pickCard(cardsIn(scope), deck, random, lessonReview.gap);
      expect(asked.slice(-3)).not.toContain(id);
      deck = recordAnswer(deck, id, turn % 4 !== 1);
      asked.push(id);
    }
    // One deck for all chapters: nothing learned in the first is lost by playing the second.
    for (const { id } of cardsIn('brain-cells')) expect(deck.cards[id]).toBeDefined();
  });
});
