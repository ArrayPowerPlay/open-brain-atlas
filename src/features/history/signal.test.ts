/**
 * Tests for the motion of the signal: place and speed never jump, whatever the frame rate, and it follows the fibre.
 */
import { describe, expect, it } from 'vitest';
import { fibreOffset, followStep, isSettled, litShare, nearness, passed, readingLine, stretch, type Motion } from './signal.ts';

/** Lets the signal follow a target for some seconds at a frame rate, and returns every step. */
function follow(targetAt: (time: number) => number, seconds: number, fps: number, start: Motion = { place: 0, speed: 0 }) {
  const steps = [start];
  for (let frame = 1; frame <= seconds * fps; frame += 1) steps.push(followStep(steps.at(-1)!, targetAt(frame / fps), 1 / fps));
  return steps;
}

describe('followStep', () => {
  it('arrives without passing the target, and then rests', () => {
    const steps = follow(() => 600, 3, 60);
    expect(Math.max(...steps.map(({ place }) => place))).toBeLessThanOrEqual(600.001);
    expect(isSettled(steps.at(-1)!, 600)).toBe(true);
    expect(isSettled(steps[1]!, 600)).toBe(false);
  });

  it('starts gently and never changes speed suddenly, even when the target jumps', () => {
    const steps = follow((time) => (time < 0.5 ? 400 : 5000), 3, 120);
    const changes = steps.slice(1).map(({ speed }, index) => Math.abs(speed - steps[index]!.speed));
    const fastest = Math.max(...steps.map(({ speed }) => speed));
    expect(Math.max(...changes)).toBeLessThan(fastest * 0.2);
    // The place moves by what the speed says: no hidden jumps.
    steps.slice(1).forEach(({ place, speed }, index) => {
      const before = steps[index]!;
      const low = Math.min(speed, before.speed) / 120;
      const high = Math.max(speed, before.speed) / 120;
      expect(place - before.place).toBeGreaterThanOrEqual(low * 0.9 - 1);
      expect(place - before.place).toBeLessThanOrEqual(high * 1.1 + 1);
    });
  });

  it('is in the same place at any frame rate, and survives a long pause', () => {
    const at = (fps: number) => follow(() => 600, 0.5, fps).at(-1)!.place;
    expect(at(30)).toBeCloseTo(at(120), 3);
    expect(followStep({ place: 0, speed: 3000 }, 600, 60)).toEqual({ place: 600, speed: 0 });
  });
});

describe('readingLine', () => {
  const height = 900;
  const furthest = 8000;
  it('moves down the screen only near the end of the page, without a jump', () => {
    expect(readingLine(0, furthest, height)).toBeCloseTo(height * 0.35);
    expect(readingLine(furthest, furthest, height) - furthest).toBeGreaterThan(height * 0.8);
    for (let scroll = 0; scroll < furthest; scroll += 10) {
      const step = readingLine(scroll + 10, furthest, height) - readingLine(scroll, furthest, height);
      expect(step).toBeGreaterThanOrEqual(9.99);
      expect(step).toBeLessThan(22);
    }
  });
  it('works on a page that does not scroll', () => {
    expect(readingLine(0, 0, height)).toBeGreaterThan(height * 0.8);
  });
});

describe('drawing', () => {
  it('leaves and enters every knot on the straight line', () => {
    for (const bend of [-1, 0, 1]) {
      expect(fibreOffset(0, bend)).toBeCloseTo(0);
      expect(fibreOffset(1, bend)).toBeCloseTo(0);
    }
    expect(fibreOffset(0.5, 1)).toBeGreaterThan(5);
    expect(fibreOffset(0.5, -1)).toBe(-fibreOffset(0.5, 1));
  });

  it('lights a piece of fibre from its top to the signal', () => {
    expect([90, 100, 150, 200, 250].map((place) => litShare(place, 100, 200))).toEqual([0, 0, 0.5, 1, 1]);
  });

  it('lights a knot softly as the signal comes and goes', () => {
    expect(nearness(0)).toBe(1);
    expect(nearness(400)).toBeLessThan(0.01);
    expect(passed(-100)).toBe(0);
    expect(passed(100)).toBe(1);
    for (let distance = -200; distance < 200; distance += 1) {
      expect(Math.abs(nearness(distance + 1) - nearness(distance))).toBeLessThan(0.03);
      expect(Math.abs(passed(distance + 1) - passed(distance))).toBeLessThan(0.06);
    }
  });

  it('stretches with speed, up to a limit', () => {
    expect(stretch(0)).toBe(1);
    expect(stretch(-500)).toBe(stretch(500));
    expect(stretch(1e6)).toBeLessThan(3);
  });
});
