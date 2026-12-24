/**
 * Tests for the running experiment "Teach two neurons": what it reports, and that nothing in the picture leaps.
 */
import { describe, expect, it } from 'vitest';
import { createPairing } from './live.ts';
import { train } from './model.ts';
import { createPairingPlay } from './play.ts';

const FRAME = 1 / 60;

/** Lets the experiment run for some seconds, calling `each` after every picture. */
function run(simulation: ReturnType<typeof createPairing>, from: number, seconds: number, each: (time: number) => void = () => undefined) {
  const last = from + seconds;
  for (let time = from + FRAME; time <= last; time += FRAME) {
    simulation.advance(time);
    each(time);
  }
  return last;
}

describe('the experiment with two neurons', () => {
  it('leaves the link alone until it is trained', () => {
    const simulation = createPairing({ first: 1, gap: 10, repeats: 30 });
    const time = run(simulation, 0, 20);
    expect(simulation.strength(time)).toBe(1);
    expect(simulation.getReport().outcome).toBe('ready');
  });

  it('trains as the model says, notes every try, and ticks off the challenges', () => {
    const simulation = createPairing({ first: 1, gap: 10, repeats: 60 });
    let time = run(simulation, 0, 3);
    simulation.train();
    time = run(simulation, time, 1);
    expect(simulation.getReport()).toMatchObject({ outcome: 'training', numbers: { gap: 10 } });
    expect(simulation.isTraining()).toBe(true);
    time = run(simulation, time, 18);
    expect(simulation.isTraining()).toBe(false);
    expect(simulation.strength(time)).toBeCloseTo(train(1, 10, 60), 5);
    expect(simulation.getReport()).toMatchObject({ outcome: 'stronger', done: ['strengthen'] });
    expect(simulation.tries()).toHaveLength(1);

    simulation.set({ first: 0, gap: 10, repeats: 60 });
    for (let round = 0; round < 3; round += 1) {
      simulation.train();
      time = run(simulation, time, 19);
    }
    expect(simulation.strength(time)).toBeLessThan(1);
    expect(simulation.getReport()).toMatchObject({ outcome: 'weaker', done: ['strengthen', 'undo'] });
    expect(simulation.tries()).toHaveLength(4);
  });

  it('counts a new timing from the next pair on, as a try of its own', () => {
    const simulation = createPairing({ first: 1, gap: 10, repeats: 60 });
    let time = run(simulation, 0, 3);
    simulation.train();
    time = run(simulation, time, 6);
    simulation.set({ first: 0, gap: 20, repeats: 60 });
    run(simulation, time, 14);
    expect(simulation.tries().map(({ gap }) => gap)).toEqual([10, -20]);
    expect(simulation.tries()[0]!.change).toBeGreaterThan(0);
    expect(simulation.tries()[1]!.change).toBeLessThan(0);
  });

  it('goes back to the start softly, and does not count that as training', () => {
    const simulation = createPairing({ first: 1, gap: 8, repeats: 60 });
    simulation.train();
    let time = run(simulation, 0, 19);
    simulation.reset();
    time = run(simulation, time, 4);
    expect(simulation.strength(time)).toBeCloseTo(1, 5);
    expect(simulation.tries()).toEqual([]);
    simulation.set({ first: 0, gap: 8, repeats: 60 });
    simulation.train();
    run(simulation, time, 19);
    expect(simulation.getReport().done).toEqual(['strengthen']);
  });

  it('keeps the synapse and all lights in even motion, whatever is pressed', () => {
    const simulation = createPairing({ first: 1, gap: 10, repeats: 60 });
    const play = createPairingPlay(simulation);
    const light = { at: { set: () => undefined } as never, reach: 1, strength: 0 };
    const seen = (time: number) => [play.sizeAt(time), play.firingAt('sender', time), play.firingAt('receiver', time), play.spineLight(time, light).strength, play.receptorOpening(time)];
    let before = seen(0);
    let picture = 0;
    run(simulation, 0, 60, (time) => {
      picture += 1;
      if (picture % 250 === 0) simulation.set({ first: (picture / 250) % 2, gap: 1 + (picture % 60), repeats: 60 });
      if (picture % 310 === 0) simulation.train();
      if (picture % 1700 === 0) simulation.reset();
      const now = seen(time);
      now.forEach((value, index) => expect(Math.abs(value - before[index]!), `${index} at ${time}`).toBeLessThan(index === 0 ? 0.03 : 0.2));
      before = now;
    });
  });
});
