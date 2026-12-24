/**
 * Tests for the simplified physiology behind the scenes: the order of events and the direction of change.
 */
import { describe, expect, it } from 'vitest';
import { actionPotential, excitationInhibition, hebbianStdp, ltpLtd, myelin, networkFiring, phaseRange } from '../../../data/lessons/index.ts';
import * as apLayout from './actionPotentialLayout.ts';
import * as ap from './actionPotentialModel.ts';
import { NODE_COUNT, position, RACE_LAUNCH, strengthAt } from './myelinModel.ts';
import * as dopamine from './dopamineModel.ts';
import * as network from './networkModel.ts';
import * as plasticity from './plasticityModel.ts';
import * as stdp from './stdpModel.ts';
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

  it.each(['WIDE', 'COMPACT'] as const)('always shows much more Na+ outside and much more K+ inside (%s)', (name) => {
    const layout = apLayout[name];
    /** Counts the ions of one kind on one side of the membrane. */
    const count = (kind: 'sodium' | 'potassium', side: 'outside' | 'inside', time: number) =>
      layout.ions.filter((ion, index) => {
        const { x, y } = apLayout.ionPosition(ion, index, time, layout.wander);
        return ion.kind === kind && y < apLayout.membraneAt(layout, x) === (side === 'outside');
      }).length;
    const end = phase('recovery').end;
    for (const time of moments({ start: 0, end }, 300)) {
      expect(count('sodium', 'outside', time)).toBeGreaterThanOrEqual(2 * count('potassium', 'outside', time));
      expect(count('potassium', 'inside', time)).toBeGreaterThanOrEqual(2 * count('sodium', 'inside', time));
      expect(count('sodium', 'outside', time)).toBeGreaterThanOrEqual(2 * count('sodium', 'inside', time));
      expect(count('potassium', 'inside', time)).toBeGreaterThanOrEqual(2 * count('potassium', 'outside', time));
    }
    // Still, both kinds do cross.
    expect(count('sodium', 'inside', end)).toBeGreaterThan(count('sodium', 'inside', 0));
    expect(count('potassium', 'outside', end)).toBeGreaterThan(count('potassium', 'outside', 0));
  });
});

