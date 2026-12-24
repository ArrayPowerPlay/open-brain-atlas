/**
 * Tests for the timing helpers used by the scenes.
 */
import { describe, expect, it } from 'vitest';
import { drift, ease, keyframes, pulse, ramp, rampArea, scatter } from './motion.ts';

describe('motion', () => {
  it('ramps smoothly from 0 to 1 and stays there', () => {
    expect([ramp(0, 1, 2), ramp(1.5, 1, 2), ramp(9, 1, 2)]).toEqual([0, 0.5, 1]);
    expect(ease(0.25)).toBeLessThan(0.25);
    expect(ease(0.75)).toBeGreaterThan(0.75);
  });

  it('adds up the area under a ramp', () => {
    let sum = 0;
    for (let time = 0; time < 5; time += 0.001) sum += ramp(time + 0.0005, 1, 3) * 0.001;
    expect(rampArea(5, 1, 3)).toBeCloseTo(sum, 4);
    expect([rampArea(0, 1, 3), rampArea(1, 1, 3), rampArea(3, 1, 3)]).toEqual([0, 0, 1]);
  });

  it('pulses: fades in, holds, fades out', () => {
    expect(pulse(0, 1, 3, 0.5)).toBe(0);
    expect(pulse(2, 1, 3, 0.5)).toBe(1);
    expect(pulse(3, 1, 3, 0.5)).toBe(0);
  });

  it('passes exactly through keyframes and never overshoots them', () => {
    const value = keyframes([[0, -70], [1, -70], [2, 30], [3, -78], [4, -70]]);
    expect([-1, 0, 1, 2, 3, 4, 9].map(value)).toEqual([-70, -70, -70, 30, -78, -70, -70]);
    for (let time = 0; time <= 4; time += 0.01) {
      expect(value(time)).toBeGreaterThanOrEqual(-78);
      expect(value(time)).toBeLessThanOrEqual(30);
    }
  });

  it('gives the same scatter and drift for the same input', () => {
    expect(scatter(3)).toBe(scatter(3));
    expect(scatter(3)).not.toBe(scatter(4));
    for (let seed = 0; seed < 50; seed += 1) {
      expect(scatter(seed)).toBeGreaterThanOrEqual(0);
      expect(scatter(seed)).toBeLessThan(1);
    }
    expect(drift(2, 1.5, 4)).toEqual(drift(2, 1.5, 4));
    expect(Math.abs(drift(2, 1.5, 4).x)).toBeLessThanOrEqual(4);
  });
});
