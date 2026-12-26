/**
 * Tests for the running experiment "Wire a network": where signals get to, what is told about it, which challenges it
 * ticks off, and that nothing in the picture leaps.
 */
import { describe, expect, it } from 'vitest';
import { network } from '../../../data/lab/index.ts';
import { packLinks } from '../../../data/lab/links.ts';
import { initialSettings } from '../settings.ts';
import { createWiring, TRAVEL, type Wiring } from './live.ts';

const FRAME = 1 / 60;
const wire = (...links: `${number}-${number}`[]) => packLinks(6, ...links);
/** Settings with some connections. `brakes` lists the inhibitory neurons as they are numbered on the page. */
const setup = (wires: number, { brakes = [] as number[], need = 1 } = {}) => ({ wires, brakes: brakes.reduce((sum, cell) => sum | (1 << (cell - 1)), 0), need });

/** Lets the experiment run on for some seconds. Returns every new outcome on the way. */
function run(simulation: Wiring, seconds: number, each: (time: number) => void = () => undefined): string[] {
  const told: string[] = [];
  const stop = simulation.subscribe(() => told.push(simulation.getReport().outcome));
  const from = simulation.now();
  for (let frame = 1; frame <= seconds / FRAME; frame += 1) {
    simulation.advance(from + frame * FRAME);
    each(from + frame * FRAME);
  }
  stop();
  return told;
}

/** Runs some settings from the start, and returns the report after some seconds. */
function outcomeOf(settings: ReturnType<typeof setup>, seconds = 7) {
  const simulation = createWiring(settings);
  run(simulation, seconds);
  return simulation.getReport();
}

describe('where the signal gets to', () => {
  it('runs along a chain to the goal', () => {
    expect(outcomeOf(setup(wire('1-2', '2-4', '4-6')))).toMatchObject({ outcome: 'arrived', numbers: { steps: 3 }, done: ['reach'] });
  });

  it('ends where no connection leads on, or at once without any', () => {
    expect(outcomeOf(setup(wire('1-2', '1-3', '2-4')))).toMatchObject({ outcome: 'stopped', numbers: { cell: 4 }, done: [] });
    expect(outcomeOf(setup(0)).outcome).toBe('alone');
    expect(outcomeOf(setup(wire('2-6')))).toMatchObject({ outcome: 'alone' });
  });

  it('is held back by an inhibitory neuron whose signal comes at the same time', () => {
    expect(outcomeOf(setup(wire('1-2', '2-4', '4-6', '1-3', '3-4'), { brakes: [3] }))).toMatchObject({ outcome: 'blocked', numbers: { cell: 4 }, done: [] });
    expect(outcomeOf(setup(wire('1-2', '2-4', '4-6', '1-3', '3-4')))).toMatchObject({ outcome: 'arrived' });
    expect(outcomeOf(setup(wire('1-2'), { brakes: [1] })).outcome).toBe('inhibits');
  });

  it('needs two neurons side by side where one signal is not enough', () => {
    expect(outcomeOf(setup(wire('1-2', '2-4', '4-6'), { need: 2 }))).toMatchObject({ outcome: 'weak', numbers: { cell: 4 } });
    expect(outcomeOf(setup(wire('1-2', '1-3', '2-4', '2-5', '3-4', '3-5', '4-6', '5-6'), { need: 2 }))).toMatchObject({ outcome: 'arrived', done: ['reach', 'pair'] });
    expect(outcomeOf(setup(wire('1-6'), { need: 2 })).done).toEqual(['reach']);
  });

  it('never says that a neuron stayed silent that has fired after the second signal', () => {
    expect(outcomeOf(setup(wire('1-2'), { need: 2 }))).toMatchObject({ outcome: 'stopped', numbers: { cell: 2 } });
    expect(outcomeOf(setup(wire('1-2', '1-3'), { need: 2 }))).toMatchObject({ outcome: 'stopped', numbers: { cell: 3 } });
  });

  it.each([
    ['one connection later', wire('1-2', '2-4', '4-2', '4-3', '3-2')],
    ['two connections later', wire('1-2', '2-4', '4-2', '4-5', '5-3', '3-2')],
  ])('does not call it a loop that keeps going when its own inhibition ends it %s', (_, wires) => {
    const simulation = createWiring(setup(wires, { brakes: [3] }));
    const told = run(simulation, 30);
    expect(told).not.toContain('loop');
    expect(told).not.toContain('calmed');
    expect(simulation.getReport()).toMatchObject({ outcome: 'blocked', done: [] });
  });

  it('goes round in a loop without another push, but not where two paths of different length meet', () => {
    const simulation = createWiring(setup(wire('1-2', '2-4', '4-5', '5-3', '3-2')));
    run(simulation, 30);
    expect(simulation.getReport()).toMatchObject({ outcome: 'loop', done: ['loop'] });
    const first = simulation.cells[0]!.fired.length;
    const round = simulation.cells[3]!.fired.at(-1)!;
    run(simulation, 20);
    expect(simulation.cells[0]!.fired.length).toBe(first);
    expect(simulation.cells[3]!.fired.at(-1)!).toBeGreaterThan(round + 10);
    expect(outcomeOf(setup(wire('1-2', '2-4', '1-3', '3-5', '5-4')), 9).done).toEqual([]);
  });
});

