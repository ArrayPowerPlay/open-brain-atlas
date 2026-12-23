/**
 * The network of the last scene: which neurons are connected, and when each of them fires.
 * The spike times are arranged, not simulated. Chance comes from fixed seeds, so every visit shows the same run.
 */
import { networkFiring, phaseRange, sceneDuration } from '../../../data/lessons/index.ts';
import { mix, ramp, scatter } from '../drawing/motion.ts';

/** The neurons stand in a loose grid. */
export const COLUMNS = 5;
export const ROW_COUNT = 4;
export const CELL_COUNT = COLUMNS * ROW_COUNT;

/** Numbers of the inhibitory neurons; all others are excitatory. */
export const INHIBITORY: readonly number[] = [3, 6, 13, 16];
export const isInhibitory = (cell: number) => INHIBITORY.includes(cell);

/** Place of a neuron in units of the grid, shifted a little so that the grid does not show. */
export function gridPlace(cell: number) {
  const row = Math.floor(cell / COLUMNS);
  return {
    x: (cell % COLUMNS) + (row % 2) * 0.34 - 0.17 + (scatter(cell + 3) - 0.5) * 0.3,
    y: row + (scatter(cell + 40) - 0.5) * 0.36,
  };
}

/** A connection that carries signals one way. */
export interface Link {
  from: number;
  to: number;
}

/** The neuron that starts the wave. */
export const SPARK = 10;

/** Distance between two neurons in units of the grid. */
function distance(a: number, b: number): number {
  const [from, to] = [gridPlace(a), gridPlace(b)];
  return Math.hypot(from.x - to.x, from.y - to.y);
}

/**
 * Every connection between near neighbours. Neurons of the same kind are connected in one direction only,
 * leading away from the spark. Inhibitory neurons are connected both ways with their excitatory neighbours.
 */
export const LINKS: readonly Link[] = Array.from({ length: CELL_COUNT }, (_, from) => from).flatMap((from) =>
  Array.from({ length: CELL_COUNT }, (_, to) => to)
    .filter((to) => {
      if (from === to || distance(from, to) > 1.32) return false;
      return isInhibitory(from) !== isInhibitory(to) || distance(SPARK, from) < distance(SPARK, to);
    })
    .map((to) => ({ from, to })),
);

/** Returns how many connections a wave needs from the spark to each excitatory neuron, along excitatory neurons only. */
export function stepsFromSpark(): Map<number, number> {
  const steps = new Map([[SPARK, 0]]);
  let front = [SPARK];
  while (front.length > 0) {
    const next = front.flatMap((cell) =>
      LINKS.filter(({ from, to }) => from === cell && !isInhibitory(to) && !steps.has(to)).map(({ to, from }) => ({ to, from })),
    );
    for (const { to, from } of next) if (!steps.has(to)) steps.set(to, steps.get(from)! + 1);
    front = [...new Set(next.map(({ to }) => to))];
  }
  return steps;
}

export interface Spike {
  cell: number;
  time: number;
}

/** Seconds a signal travels along a connection. */
export const TRAVEL = 0.55;

const quiet = phaseRange(networkFiring, 'quiet');
const spread = phaseRange(networkFiring, 'spread');
const brake = phaseRange(networkFiring, 'brake');
const rhythm = phaseRange(networkFiring, 'rhythm');
const fading = phaseRange(networkFiring, 'fading');

/** One round of the rhythm: excitatory neurons first, inhibitory ones a moment later. */
interface Beat {
  time: number;
  /** Largest deviation of a single spike in seconds. */
  spreadOut: number;
  /** Share of neurons that take part. */
  share: number;
}

/** Seconds between two beats, and from the excitatory to the inhibitory spikes. */
const PERIOD = 1.35;
const LAG = 0.34;

/** Beats that tighten during the rhythm and come apart afterwards. */
export const BEATS: readonly Beat[] = [
  { time: brake.end - 1.8, spreadOut: 0.42, share: 0.6 },
  ...[0.32, 0.2, 0.12, 0.07, 0.05, 0.05, 0.06].map((spreadOut, index) => ({
    time: rhythm.start + 0.35 + index * PERIOD,
    spreadOut,
    share: mix(0.75, 0.97, Math.min(1, index / 3)),
  })),
  { time: fading.start + 0.9, spreadOut: 0.26, share: 0.85 },
  { time: fading.start + 2.4, spreadOut: 0.55, share: 0.65 },
  { time: fading.start + 4.3, spreadOut: 1, share: 0.5 },
  { time: fading.start + 6.3, spreadOut: 1.2, share: 0.35 },
];

/** Builds all spikes of the scene in order of time. */
function arrange(): Spike[] {
  const list: Spike[] = [];
  // Quiet: single spikes, never two at once.
  for (let index = 0; index < 13; index += 1) {
    list.push({ cell: Math.floor(scatter(index + 11) * CELL_COUNT), time: quiet.start + 0.6 + index * 0.55 + scatter(index + 31) * 0.45 });
  }
  // The wave runs along the connections.
  for (const [cell, steps] of stepsFromSpark()) {
    list.push({ cell, time: spread.start + 1.5 + steps * (TRAVEL + 0.35) + (steps === 0 ? 0 : scatter(cell + 70) * 0.2) });
  }
  // The inhibitory neurons answer twice, and then everybody is quiet.
  INHIBITORY.forEach((cell, index) => {
    list.push({ cell, time: brake.start + 1.45 + index * 0.1 }, { cell, time: brake.start + 2.1 + index * 0.1 });
  });
  BEATS.forEach(({ time, spreadOut, share }, beat) => {
    for (let cell = 0; cell < CELL_COUNT; cell += 1) {
      const seed = beat * CELL_COUNT + cell;
      if (scatter(seed + 500) > share) continue;
      list.push({ cell, time: time + (isInhibitory(cell) ? LAG : 0) + (scatter(seed + 900) - 0.5) * 2 * spreadOut });
    }
  });
  const end = sceneDuration(networkFiring);
  return list.filter(({ time }) => time > 0 && time < end - 0.1).sort((a, b) => a.time - b.time);
}

export const SPIKES: readonly Spike[] = arrange();

/** Returns how brightly a neuron shines after its latest spike (0–1). */
export const brightness = (cell: number, time: number) =>
  SPIKES.reduce(
    (most, spike) =>
      spike.cell === cell && time > spike.time - 0.08 && time < spike.time + 0.75
        ? Math.max(most, ramp(time, spike.time - 0.08, spike.time + 0.06) * (1 - ramp(time, spike.time + 0.15, spike.time + 0.75)))
        : most,
    0,
  );

/** Returns how strongly inhibition holds the network back (0–1). */
export const inhibition = (time: number) =>
  Math.min(
    1,
    SPIKES.reduce(
      (sum, spike) =>
        isInhibitory(spike.cell) && time > spike.time
          ? sum + 0.3 * ramp(time, spike.time + 0.2, spike.time + 0.6) * (1 - ramp(time, spike.time + 0.7, spike.time + 1.9))
          : sum,
      0,
    ),
  );

/** Returns the activity of the whole network at a moment: spikes nearby in time, smoothed, about 1 when all fire at once. */
export const activity = (time: number) =>
  SPIKES.reduce((sum, spike) => sum + Math.exp(-(((time - spike.time) / 0.16) ** 2)), 0) / CELL_COUNT;