describe('summation model', () => {
  const peak = (id: 'single' | 'summation' | 'spike' | 'inhibition' | 'balance') =>
    Math.max(...moments(phaseRange(excitationInhibition, id)).map(sum.voltage));

  it('stays below the threshold for a single input', () => {
    expect(peak('single')).toBeGreaterThan(-66);
    expect(peak('single')).toBeLessThan(sum.THRESHOLD);
  });

  it('fires when three excitatory inputs add up, a moment after the text about it appears', () => {
    const wait = sum.SPIKE_TIME - phaseRange(excitationInhibition, 'spike').start;
    expect(wait).toBeGreaterThan(1.4);
    expect(wait).toBeLessThan(2);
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

describe('conduction with and without myelin', () => {
  const race = phaseRange(myelin, 'race');
  /** Returns when a signal launched in the race reaches the end of its axon. */
  const arrival = (axon: 'bare' | 'wrapped') => {
    for (let time = RACE_LAUNCH; time < race.end; time += 0.01) if (position(axon, time) === 1) return time - RACE_LAUNCH;
    throw new Error(`${axon} never arrives`);
  };

  it('starts both signals of the race at the same moment, and the myelinated axon wins clearly', () => {
    expect([position('bare', RACE_LAUNCH), position('wrapped', RACE_LAUNCH)]).toEqual([0, 0]);
    expect(arrival('bare')).toBeGreaterThan(2 * arrival('wrapped'));
  });

  it('only ever moves forward during a run', () => {
    for (const axon of ['bare', 'wrapped'] as const) {
      let last = 0;
      for (let time = RACE_LAUNCH; time < race.end; time += 0.05) {
        const now = position(axon, time) ?? last;
        expect(now).toBeGreaterThanOrEqual(last);
        last = now;
      }
    }
  });

  it('weakens under the myelin and is renewed at every node', () => {
    const strengths = Array.from({ length: 11 }, (_, step) => strengthAt(step / 10 / (NODE_COUNT - 1)));
    expect(strengths[0]).toBe(1);
    expect(strengths.slice(0, 10)).toEqual([...strengths.slice(0, 10)].sort((a, b) => b - a));
    expect(strengths[9]).toBeLessThan(0.4);
    expect(strengths[10]).toBe(1);
  });
});

describe('LTP and LTD', () => {
  const strong = phaseRange(ltpLtd, 'strong');
  const weak = phaseRange(ltpLtd, 'weak');
  const highest = (read: (time: number) => number, phase: { start: number; end: number }) =>
    Math.max(...moments(phase, 200).map(read));

  it('keeps Mg²⁺ in the NMDA receptors during a single signal and pushes it out during strong activity', () => {
    expect(highest(plasticity.unplugged, phaseRange(ltpLtd, 'before'))).toBe(0);
    expect(highest(plasticity.unplugged, strong)).toBe(1);
    const duringWeak = highest(plasticity.unplugged, weak);
    expect(duringWeak).toBeGreaterThan(0.1);
    expect(duringWeak).toBeLessThan(0.7);
  });

  it('lets Ca²⁺ in only while Mg²⁺ is away, and much more of it during strong activity', () => {
    const during = ({ start, end }: { start: number; end: number }) =>
      plasticity.CALCIUM_ENTRIES.filter((time) => time >= start && time < end).length;
    expect(during(strong) + during(weak)).toBe(plasticity.CALCIUM_ENTRIES.length);
    expect(during(weak)).toBeGreaterThan(0);
    expect(during(strong)).toBeGreaterThan(3 * during(weak));
    for (const time of plasticity.CALCIUM_ENTRIES) expect(plasticity.unplugged(time), String(time)).toBeGreaterThan(0.05);
  });

  it('answers the same signal more strongly after LTP and more weakly after LTD', () => {
    expect(plasticity.responseSize('before')).toBe(1);
    expect(plasticity.responseSize('potentiated')).toBeGreaterThan(1.2);
    expect(plasticity.responseSize('depressed')).toBeLessThan(0.8);
    expect(plasticity.responseSize('depressed')).toBeGreaterThan(0);
  });
});

describe('spike-timing-dependent plasticity', () => {
  it('strengthens when A leads and weakens when B leads, most of all within a few tens of milliseconds', () => {
    for (const gap of [3, 10, 20]) {
      expect(stdp.change(gap)).toBeGreaterThan(0.2);
      expect(stdp.change(-gap)).toBeLessThan(-0.2);
    }
    expect(stdp.change(0)).toBeCloseTo(0);
    expect(stdp.change(stdp.LONGEST)).toBeLessThan(0.05);
    // Weakening reaches further than strengthening.
    expect(Math.abs(stdp.change(-50))).toBeGreaterThan(stdp.change(50));
  });

  it('makes the synapse stronger while A fires first and weaker while B does', () => {
    const before = phaseRange(hebbianStdp, 'before');
    const after = phaseRange(hebbianStdp, 'after');
    expect(stdp.strength(before.start)).toBe(1);
    expect(stdp.strength(before.end)).toBeGreaterThan(1.3);
    expect(stdp.strength(after.end)).toBeLessThan(0.9);
    expect(stdp.strength(after.end)).toBeGreaterThan(0.3);
  });

  it('fires both neurons in the order that the interval says', () => {
    for (const { sender, receiver } of stdp.PAIRS) {
      expect(Math.sign(receiver - sender)).toBe(Math.sign(stdp.interval(sender)));
    }
  });

  it('leaves time to see the order: messengers cross before B can answer, and B clearly leads when it fires first', () => {
    for (const { sender, receiver } of stdp.PAIRS) {
      if (receiver > sender) expect(receiver).toBeGreaterThanOrEqual(sender + stdp.TRAVEL + stdp.CROSSING);
      else expect(sender - receiver).toBeGreaterThan(0.5);
    }
    // One pair is over before the next one begins.
    const firsts = stdp.PAIRS.map(({ sender, receiver }) => Math.min(sender, receiver));
    const lasts = stdp.PAIRS.map(({ sender, receiver }) => Math.max(sender + stdp.TRAVEL, receiver));
    firsts.slice(1).forEach((first, index) => expect(first).toBeGreaterThan(lasts[index]! + 0.3));
  });
});

describe('dopamine and reward prediction error', () => {
  const { rate, JUICE, LIGHT, BASELINE } = dopamine;
  /** Returns the firing rate shortly after an event, where the response is largest. */
  const after = (event: number, trial: dopamine.Trial) => rate(trial, event + dopamine.DELAY);
  const surprise = { learned: 0, light: false, juice: true };
  const predicted = { learned: 1, light: true, juice: true };
  const omitted = { learned: 1, light: true, juice: false };

  it('rises for unexpected juice', () => {
    expect(after(JUICE, surprise)).toBeGreaterThan(3 * BASELINE);
  });

  it('moves to the light once the light predicts the juice', () => {
    expect(after(LIGHT, { ...predicted, learned: 0 })).toBeCloseTo(BASELINE, 0);
    expect(after(LIGHT, predicted)).toBeGreaterThan(3 * BASELINE);
    expect(after(JUICE, predicted)).toBeCloseTo(BASELINE, 0);
  });

  it('falls below the baseline when the predicted juice does not come', () => {
    expect(after(LIGHT, omitted)).toBeGreaterThan(3 * BASELINE);
    expect(after(JUICE, omitted)).toBeLessThan(0.3 * BASELINE);
  });

  it('draws spikes that match these rates and are the same every time', () => {
    /** Counts the spikes of many trials in the third of a second after the juice was due. */
    const count = (trial: dopamine.Trial) =>
      Array.from({ length: 40 }, (_, seed) => dopamine.spikes(trial, seed)).flat().filter((time) => time > JUICE && time < JUICE + 0.35).length;
    expect(count(surprise)).toBeGreaterThan(2 * count(predicted));
    expect(count(omitted)).toBeLessThan(0.6 * count(predicted));
    expect(dopamine.spikes(surprise, 3)).toEqual(dopamine.spikes(surprise, 3));
  });
});

describe('network firing together', () => {
  const phase = (id: Parameters<typeof phaseRange<(typeof networkFiring.phases)[number]['id']>>[1]) => phaseRange(networkFiring, id);
  const during = ({ start, end }: { start: number; end: number }) =>
    network.SPIKES.filter(({ time }) => time >= start && time < end);

  it('has a minority of inhibitory neurons, and a wave from the spark reaches every excitatory one', () => {
    expect(network.INHIBITORY.length / network.CELL_COUNT).toBe(0.2);
    expect(network.stepsFromSpark().size).toBe(network.CELL_COUNT - network.INHIBITORY.length);
  });

  it('spreads along connections: whoever fires in the wave was reached by a neighbour first', () => {
    const wave = during(phase('spread'));
    expect(wave[0]!.cell).toBe(network.SPARK);
    expect(wave.length).toBe(network.CELL_COUNT - network.INHIBITORY.length);
    for (const { cell, time } of wave.slice(1)) {
      const causes = wave.filter((other) => network.LINKS.some(({ from, to }) => from === other.cell && to === cell));
      expect(causes.some((other) => other.time + network.TRAVEL <= time), `neuron ${cell}`).toBe(true);
    }
  });

  it('falls quiet after the inhibitory neurons fire', () => {
    const { start } = phase('brake');
    expect(during({ start, end: start + 2 }).every(({ cell }) => network.isInhibitory(cell))).toBe(true);
    expect(during({ start: start + 2.5, end: start + 4.5 })).toEqual([]);
  });

  it('is in step during the rhythm, with inhibition after excitation, and out of step at the end', () => {
    const highest = (range: { start: number; end: number }) => Math.max(...moments(range, 300).map(network.activity));
    const rhythm = phase('rhythm');
    const fading = phase('fading');
    expect(highest({ start: rhythm.start + 4, end: rhythm.end })).toBeGreaterThan(0.6);
    expect(highest({ start: fading.end - 4, end: fading.end })).toBeLessThan(0.3);
    const beat = network.BEATS[6]!;
    const near = during({ start: beat.time - 0.3, end: beat.time + 0.6 });
    const mean = (spikes: readonly network.Spike[]) => spikes.reduce((sum, { time }) => sum + time, 0) / spikes.length;
    const [inhibitory, excitatory] = [true, false].map((kind) => near.filter(({ cell }) => network.isInhibitory(cell) === kind));
    expect(mean(inhibitory!)).toBeGreaterThan(mean(excitatory!) + 0.2);
  });
});