describe('changes while it runs', () => {
  it('silences a loop by inhibition, and does not count a removed connection as that', () => {
    const ring = wire('1-2', '2-4', '4-5', '5-3', '3-2');
    const calmed = createWiring(setup(ring));
    run(calmed, 12);
    calmed.set(setup(ring, { brakes: [5] }));
    expect(run(calmed, 8)).toContain('calmed');
    expect(calmed.getReport().done).toEqual(['loop', 'calm']);

    for (const other of [setup(wire('1-2', '2-4', '4-5', '5-3'), { brakes: [5] }), setup(ring, { need: 2 })]) {
      const cut = createWiring(setup(ring));
      run(cut, 12);
      cut.set(other);
      run(cut, 14);
      expect(cut.getReport().done).toEqual(['loop']);
    }
  });

  it('counts a loop as silenced only if the visitor has changed an inhibitory neuron since', () => {
    // Neuron 6 is inhibitory from the start and has no connection. Then the loop is cut in the settings of need.
    const ring = wire('1-2', '2-4', '4-5', '5-3', '3-2');
    const simulation = createWiring(setup(ring, { brakes: [6] }));
    run(simulation, 14);
    expect(simulation.getReport().done).toEqual(['loop']);
    simulation.set(setup(ring, { brakes: [6], need: 2 }));
    run(simulation, 4);
    simulation.set(setup(ring, { brakes: [6] }));
    run(simulation, 14);
    expect(simulation.getReport().done).toEqual(['loop']);
  });

  it('does not credit a network with a signal that was under way before it was wired', () => {
    const simulation = createWiring(setup(wire('1-2', '1-3', '2-4')));
    run(simulation, 2.2);
    // As the example "Blocked" does it. Neuron 3 has fired already, before it could hold neuron 4 back.
    simulation.set(setup(wire('1-2', '2-4', '4-6', '1-3', '3-4'), { brakes: [3] }));
    run(simulation, 14);
    expect(simulation.getReport()).toMatchObject({ outcome: 'blocked', done: [] });
  });

  it('counts the goal also when it is connected to a loop that is running', () => {
    const ring = wire('1-2', '2-4', '4-5', '5-3', '3-2');
    const simulation = createWiring(setup(ring));
    run(simulation, 14);
    simulation.set(setup(ring | wire('4-6')));
    run(simulation, 8);
    expect(simulation.getReport().done).toEqual(['loop', 'reach']);
  });

  it('never drops a signal that can still be seen, however often the button is pressed', () => {
    const simulation = createWiring(setup(wire('1-2', '2-4', '4-6', '2-1')));
    let seen: number[][] = simulation.wires.map(() => []);
    run(simulation, 14, (time) => {
      if (Math.round(time * 60) % 13 === 0) simulation.send();
      simulation.wires.forEach(({ sent }, link) => {
        for (const start of seen[link]!) if (!sent.includes(start)) expect(time - start).toBeGreaterThan(1.7 * TRAVEL);
      });
      seen = simulation.wires.map(({ sent }) => [...sent]);
    });
    expect(simulation.cells[0]!.fired.length).toBe(2);
  });

  it('takes back its explanation as soon as the network changes, but not what it says about a loop that still runs', () => {
    const simulation = createWiring(setup(0));
    run(simulation, 6);
    expect(simulation.getReport().outcome).toBe('alone');
    simulation.set(setup(0));
    expect(simulation.getReport().outcome).toBe('alone');
    simulation.set(setup(wire('1-2')));
    expect(simulation.getReport().outcome).toBe('changed');
    run(simulation, 7);
    expect(simulation.getReport().outcome).toBe('stopped');

    const ring = wire('1-2', '2-4', '4-5', '5-3', '3-2');
    const loop = createWiring(setup(ring));
    run(loop, 12);
    loop.set(setup(ring, { brakes: [6] }));
    expect(loop.getReport().outcome).toBe('loop');
  });

  it('tries again by itself soon after a new connection, and says so', () => {
    const simulation = createWiring(setup(wire('1-2', '2-4')));
    run(simulation, 5);
    expect(simulation.getReport().outcome).toBe('stopped');
    simulation.set(setup(wire('1-2', '2-4', '4-6')));
    // The third message is the challenge.
    expect(run(simulation, 7).slice(0, 2)).toEqual(['waiting', 'waiting']);
    expect(simulation.getReport()).toMatchObject({ outcome: 'arrived', done: ['reach'] });
  });

  it('keeps its words while nothing changes, instead of telling the same again and again', () => {
    const simulation = createWiring(setup(wire('1-2')));
    run(simulation, 6);
    expect(run(simulation, 20)).toEqual([]);
  });

  it('sends a signal at once when asked to', () => {
    const simulation = createWiring(setup(wire('1-2')));
    run(simulation, 4);
    const before = simulation.cells[0]!.fired.at(-1)!;
    const now = simulation.now();
    simulation.send();
    run(simulation, 0.1);
    expect(simulation.cells[0]!.fired.at(-1)).toBeCloseTo(now, 1);
    expect(before).toBeLessThan(now - 0.5);
  });
});

