/**
 * Tests for shuffling and drawing at random.
 */
import { describe, expect, it } from 'vitest';
import { browserRandom, pickOne, shuffle } from './random.ts';
import { seeded } from './testing.ts';

describe('shuffle', () => {
  it('keeps every item, leaves the input alone and depends only on the random source', () => {
    const items = ['a', 'b', 'c', 'd'];
    const shuffled = shuffle(items, seeded(1));
    expect([...shuffled].sort()).toEqual(items);
    expect(items).toEqual(['a', 'b', 'c', 'd']);
    expect(shuffle(items, seeded(1))).toEqual(shuffled);
  });

  it('puts the first item in every place about equally often', () => {
    const random = seeded(7);
    const places = [0, 0, 0, 0];
    for (let run = 0; run < 4000; run += 1) {
      const place = shuffle(['a', 'b', 'c', 'd'], random).indexOf('a');
      places[place] = (places[place] ?? 0) + 1;
    }
    for (const count of places) expect(Math.abs(count - 1000)).toBeLessThan(120);
  });
});

describe('pickOne', () => {
  it('returns an item, also at the ends of the random range', () => {
    expect(pickOne(['a', 'b'], () => 0)).toBe('a');
    expect(pickOne(['a', 'b'], () => 0.999999)).toBe('b');
  });

  it('refuses an empty list', () => {
    expect(() => pickOne([], () => 0)).toThrow();
  });
});

describe('browserRandom', () => {
  it('returns numbers from 0 up to, but not including, 1', () => {
    for (let run = 0; run < 100; run += 1) {
      const value = browserRandom();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});
