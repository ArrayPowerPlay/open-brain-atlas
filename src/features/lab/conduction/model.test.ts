/**
 * Tests for the signal in an axon that has lost some of its myelin.
 */
import { describe, expect, it } from 'vitest';
import { advance, ALL_PIECES, createFront, launch, missing, PIECES, predict, type Axon } from './model.ts';

const MASKS = Array.from({ length: 2 ** PIECES }, (_, mask) => mask);
const THICKNESS = Array.from({ length: 11 }, (_, step) => 60 + step * 10);

/** Sends one signal through an axon and returns how it ended, and after how many seconds. */
function send(axon: Axon, step = 1 / 60) {
  const front = createFront();
  launch(front);
  let seconds = 0;
  while (front.state === 'running' && seconds < 60) {
    advance(front, axon, step);
    seconds += step;
  }
  return { state: front.state, seconds, at: front.at };
}

describe('the signal in an axon', () => {
  it('is never faster after a piece of myelin is gone, and never slower in a thicker axon', () => {
    for (const pieces of MASKS) {
      for (let piece = 0; piece < PIECES; piece += 1) {
        const [more, less] = [predict({ pieces: pieces | (1 << piece), thickness: 100 }), predict({ pieces: pieces & ~(1 << piece), thickness: 100 })];
        // Where the longer way fails, the shorter one may still get through, but never the other way round.
        if (less.arrives) {
          expect(more.arrives).toBe(true);
          expect(less.seconds).toBeGreaterThanOrEqual(more.seconds);
        }
      }
      const times = THICKNESS.map((thickness) => predict({ pieces, thickness }).seconds);
      if (predict({ pieces, thickness: 100 }).arrives) times.slice(1).forEach((time, index) => expect(time).toBeLessThan(times[index]!));
    }
  });

  it('survives gaps with myelin between them, and fades out where too many neighbours are bare', () => {
    expect(predict({ pieces: ALL_PIECES, thickness: 100 }).arrives).toBe(true);
    expect(predict({ pieces: 0b01010, thickness: 100 }).arrives).toBe(true);
    const lost = predict({ pieces: 0b10001, thickness: 100 });
    expect(lost.arrives).toBe(false);
    expect(lost.at).toBeGreaterThan(1);
    expect(lost.at).toBeLessThan(4);
    expect(predict({ pieces: 0, thickness: 160 }).arrives).toBe(false);
  });

  it('counts the pieces that are gone', () => {
    expect(missing(ALL_PIECES)).toBe(0);
    expect(missing(0b01010)).toBe(3);
  });

  it.each(MASKS)('runs as predicted with the myelin %#', (pieces) => {
    const expected = predict({ pieces, thickness: 100 });
    const { state, seconds, at } = send({ pieces, thickness: 100 });
    expect(state).toBe(expected.arrives ? 'arrived' : 'lost');
    expect(Math.abs(seconds - expected.seconds)).toBeLessThan(0.05);
    expect(at).toBeCloseTo(expected.at, 1);
  });

  it('only moves forwards and never leaps, whatever is changed on the way', () => {
    const front = createFront();
    launch(front);
    let [before, strength] = [front.at, front.vigour];
    for (let index = 0; index < 900 && front.state === 'running'; index += 1) {
      advance(front, { pieces: index % 14 < 7 ? ALL_PIECES : 0b10101, thickness: index % 20 < 10 ? 60 : 160 }, 1 / 60);
      expect(front.at).toBeGreaterThanOrEqual(before);
      expect(front.at - before).toBeLessThan(0.21);
      expect(Math.abs(front.vigour - strength)).toBeLessThan(0.21);
      [before, strength] = [front.at, front.vigour];
    }
  });
});
