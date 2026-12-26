/**
 * The running experiment "Wire a network". Six neurons add up the signals that reach them; whoever gets enough fires and
 * sends a signal along each of its connections. Everything that happens is a list of events in order of time, so the
 * result never depends on the frame rate. Knows nothing about the picture.
 *
 * Neuron 1 is stimulated again whenever the network has gone silent. While a signal runs in a loop it is left alone, so
 * that the loop can be seen to keep itself going. The numbers are chosen for illustration.
 */
import { NETWORK_CELLS, type LabSettings } from '../../../data/lab/index.ts';
import { allLinks, hasLink } from '../../../data/lab/links.ts';
import { ramp } from '../../lessons/drawing/motion.ts';
import { createFollower, follow, type Follower } from '../follow.ts';
import { createReporter, type Simulation } from '../simulation.ts';

/** Seconds that a signal takes along any connection. */
export const TRAVEL = 1;
/** Seconds for which a neuron adds up before it fires, so that signals that arrive together all count. */
const GATHER = 0.15;
/** Seconds after an impulse in which a neuron cannot fire again. */
const REST = 0.9;
/** Seconds after a stimulus until the next one can set off. By then its signals are gone from the picture. */
const AGAIN = 1.8;
/** Seconds between the two impulses of the first neuron when it is stimulated. */
const BURST = 0.35;
/** What a signal adds or takes away, and the seconds in which its effect fades to about a third. */
const EXCITES = 1;
const INHIBITS = 2;
const FADES = 0.8;
/** Share of the needed signals that is enough, because the first has faded a little when the second arrives. */
const ENOUGH = 0.65;

/** Seconds of silence before the next stimulus: usually, after a change, and after a loop has gone silent. */
const PAUSE = { usual: 2.2, changed: 0.7, calmed: 4 } as const;
const FIRST_PUSH = 0.8;

const START = 0;
const GOAL = NETWORK_CELLS - 1;
/** Impulses of a cell and signals of a connection that are remembered. */
const REMEMBERED = 2;

export interface WiredCell {
  /** Latest impulses, the newest last. */
  fired: number[];
  /** Light of the signals that have come in, of being held back, and how much the cell is an inhibitory one (0–1). */
  charge: Follower;
  held: Follower;
  inhibits: Follower;
}

export interface Wire {
  from: number;
  to: number;
  /** Whether the connection is there. */
  on: boolean;
  /** When its latest signals set off, the newest last. */
  sent: number[];
  /** How far it has grown (0–1). */
  grown: Follower;
}

export interface Wiring extends Simulation {
  cells: readonly WiredCell[];
  /** Every possible connection, in the order of links.ts. */
  wires: readonly Wire[];
  /** The moment that has been reached. */
  now: () => number;
  /** Returns the light of a cell's latest impulse (0–1). */
  flash: (cell: number, time: number) => number;
  /** Stimulates the first neuron, at once or as soon as the stimulus before is over. */
  send: () => void;
}

/** What a neuron has added up. */
interface Sum {
  excited: number;
  inhibited: number;
  /** When both were counted last. */
  at: number;
  /** Until when the neuron rests, and whether it is about to fire. */
  rests: number;
  gathers: boolean;
  /** The way of the signal that counts. */
  way: Way;
}

/** Where a signal has been since the first neuron: the number of connections, and the cells, one bit each. */
interface Way {
  depth: number;
  been: number;
  /** Cells that it has come back to. */
  returned: number;
}
const SETS_OFF: Way = { depth: 0, been: 0, returned: 0 };

type Event = { time: number } & (
  | { kind: 'push'; auto: boolean }
  | { kind: 'again' }
  | { kind: 'arrive'; wire: number; version: number; way: Way }
  | { kind: 'fire'; cell: number }
);

