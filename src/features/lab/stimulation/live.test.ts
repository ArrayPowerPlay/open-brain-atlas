/**
 * Tests for the running experiment "Stimulate a neuron": what it reports, and that nothing in the picture leaps.
 */
import { describe, expect, it } from 'vitest';
import { createStimulation } from './live.ts';
import { createStimulationPlay } from './play.ts';

const FRAME = 1 / 60;

/** Lets the experiment run for some seconds, calling `each` after every picture. */
function run(simulation: ReturnType<typeof createStimulation>, from: number, seconds: number, each: (time: number) => void = () => undefined) {
  const last = from + seconds;
  for (let time = from + FRAME; time <= last; time += FRAME) {
    simulation.advance(time);
    each(time);
  }
  return last;
}

describe('the experiment with one neuron', () => {
  it('tells what has happened after each change, and ticks off the challenges', () => {
    const simulation = createStimulation({ strength: 30, inputs: 2, inhibition: 0 });
    let time = run(simulation, 0, 6);
    expect(simulation.getReport()).toMatchObject({ outcome: 'below', numbers: { percent: 80 }, done: [] });
    simulation.set({ strength: 100, inputs: 1, inhibition: 0 });
    time = run(simulation, time, 5);
    expect(simulation.getReport()).toMatchObject({ outcome: 'fires', done: ['one-input'] });
    simulation.set({ strength: 100, inputs: 1, inhibition: 60 });
    time = run(simulation, time, 8);
    expect(simulation.getReport()).toMatchObject({ outcome: 'held', done: ['one-input', 'silence'] });
    simulation.set({ strength: 0, inputs: 1, inhibition: 0 });
    time = run(simulation, time, 8);
    expect(simulation.getReport().outcome).toBe('quiet');
    simulation.set({ strength: 0, inputs: 1, inhibition: 50 });
    time = run(simulation, time, 8);
    expect(simulation.getReport().outcome).toBe('lowered');
    simulation.set({ strength: 100, inputs: 3, inhibition: 40 });
    run(simulation, time, 5);
    expect(simulation.getReport().outcome).toBe('slowed');
    expect(simulation.getReport().numbers.rate).toBeLessThan(simulation.getReport().numbers.free!);
  });

  it('takes back its explanation as soon as a setting changes, until the new one can be seen', () => {
    const rapid = { strength: 100, inputs: 3, inhibition: 0 };
    for (const next of [{ strength: 80, inputs: 2, inhibition: 70 }, { strength: 0, inputs: 3, inhibition: 0 }, { strength: 45, inputs: 2, inhibition: 0 }]) {
      const simulation = createStimulation(rapid);
      const time = run(simulation, 0, 6);
      expect(simulation.getReport().outcome).toBe('fires');
      // The page hands over the same settings again when it is drawn again; that is no change.
      simulation.set({ ...rapid });
      expect(simulation.getReport().outcome).toBe('fires');
      simulation.set(next);
      expect(simulation.getReport()).toMatchObject({ outcome: 'changed', numbers: {} });
      run(simulation, time, 8, () => {
        const { outcome, numbers } = simulation.getReport();
        if (outcome === 'fires') expect(numbers.rate).toBe(Math.round(simulation.getRate()));
      });
      expect(simulation.getReport().outcome).not.toBe('changed');
    }
  });

  it('keeps every light and signal in even motion while the settings jump', () => {
    const simulation = createStimulation({ strength: 30, inputs: 2, inhibition: 0 });
    const play = createStimulationPlay(simulation, 9);
    const lights = (time: number) => [
      play.charge(time).warm, play.charge(time).cold, play.spark(time), play.inputLevel('inhibitory', time),
      ...[0, 1, 2, 3].flatMap((input) => [play.endingGlow(input, time), play.sign(input, time), play.waves(time)[input]!.crest]),
    ];
    let before = lights(0);
    let picture = 0;
    run(simulation, 0, 40, (time) => {
      picture += 1;
      if (picture % 90 === 0) simulation.set({ strength: (picture * 7) % 105, inputs: 1 + (picture % 3), inhibition: (picture * 3) % 105 });
      const now = lights(time);
      now.forEach((value, index) => expect(Math.abs(value - before[index]!), `light ${index} at ${time}`).toBeLessThan(0.3));
      before = now;
    });
  });

  it('gives every impulse the same strength, however hard the push', () => {
    const simulation = createStimulation({ strength: 45, inputs: 2, inhibition: 0 });
    const time = run(simulation, 0, 8);
    simulation.set({ strength: 100, inputs: 3, inhibition: 0 });
    run(simulation, time, 8);
    expect(new Set(simulation.impulses.map(({ strength }) => strength)).size).toBe(1);
  });
});
