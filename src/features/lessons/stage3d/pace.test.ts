/**
 * Tests for how a stage gives up pixels on a device that draws too slowly.
 */
import { describe, expect, it } from 'vitest';
import { StagePace } from './pace.ts';

/** Shows a number of pictures of the same length, in milliseconds, and returns the moment of the last one. */
function show(pace: StagePace, length: number, count: number, from = 0): number {
  let now = from;
  for (let index = 0; index < count; index += 1) pace.next((now += length), true);
  return now;
}

const strong = () => new StagePace({ quality: 'light', adapts: true });

describe('StagePace', () => {
  it('starts with every pixel, also where a weak device is only a guess', () => {
    expect(strong().limit(2)).toBe(2);
    expect(strong().limit(1.75)).toBe(1.75);
  });

  it.each([25, 30, 40, 100, 600, 1500])('gives up pixels step by step when every picture takes %d ms', (length) => {
    const pace = strong();
    const seen = [pace.limit(2)];
    let now = 0;
    for (let index = 0; index < 60; index += 1) {
      now = show(pace, length, 1, now);
      if (pace.limit(2) !== seen.at(-1)) seen.push(pace.limit(2));
    }
    expect(seen).toEqual([2, 1.5, 1]);
  });

  it('keeps every pixel at a good pace, and never takes one back', () => {
    const pace = strong();
    let now = show(pace, 1000 / 60, 300);
    expect(pace.limit(2)).toBe(2);
    now = show(pace, 40, 60, now);
    expect(pace.limit(2)).toBe(1);
    show(pace, 1000 / 60, 600, now);
    expect(pace.limit(2)).toBe(1);
  });

  it('forgives single slow pictures, among them the first ones', () => {
    const pace = strong();
    let now = show(pace, 800, 4);
    for (let round = 0; round < 30; round += 1) now = show(pace, 1000 / 60, 7, show(pace, 900, 1, now));
    expect(pace.limit(2)).toBe(2);
  });

  it('does not count time in which the scene stood still', () => {
    const pace = strong();
    let now = 0;
    for (let round = 0; round < 40; round += 1) {
      now = show(pace, 1000 / 60, 6, now);
      for (let picture = 0; picture < 10; picture += 1) pace.next((now += 300), false);
    }
    expect(pace.limit(2)).toBe(2);
  });

  it('keeps to a quality that was set by hand', () => {
    const full = new StagePace({ quality: 'full', adapts: false });
    show(full, 200, 100);
    expect(full.limit(2)).toBe(2);
    expect(new StagePace({ quality: 'light', adapts: false }).limit(2)).toBe(1);
  });

  it('never asks for more pixels than the screen has', () => {
    expect(strong().limit(1)).toBe(1);
  });
});
