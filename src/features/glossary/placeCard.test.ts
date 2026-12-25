/**
 * Tests for the place of a word's explanation on the screen.
 */
import { describe, expect, it } from 'vitest';
import { GAP, MARGIN, placeCard } from './placeCard.ts';

const view = { width: 390, top: 56, bottom: 780 };
const card = { width: 320, height: 160 };

/** A word of 80 by 24 pixels. */
const word = (left: number, top: number) => ({ left, top, bottom: top + 24, width: 80 });

describe('placeCard', () => {
  it('stands centred below the word', () => {
    expect(placeCard({ word: word(155, 300), card, view })).toMatchObject({ left: 35, top: 324 + GAP });
  });

  it.each([[4, MARGIN], [306, 390 - MARGIN - 320]])('stays inside the edges for a word at %i', (left, expected) => {
    expect(placeCard({ word: word(left, 300), card, view }).left).toBe(expected);
  });

  it('moves above the word at the end of the screen, clear of the bar', () => {
    expect(placeCard({ word: word(155, 700), card, view }).top).toBe(700 - GAP - 160);
  });

  it('takes the larger side and limits the height where the card fits on neither', () => {
    const low = { width: 740, top: 48, bottom: 360 };
    expect(placeCard({ word: word(300, 220), card: { width: 320, height: 200 }, view: low })).toEqual({
      left: 180, top: 48 + MARGIN, maxHeight: 220 - GAP - 48 - MARGIN,
    });
  });
});