it('leads to the same result whatever the frame rate', () => {
  for (const { settings } of network.presets) {
    const whole = Object.assign(initialSettings(network), settings);
    const [smooth, coarse] = [createWiring(whole), createWiring(whole)];
    run(smooth, 20);
    for (let time = 0; time <= 20; time += 0.45) coarse.advance(time);
    coarse.advance(20);
    expect(coarse.getReport()).toEqual(smooth.getReport());
  }
});

it('moves all lights and strands smoothly, also when everything is changed in between', () => {
  const simulation = createWiring(setup(wire('1-2', '1-3', '2-4', '3-4', '4-6')));
  /** Everything that the picture shows. */
  const values = (time: number) => [
    ...simulation.cells.flatMap((cell, index) => [simulation.flash(index, time), cell.charge.value, cell.held.value, cell.inhibits.value]),
    ...simulation.wires.map((each) => each.grown.value),
  ];
  let [previous, step] = [values(0), values(0).map(() => 0)];
  let [leap, jerk] = [0, 0];
  const changes = [
    [3, setup(wire('1-2', '2-4', '4-6', '6-1'), { brakes: [2], need: 2 })], [3.2, setup(wire('1-3'), { brakes: [3] })],
    [6, setup(wire('1-2', '2-3', '3-1'))], [15, setup(0, { brakes: [1, 2, 3, 4, 5, 6] })],
  ] as const;
  let next = 0;
  run(simulation, 22, (time) => {
    if (changes[next] && time >= changes[next]![0]) simulation.set(changes[next++]![1]);
    const current = values(time);
    const moved = current.map((value, index) => value - previous[index]!);
    leap = Math.max(leap, ...moved.map(Math.abs));
    jerk = Math.max(jerk, ...moved.map((value, index) => Math.abs(value - step[index]!)));
    [previous, step] = [current, moved];
  });
  expect(leap).toBeLessThan(0.2);
  expect(jerk).toBeLessThan(0.09);
});
