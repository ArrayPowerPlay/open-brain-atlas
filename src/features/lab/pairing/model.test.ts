/**
 * Tests for the synapse that learns from the order of two impulses.
 */
import { describe, expect, it } from 'vitest';
import { LEAST, learn, MOST, PAIRS_PER_ROUND, train } from './model.ts';

const GAPS = Array.from({ length: 60 }, (_, index) => index + 1);

describe('the synapse between two neurons', () => {
  it('grows stronger when A leads and weaker when B leads', () => {
    for (const gap of GAPS) {
      expect(learn(1, gap)).toBeGreaterThan(1);
      expect(learn(1, -gap)).toBeLessThan(1);
    }
  });

  it('changes less the longer the wait, beyond a few milliseconds', () => {
    for (const gap of GAPS.filter((value) => value >= 6 && value < 60)) {
      expect(learn(1, gap + 1)).toBeLessThan(learn(1, gap));
      expect(learn(1, -gap - 1)).toBeGreaterThan(learn(1, -gap));
    }
  });

  it('changes more with more repeats', () => {
    for (const gap of [10, -10]) {
      const sizes = [1, 2, 3, 4, 5, 6].map((rounds) => Math.abs(train(1, gap, rounds * PAIRS_PER_ROUND) - 1));
      sizes.slice(1).forEach((size, index) => expect(size).toBeGreaterThan(sizes[index]!));
    }
  });

  it('stays within its limits, however long the training lasts', () => {
    expect(train(1, 5, 10_000)).toBeLessThanOrEqual(MOST);
    expect(train(1, -5, 10_000)).toBeGreaterThanOrEqual(LEAST);
    expect(train(MOST, 5, 60)).toBeLessThanOrEqual(MOST);
  });

  it('reaches the change that the challenge asks for only with a good choice', () => {
    expect(train(1, 8, 60)).toBeGreaterThan(1.4);
    expect(train(1, 30, 60)).toBeLessThan(1.4);
    expect(train(1, 8, 20)).toBeLessThan(1.4);
    expect(train(train(1, 8, 60), -10, 300)).toBeLessThan(1);
  });
});
