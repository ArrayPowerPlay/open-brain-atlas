/**
 * Tests for the simplified physiology behind the scenes: the order of events and the direction of change.
 */
import { describe, expect, it } from 'vitest';
import { actionPotential, excitationInhibition, phaseRange } from '../../../data/neuron/index.ts';
import * as ap from './actionPotentialModel.ts';
import * as sum from './summationModel.ts';

/** Returns moments of a phase, evenly spread and including both ends. */
function moments({ start, end }: { start: number; end: number }, count = 40): number[] {
  return Array.from({ length: count + 1 }, (_, index) => start + ((end - start) * index) / count);
}

describe('action potential model', () => {
  const phase = (id: Parameters<typeof phaseRange<(typeof actionPotential.phases)[number]['id']>>[1]) =>
    phaseRange(actionPotential, id);

  it('rests at -70 mV with both channels shut, and ends the same way', () => {
    for (const time of [...moments(phase('rest')), phase('recovery').end]) {
      expect(ap.voltage(time)).toBeCloseTo(-70);
      expect([ap.sodiumGate(time), ap.sodiumPlug(time), ap.potassiumGate(time)]).toEqual([0, 0, 0]);
    }
  });

  it('opens Na+ channels only once the threshold is reached', () => {
    for (const time of moments(phase('stimulus'))) {
      expect(ap.voltage(time)).toBeLessThanOrEqual(-55);
      expect(ap.sodiumGate(time)).toBe(0);
    }
    expect(ap.voltage(phase('depolarization').start)).toBeCloseTo(-55);
    expect(ap.sodiumGate(phase('depolarization').start + 1)).toBe(1);
  });

  it('rises while Na+ flows in and peaks at +30 mV as those channels are plugged', () => {
    const voltages = moments(phase('depolarization')).map(ap.voltage);
    expect(voltages).toEqual([...voltages].sort((a, b) => a - b));
    expect(Math.max(...moments(phase('peak'), 400).map(ap.voltage))).toBeCloseTo(30, 0);
    expect(ap.sodiumPlug(phase('peak').end)).toBe(1);
    expect(ap.potassiumGate(phase('peak').start)).toBe(0);
  });

  it('falls while K+ flows out, dips below rest and recovers', () => {
    const voltages = moments(phase('repolarization')).map(ap.voltage);
    expect(voltages).toEqual([...voltages].sort((a, b) => b - a));
    expect(ap.potassiumGate(phase('repolarization').start + 1)).toBe(1);
    const dip = Math.min(...moments(phase('hyperpolarization')).map(ap.voltage));
    expect(dip).toBeLessThan(-74);
    expect(ap.potassiumGate(phase('recovery').start)).toBe(0);
  });

  it('lets ions cross only while their channel is open', () => {
    for (const time of ap.SODIUM_CROSSINGS) {
      expect(ap.sodiumGate(time + ap.CROSSING_SECONDS / 2)).toBeGreaterThan(0.9);
      expect(ap.sodiumPlug(time + ap.CROSSING_SECONDS / 2)).toBeLessThan(0.1);
    }
    for (const time of ap.POTASSIUM_CROSSINGS) {
      expect(ap.potassiumGate(time + ap.CROSSING_SECONDS / 2)).toBeGreaterThan(0.7);
    }
  });
});

describe('summation model', () => {
  const peak = (id: 'single' | 'summation' | 'spike' | 'inhibition' | 'balance') =>
    Math.max(...moments(phaseRange(excitationInhibition, id)).map(sum.voltage));

  it('stays below the threshold for a single input', () => {
    expect(peak('single')).toBeGreaterThan(-66);
    expect(peak('single')).toBeLessThan(sum.THRESHOLD);
  });

  it('fires when three excitatory inputs add up, right when the text says so', () => {
    expect(Math.abs(sum.SPIKE_TIME - phaseRange(excitationInhibition, 'spike').start)).toBeLessThan(0.3);
    expect(sum.voltage(sum.SPIKE_TIME)).toBeCloseTo(sum.THRESHOLD, 0);
    expect(peak('spike')).toBeGreaterThan(20);
  });

  it('drops below rest for the inhibitory input alone', () => {
    const lowest = Math.min(...moments(phaseRange(excitationInhibition, 'inhibition')).map(sum.voltage));
    expect(lowest).toBeLessThan(-75);
    expect(peak('inhibition')).toBeLessThan(-69);
  });

  it('stays below the threshold when the inhibitory input joins the same three inputs', () => {
    expect(peak('balance')).toBeGreaterThan(-62);
    expect(peak('balance')).toBeLessThan(sum.THRESHOLD - 1);
  });

  it('has no jumps, so the trace is one continuous line', () => {
    for (let time = 0.02; time < 30; time += 0.02) {
      expect(Math.abs(sum.voltage(time) - sum.voltage(time - 0.02))).toBeLessThan(12);
    }
  });
});
