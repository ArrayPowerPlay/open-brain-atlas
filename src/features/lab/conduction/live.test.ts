/**
 * Tests for the running experiment "Take away myelin": what it reports, and that nothing in the picture leaps.
 */
import { describe, expect, it } from 'vitest';
import { createConduction, type FibreId } from './live.ts';
import { ALL_PIECES } from './model.ts';

const FRAME = 1 / 60;

/** Lets the experiment run for some seconds, calling `each` after every picture. */
function run(simulation: ReturnType<typeof createConduction>, from: number, seconds: number, each: (time: number) => void = () => undefined) {
  const last = from + seconds;
  for (let time = from + FRAME; time <= last; time += FRAME) {
    simulation.advance(time);
    each(time);
  }
  return last;
}

describe('the experiment with two axons', () => {
  it('tells how each race ended, and ticks off the challenges', () => {
    const simulation = createConduction({ pieces: ALL_PIECES, thickness: 100 });
    let time = run(simulation, 0, 5);
    expect(simulation.getReport()).toMatchObject({ outcome: 'same', done: [] });
    const expected = [
      [{ pieces: ALL_PIECES, thickness: 150 }, 'thicker', []],
      [{ pieces: ALL_PIECES, thickness: 70 }, 'thinner', []],
      [{ pieces: 0b11011, thickness: 100 }, 'slower', []],
      [{ pieces: 0b10001, thickness: 100 }, 'lost', ['lose']],
      [{ pieces: 0b01010, thickness: 100 }, 'slower', ['lose', 'three-gone']],
    ] as const;
    for (const [settings, outcome, done] of expected) {
      simulation.set(settings);
      time = run(simulation, time, 16);
      expect(simulation.getReport()).toMatchObject({ outcome, done });
    }
  });

  it('does not judge a race in which the axon was changed', () => {
    const simulation = createConduction({ pieces: ALL_PIECES, thickness: 100 });
    const time = run(simulation, 0, 2);
    simulation.set({ pieces: 0b00000, thickness: 100 });
    run(simulation, time, 2.2);
    expect(simulation.getReport().outcome).toBe('waiting');
  });

  it('takes back its explanation as soon as the axon changes, also while a race is on', () => {
    for (const wait of [0.2, 3]) {
      const simulation = createConduction({ pieces: ALL_PIECES, thickness: 100 });
      let time = 0;
      while (simulation.getReport().outcome !== 'same') time = run(simulation, time, FRAME * 1.5);
      time = run(simulation, time, wait);
      expect(simulation.getReport().outcome).toBe('same');
      simulation.set({ pieces: 0b11011, thickness: 100 });
      expect(simulation.getReport().outcome).toBe('changed');
      run(simulation, time, 16);
      expect(simulation.getReport().outcome).toBe('slower');
    }
  });

  it('keeps signals, myelin and thickness in even motion while the settings jump', () => {
    const simulation = createConduction({ pieces: ALL_PIECES, thickness: 100 });
    const seen = () => [simulation.girth(), ...simulation.presence(), ...(['reference', 'yours'] as FibreId[]).map((id) => simulation.signal(id).strength)];
    let before = seen();
    let places = [simulation.signal('reference').at, simulation.signal('yours').at];
    let picture = 0;
    run(simulation, 0, 60, () => {
      picture += 1;
      if (picture % 70 === 0) simulation.set({ pieces: (picture * 13) % 32, thickness: 60 + ((picture / 70) % 11) * 10 });
      const now = seen();
      now.forEach((value, index) => expect(Math.abs(value - before[index]!)).toBeLessThan(0.3));
      const signals = [simulation.signal('reference'), simulation.signal('yours')];
      signals.forEach(({ at, strength }, index) => {
        // A signal may only change its place at once while it cannot be seen.
        if (strength > 0.02 && before[before.length - 2 + index]! > 0.02) expect(Math.abs(at - places[index]!)).toBeLessThan(0.5);
      });
      before = now;
      places = signals.map(({ at }) => at);
    });
  });
});
