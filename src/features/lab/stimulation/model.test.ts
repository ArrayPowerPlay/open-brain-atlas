/**
 * Tests for the neuron that adds up its inputs: threshold, order, limits, and a course that does not depend on the frame rate.
 */
import { describe, expect, it } from 'vitest';
import { advance, createNeuron, driveOf, FASTEST, periodOf, rateOf, type Stimulus } from './model.ts';

const PERCENT = Array.from({ length: 21 }, (_, step) => step * 5);
const base: Stimulus = { strength: 60, inputs: 2, inhibition: 0 };

/** Runs a neuron at rest for some seconds and returns when it fired. */
function fire(stimulus: Stimulus, seconds: number, step = 1 / 60): number[] {
  const neuron = createNeuron();
  const fired: number[] = [];
  for (let index = 1; index * step <= seconds; index += 1) advance(neuron, driveOf(stimulus), step, (ago) => fired.push(index * step - ago));
  return fired;
}

describe('the neuron that adds up its inputs', () => {
  it('fires more often, never less, with a stronger push or more inputs, and less often with inhibition', () => {
    for (const [key, values, sign] of [['strength', PERCENT, 1], ['inputs', [1, 2, 3], 1], ['inhibition', PERCENT, -1]] as const) {
      const rates = values.map((value) => rateOf(driveOf({ ...base, strength: 80, [key]: value })));
      rates.slice(1).forEach((rate, index) => expect((rate - rates[index]!) * sign, `${key} ${values[index + 1]}`).toBeGreaterThanOrEqual(0));
      expect(rates.at(-1)).not.toBe(rates[0]);
    }
  });

  it('stays silent below the threshold, however long it waits, and fires just above it', () => {
    expect(rateOf(1)).toBe(0);
    expect(rateOf(1.01)).toBeGreaterThan(0);
    expect(fire({ ...base, strength: 35 }, 60)).toEqual([]);
    expect(fire({ ...base, strength: 40 }, 20).length).toBeGreaterThan(2);
  });

  it('lets one input fire the cell only when it pushes hard, and lets inhibition silence a strong push', () => {
    expect(rateOf(driveOf({ strength: 70, inputs: 1, inhibition: 0 }))).toBe(0);
    expect(rateOf(driveOf({ strength: 90, inputs: 1, inhibition: 0 }))).toBeGreaterThan(0);
    expect(rateOf(driveOf({ strength: 60, inputs: 2, inhibition: 100 }))).toBe(0);
  });

  it('never fires faster than its rest after an impulse allows', () => {
    expect(rateOf(driveOf({ strength: 100, inputs: 3, inhibition: 0 }))).toBeLessThan(FASTEST);
    expect(rateOf(1e6)).toBeLessThanOrEqual(FASTEST);
  });

  it('fires at the rate that the formula gives', () => {
    const drive = driveOf({ strength: 80, inputs: 3, inhibition: 0 });
    const times = fire({ strength: 80, inputs: 3, inhibition: 0 }, 30);
    expect((times.at(-1)! - times.at(-11)!) / 10).toBeCloseTo(periodOf(drive), 1);
  });

  it('gives the same course at 20 and at 120 pictures per second', () => {
    const [slow, fast] = [fire(base, 20, 1 / 20), fire(base, 20, 1 / 120)];
    expect(slow.length).toBe(fast.length);
    slow.forEach((time, index) => expect(Math.abs(time - fast[index]!)).toBeLessThan(0.03));
  });

  it('changes the push smoothly when the settings jump', () => {
    const neuron = createNeuron();
    let before = neuron.drive;
    for (let index = 0; index < 600; index += 1) {
      advance(neuron, index % 200 < 100 ? 4 : -2, 1 / 60, () => undefined);
      expect(Math.abs(neuron.drive - before)).toBeLessThan(0.25);
      before = neuron.drive;
    }
  });
});
