/**
 * Spaced repetition for the quiz: a Leitner box system that counts questions instead of days.
 *
 * Why questions and not days: most visitors play a few rounds in one sitting. Counting questions brings a missed
 * one back within the same round, works the same after a week's break, and needs no clock. "Now" is simply the
 * number of questions answered so far, which is part of the deck.
 */
import type { RegionId } from '../../../data/regions/index.ts';
import { pickOne, type Random } from './random.ts';

/** One question that a mode can ask, without its text. */
export interface Card {
  /** Stable id, used to store progress. */
  id: string;
  regionId: RegionId;
  /** Lower levels come first among questions that were never asked. */
  level: number;
}

/** What is remembered about a question that was answered at least once. */
export interface Memory {
  /** Position in INTERVALS; it rises with every right answer and falls to 0 after a wrong one. */
  box: number;
  /** The question may come back once this many questions were answered. */
  due: number;
}

/** Everything remembered about one mode. */
export interface Deck {
  /** Number of questions answered so far. */
  answered: number;
  /** The question answered last. */
  last: string | null;
  cards: Readonly<Record<string, Memory>>;
}

export const EMPTY_DECK: Deck = { answered: 0, last: null, cards: {} };

/** How many questions later a card in each box comes back. The first box leaves three others in between. */
export const INTERVALS: readonly number[] = [4, 12, 40, 120, 360];
const LAST_BOX = INTERVALS.length - 1;
/** From this box on a question counts as known. A first right answer lands here directly. */
const KNOWN_BOX = 2;

/** Returns the deck after an answer. */
export function recordAnswer(deck: Deck, cardId: string, correct: boolean): Deck {
  const known = deck.cards[cardId];
  const answered = deck.answered + 1;
  let box = 0;
  if (correct) box = known ? Math.min(known.box + 1, LAST_BOX) : KNOWN_BOX;
  // The interval counts from the question itself, so 4 means "the fourth question after this one".
  const due = answered - 1 + (INTERVALS[box] ?? 0);
  return { answered, last: cardId, cards: { ...deck.cards, [cardId]: { box, due } } };
}

/** Returns how many of these questions the visitor knows by now. */
export function countKnown(cards: readonly Card[], deck: Deck): number {
  return cards.filter(({ id }) => (deck.cards[id]?.box ?? 0) >= KNOWN_BOX).length;
}

/** Returns the never-asked cards to choose from: regions seen least first, then the lowest level. */
function bestUnseen(unseen: readonly Card[], cards: readonly Card[], deck: Deck): Card[] {
  const seen = new Map<RegionId, number>();
  for (const { id, regionId } of cards) if (deck.cards[id]) seen.set(regionId, (seen.get(regionId) ?? 0) + 1);
  const rank = (card: Card) => (seen.get(card.regionId) ?? 0) * 1000 + card.level;
  const best = Math.min(...unseen.map(rank));
  return unseen.filter((card) => rank(card) === best);
}

/**
 * Chooses the next question, in this order:
 * 1. missed questions whose time has come, at most every other turn while there are still new ones;
 * 2. questions never asked, spread evenly over the regions;
 * 3. known questions, the one that has waited longest beyond its time first.
 * The question and the region asked last are avoided whenever there is anything else.
 */
export function pickCard(cards: readonly Card[], deck: Deck, random: Random): Card {
  const lastRegion = cards.find(({ id }) => id === deck.last)?.regionId;
  const others = cards.filter(({ id }) => id !== deck.last);
  const elsewhere = others.filter(({ regionId }) => regionId !== lastRegion);
  const pool = [elsewhere, others, cards].find((list) => list.length > 0) ?? [];

  const dueOf = ({ id }: Card) => deck.cards[id]?.due ?? 0;
  const seen = pool.filter(({ id }) => deck.cards[id]).sort((a, b) => dueOf(a) - dueOf(b));
  const missed = seen.find((card) => (deck.cards[card.id]?.box ?? 0) < KNOWN_BOX && dueOf(card) <= deck.answered);
  const unseen = pool.filter(({ id }) => !deck.cards[id]);

  if (missed && (deck.answered % 2 === 0 || unseen.length === 0)) return missed;
  if (unseen.length > 0) return pickOne(bestUnseen(unseen, cards, deck), random);
  return pickOne(seen.slice(0, 1), random);
}
