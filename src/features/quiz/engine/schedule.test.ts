/**
 * Tests for choosing the next question: missed ones soon, known ones later, all regions evenly.
 */
import { describe, expect, it } from 'vitest';
import { REGIONS } from '../../../data/regions/index.ts';
import { countKnown, EMPTY_DECK, pickCard, recordAnswer, type Card, type Deck } from './schedule.ts';
import { seeded } from './testing.ts';

/** One card per region, like the "name the region" mode. */
const REGION_CARDS: Card[] = REGIONS.map(({ id }) => ({ id, group: id, level: 1 }));

/** Five cards per region with rising levels, like the written questions. */
const WRITTEN_CARDS: Card[] = REGIONS.flatMap(({ id }) =>
  [1, 1, 2, 2, 3].map((level, index) => ({ id: `${id}-${index}`, group: id, level })),
);

/** Plays a number of questions. `isRight` decides each answer. Returns the ids asked and the final deck. */
function play(cards: Card[], count: number, isRight: (id: string, turn: number) => boolean, seed = 1) {
  const random = seeded(seed);
  let deck: Deck = EMPTY_DECK;
  const asked: string[] = [];
  for (let turn = 0; turn < count; turn += 1) {
    const { id } = pickCard(cards, deck, random);
    deck = recordAnswer(deck, id, isRight(id, turn));
    asked.push(id);
  }
  return { asked, deck };
}

describe('pickCard', () => {
  it('asks a missed question again after three others', () => {
    for (const cards of [REGION_CARDS, WRITTEN_CARDS]) {
      const { asked } = play(cards, 5, (_, turn) => turn !== 0);
      expect(asked[4]).toBe(asked[0]);
      expect(new Set(asked).size).toBe(4);
    }
  });

  it('needs several right answers in a row, further and further apart, after a mistake', () => {
    const missed = play(WRITTEN_CARDS, 1, () => false).asked[0] ?? '';
    const { asked } = play(WRITTEN_CARDS, 100, (_, turn) => turn !== 0);
    const turns = asked.flatMap((id, turn) => (id === missed ? [turn] : []));
    const gaps = turns.slice(1).map((turn, index) => turn - (turns[index] ?? 0));
    expect(gaps.length).toBeGreaterThanOrEqual(2);
    expect([...gaps].sort((a, b) => a - b)).toEqual(gaps);
    expect(new Set(gaps).size).toBe(gaps.length);
  });

  it('never asks the same question or the same region twice in a row', () => {
    for (const cards of [REGION_CARDS, WRITTEN_CARDS]) {
      const { asked } = play(cards, 400, (_, turn) => turn % 3 !== 0);
      const regions = asked.map((id) => cards.find((card) => card.id === id)?.group);
      regions.forEach((region, turn) => expect(region).not.toBe(regions[turn - 1]));
    }
  });

  it('reaches every region once before any comes back, when all answers are right', () => {
    const { asked } = play(REGION_CARDS, 20, () => true);
    expect(new Set(asked).size).toBe(20);
    const written = play(WRITTEN_CARDS, 20, () => true).asked.map((id) => id.replace(/-\d$/, ''));
    expect(new Set(written).size).toBe(20);
  });

  it('starts with the easy questions and shows every question before repeating known ones', () => {
    const { asked } = play(WRITTEN_CARDS, 100, () => true);
    expect(new Set(asked).size).toBe(100);
    const levels = asked.map((id) => WRITTEN_CARDS.find((card) => card.id === id)?.level ?? 0);
    expect([...levels].sort()).toEqual(levels);
  });

  it('keeps coming back to every region in the long run', () => {
    const { asked } = play(REGION_CARDS, 400, (id) => id !== 'pons');
    for (const { id } of REGION_CARDS) {
      expect(asked.filter((other) => other === id).length, id).toBeGreaterThanOrEqual(5);
    }
    const others = asked.filter((id) => id !== 'pons').length / 19;
    expect(asked.filter((id) => id === 'pons').length).toBeGreaterThan(others * 2);
  });

  it('still finds a question when everything was missed or there is only one', () => {
    // Repeats must not crowd out new questions for somebody who misses a lot.
    expect(new Set(play(REGION_CARDS, 60, () => false).asked).size).toBe(20);
    expect(new Set(play(WRITTEN_CARDS, 60, () => false).asked).size).toBeGreaterThanOrEqual(30);
    const [only] = REGION_CARDS;
    if (!only) throw new Error('No cards');
    expect(play([only], 3, () => true).asked).toEqual([only.id, only.id, only.id]);
  });

  it('ignores remembered questions that no longer exist', () => {
    const deck = recordAnswer(recordAnswer(EMPTY_DECK, 'removed-question', false), 'pons', true);
    for (let turn = 0; turn < 20; turn += 1) {
      expect(REGION_CARDS).toContain(pickCard(REGION_CARDS, { ...deck, answered: 100 }, seeded(turn)));
    }
  });
});

describe('pickCard with few cards', () => {
  /** Three groups with one, three and one card, like the questions about one chapter. */
  const FEW: Card[] = ['a', 'b', 'b', 'b', 'c'].map((group, index) => ({ id: `${group}-${index}`, group, level: 1 }));

  /** Plays like `play`, but leaves a gap of other questions before a question comes back. */
  function playWithGap(cards: Card[], count: number, isRight: (turn: number) => boolean, gap: number, seed: number) {
    const random = seeded(seed);
    let deck: Deck = EMPTY_DECK;
    return Array.from({ length: count }, (_, turn) => {
      const { id } = pickCard(cards, deck, random, gap);
      deck = recordAnswer(deck, id, isRight(turn));
      return id;
    });
  }

  it('leaves the wanted number of other questions in between, right or wrong', () => {
    for (let seed = 1; seed <= 20; seed += 1) {
      const asked = playWithGap(FEW, 60, (turn) => (turn * seed) % 3 !== 0, 3, seed);
      asked.forEach((id, turn) => expect(asked.slice(Math.max(0, turn - 3), turn)).not.toContain(id));
      expect(new Set(asked).size).toBe(5);
    }
  });

  it('asks every question once in a round of the same length when all answers are right', () => {
    expect(new Set(playWithGap(FEW, 5, () => true, 3, 1)).size).toBe(5);
  });

  it('shortens the gap when there are not enough cards for it', () => {
    const asked = playWithGap(FEW.slice(0, 2), 6, () => false, 3, 1);
    asked.forEach((id, turn) => expect(id).not.toBe(asked[turn - 1]));
    expect(playWithGap(FEW.slice(0, 1), 3, () => true, 3, 1)).toEqual(['a-0', 'a-0', 'a-0']);
  });
});

describe('countKnown', () => {
  it('counts first-time right answers, and missed ones only after two right answers', () => {
    let deck = recordAnswer(EMPTY_DECK, 'pons', true);
    expect(countKnown(REGION_CARDS, deck)).toBe(1);
    deck = recordAnswer(deck, 'insula', false);
    expect(countKnown(REGION_CARDS, deck)).toBe(1);
    deck = recordAnswer(deck, 'insula', true);
    expect(countKnown(REGION_CARDS, deck)).toBe(1);
    deck = recordAnswer(deck, 'insula', true);
    expect(countKnown(REGION_CARDS, deck)).toBe(2);
    expect(countKnown(REGION_CARDS, recordAnswer(deck, 'pons', false))).toBe(1);
  });

  it('leaves out questions that no longer exist', () => {
    expect(countKnown(REGION_CARDS, recordAnswer(EMPTY_DECK, 'removed-question', true))).toBe(0);
  });
});
