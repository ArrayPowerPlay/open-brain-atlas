/**
 * Tests for smooth movement: the same on every device, without jumps in place or speed.
 */
import { describe, expect, it } from 'vitest';
import { coast, Spring, StepClock } from './motion.ts';

/** Moves a spring for some seconds at a frame rate and returns its value after every frame. */
function run(spring: Spring, goal: number, seconds: number, framesPerSecond: number): number[] {
  return Array.from({ length: Math.round(seconds * framesPerSecond) }, () => {
    spring.step(goal, 1 / framesPerSecond, 12);
    return spring.value;
  });
}

/** Returns the differences between neighbours. */
const changes = (values: number[]) => values.slice(1).map((value, index) => value - (values[index] ?? 0));

describe('Spring', () => {
  it('is at the same place at the same time at any frame rate', () => {
    const at60 = run(new Spring(), 1, 0.25, 60).at(-1) ?? 0;
    for (const rate of [4, 24, 144]) expect(run(new Spring(), 1, 0.25, rate).at(-1)).toBeCloseTo(at60, 6);
  });

  it('starts and ends gently, and never passes its goal', () => {
    const values = [0, ...run(new Spring(), 1, 1, 60)];
    const speeds = changes(values);
    const fastest = Math.max(...speeds);
    expect(speeds[0]).toBeLessThan(fastest * 0.35);
    expect(speeds.at(-1)).toBeLessThan(fastest * 0.05);
    expect(Math.min(...speeds)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...values)).toBeLessThanOrEqual(1);
    expect(values.at(-1)).toBe(1);
  });

  it('bends instead of jumping when the goal changes half way', () => {
    const spring = new Spring();
    const values = [...run(spring, 1, 0.12, 240), ...run(spring, 0, 0.6, 240)];
    const speeds = changes(values);
    // Without care the speed would flip from about +5 to -7 per second within one frame.
    const largestKick = Math.max(...changes(speeds).map(Math.abs)) * 240;
    expect(largestKick).toBeLessThan(0.75);
  });

  it('comes to rest', () => {
    const spring = new Spring();
    run(spring, 1, 2, 60);
    expect(spring.step(1, 1 / 60, 12)).toBe(false);
  });
});

describe('StepClock', () => {
  it('passes on the real time of an even device, fast or slow', () => {
    for (const delta of [1 / 144, 1 / 60, 1 / 10]) {
      const clock = new StepClock();
      for (let frame = 0; frame < 30; frame += 1) clock.next(delta, false);
      expect(clock.next(delta, false)).toBeCloseTo(delta, 5);
    }
  });

  it('does not leap after one late frame or a pause', () => {
    const clock = new StepClock();
    for (let frame = 0; frame < 30; frame += 1) clock.next(1 / 60, false);
    expect(clock.next(0.2, false)).toBeLessThanOrEqual(1 / 29);
    expect(clock.next(500, true)).toBeCloseTo(1 / 60);
  });

  it('soon follows a device that has become slow, up to a limit', () => {
    const clock = new StepClock();
    const steps = Array.from({ length: 12 }, () => clock.next(0.2, false));
    expect(steps.at(-1)).toBeCloseTo(0.2, 2);
    for (let frame = 0; frame < 30; frame += 1) clock.next(3, false);
    expect(clock.next(3, false)).toBe(0.25);
  });
});

describe('coast', () => {
  it('begins at full speed and comes to a stop', () => {
    expect(coast(0)).toBe(0);
    expect(coast(0.001) / 0.001).toBeCloseTo(1, 1);
    expect(coast(3) - coast(2.9)).toBeLessThan(1e-5);
  });
});