/** Creates the experiment. */
export function createWiring(settings: LabSettings): Wiring {
  let { wires: links, brakes, need } = settings as { wires: number; brakes: number; need: number };
  let now = 0;
  const { tell, complete, ...reporter } = createReporter('waiting');
  const inhibits = (cell: number) => (brakes & (1 << cell)) !== 0;
  const isOn = ({ from, to }: { from: number; to: number }) => hasLink(links, from, to, NETWORK_CELLS);
  const cells: WiredCell[] = Array.from({ length: NETWORK_CELLS }, (_, cell) => ({
    fired: [], charge: createFollower(0), held: createFollower(0), inhibits: createFollower(inhibits(cell) ? 1 : 0),
  }));
  const wires: Wire[] = allLinks(NETWORK_CELLS).map((link) => ({ ...link, on: isOn(link), sent: [], grown: createFollower(isOn(link) ? 1 : 0) }));
  /** Counts how often a connection was removed. A signal of an earlier one never arrives. */
  const versions = wires.map(() => 0);
  const sums: Sum[] = cells.map(() => ({ excited: 0, inhibited: 0, at: 0, rests: 0, gathers: false, way: SETS_OFF }));
  const events: Event[] = [{ time: FIRST_PUSH, kind: 'push', auto: true }];

  /** What has happened since the latest stimulus. */
  let round = { changed: false, last: START, blocked: -1, weak: -1, arrived: false };
  /** The settings with which the running loop was found. */
  let loop: { links: number; need: number; brakes: number } | undefined;
  /** Whether the settings have changed since the visitor was told about them. */
  let untold = false;
  /** When the first neuron was stimulated last. */
  let pushed = -AGAIN;

  /** Adds an event behind all that come before it. */
  function plan(event: Event) {
    const place = events.findIndex(({ time }) => time > event.time);
    events.splice(place === -1 ? events.length : place, 0, event);
  }

  /** Lets what a neuron has added up fade until now. */
  function settle(sum: Sum): Sum {
    const left = Math.exp(-(now - sum.at) / FADES);
    sum.excited *= left;
    sum.inhibited *= left;
    sum.at = now;
    return sum;
  }
  const isEnough = ({ excited, inhibited }: Sum) => excited - inhibited >= need * ENOUGH;

  /** Lets a neuron fire. */
  function fire(cell: number, { depth, been, returned }: Way) {
    const own = 1 << cell;
    const { fired } = cells[cell]!;
    fired.push(now);
    if (fired.length > REMEMBERED) fired.shift();
    const sum = settle(sums[cell]!);
    sum.excited = 0;
    sum.rests = now + REST;
    round.last = cell;
    // An earlier signal may have been too weak, or held back.
    if (round.weak === cell) round.weak = -1;
    if (round.blocked === cell) round.blocked = -1;
    const way = { depth: depth + 1, been: been | own, returned: returned | (been & own) };
    wires.forEach((wire, index) => {
      if (wire.from !== cell || !wire.on) return;
      wire.sent.push(now);
      if (wire.sent.length > REMEMBERED) wire.sent.shift();
      plan({ time: now + TRAVEL, kind: 'arrive', wire: index, version: versions[index]!, way });
    });
    // Only a signal that comes back to where it has been runs in a loop. Two paths may also reach a cell one after the other.
    // Once is not enough: inhibition that the loop itself sets off can come a little later and end it.
    if (returned & own) {
      loop ??= { links, need, brakes };
      complete('loop');
      tell('loop');
    }
    // A signal that set off before a change says little about the network of now. The next one will.
    if (cell === GOAL && depth > 0 && (!round.changed || loop)) {
      complete('reach');
      if (need > 1 && depth > 1) complete('pair');
      if (!loop && !round.arrived) tell('arrived', { steps: depth });
      round.arrived = true;
    }
  }

  /** Counts a signal at the end of its connection. */
  function arrive(wire: Wire, way: Way) {
    const sum = settle(sums[wire.to]!);
    if (inhibits(wire.from)) {
      sum.inhibited += INHIBITS;
      return;
    }
    if (now < sum.rests) return;
    sum.excited += EXCITES;
    sum.way = way;
    if (sum.gathers) return;
    sum.gathers = true;
    plan({ time: now + GATHER, kind: 'fire', cell: wire.to });
  }

  /** Fires if enough has come together, or remembers why not. */
  function decide(cell: number) {
    const sum = settle(sums[cell]!);
    sum.gathers = false;
    if (isEnough(sum)) fire(cell, sum.way);
    else if (sum.excited >= need * ENOUGH) round.blocked = cell;
    else round.weak = cell;
  }

  /** Tells what has become of the signal, once the network is silent, and plans the next stimulus. */
  function conclude() {
    let pause: number = round.changed ? PAUSE.changed : PAUSE.usual;
    if (loop) {
      const isWhole = (links & loop.links) === loop.links && need === loop.need;
      if (isWhole && brakes !== 0) {
        // The challenge asks the visitor to do it.
        if (brakes !== loop.brakes) complete('calm');
        tell('calmed');
        pause = PAUSE.calmed;
      }
      loop = undefined;
    } else if (!round.changed && !round.arrived) {
      const isConnected = wires.some(({ from, on }) => from === START && on);
      if (!isConnected) tell('alone');
      else if (inhibits(START)) tell('inhibits');
      else if (round.blocked >= 0) tell('blocked', { cell: round.blocked + 1 });
      else if (round.weak >= 0) tell('weak', { cell: round.weak + 1 });
      else tell('stopped', { cell: round.last + 1 });
    }
    plan({ time: now + pause, kind: 'push', auto: true });
  }

  /** Lets one event happen. */
  function happen(event: Event) {
    switch (event.kind) {
      case 'push':
        // A push by hand while signals are under way joins them.
        if (event.auto || events.length === 0) round = { changed: false, last: START, blocked: -1, weak: -1, arrived: false };
        if (untold && !loop) tell('waiting');
        untold = false;
        fire(START, SETS_OFF);
        plan({ time: now + BURST, kind: 'again' });
        pushed = now;
        break;
      case 'again':
        fire(START, SETS_OFF);
        sums[START]!.rests = Math.max(sums[START]!.rests, pushed + AGAIN);
        break;
      case 'arrive':
        if (versions[event.wire] === event.version) arrive(wires[event.wire]!, event.way);
        break;
      case 'fire':
        decide(event.cell);
    }
    if (events.length === 0) conclude();
  }

  /** Lets the lights and strands follow for some seconds. */
  function animate(seconds: number) {
    cells.forEach((cell, index) => {
      const { excited, inhibited, at } = sums[index]!;
      const left = Math.exp(-(now - at) / FADES);
      follow(cell.charge, Math.min(1, (excited * left) / need), seconds, 16);
      follow(cell.held, Math.min(1, (inhibited * left) / INHIBITS), seconds, 9);
      follow(cell.inhibits, inhibits(index) ? 1 : 0, seconds, 9);
    });
    for (const wire of wires) follow(wire.grown, wire.on ? 1 : 0, seconds, wire.on ? 7 : 10);
  }

  /** Takes away the stimulus that is waiting. Returns whether there was one, which means that the network is silent. */
  function unplan(): boolean {
    const waiting = events.findIndex((event) => event.kind === 'push' && event.auto);
    if (waiting >= 0) events.splice(waiting, 1);
    return waiting >= 0;
  }

  return {
    ...reporter,
    cells,
    wires,
    now: () => now,
    // Two flashes shortly after one another melt together, without a corner where the second overtakes the first.
    flash: (cell, time) =>
      1 - cells[cell]!.fired.reduce((dark, fired) => dark * (1 - ramp(time, fired, fired + 0.14) * (1 - ramp(time, fired + 0.18, fired + 0.8))), 1),
    set: (next) => {
      if (next.wires === links && next.brakes === brakes && next.need === need) return;
      ({ wires: links, brakes, need } = next as { wires: number; brakes: number; need: number });
      wires.forEach((wire, index) => {
        const on = isOn(wire);
        if (wire.on && !on) versions[index]! += 1;
        wire.on = on;
      });
      round.changed = true;
      untold = true;
      // What was said is about the network before. While a signal is only announced, nothing has been said yet, and a loop
      // goes on until its signals have died away.
      if (!loop && reporter.getReport().outcome !== 'waiting') tell('changed');
      if (unplan()) plan({ time: now + PAUSE.changed, kind: 'push', auto: true });
    },
    send: () => {
      // However often the visitor asks, the next stimulus waits until the signals of the one before have been seen.
      if (events.some((event) => event.kind === 'push' && !event.auto)) return;
      unplan();
      plan({ time: Math.max(now, pushed + AGAIN), kind: 'push', auto: false });
    },
    advance: (time) => {
      const from = now;
      while (events[0] && events[0].time <= time) {
        const event = events.shift()!;
        now = Math.max(now, event.time);
        happen(event);
      }
      now = Math.max(now, time);
      animate(now - from);
    },
  };
}
