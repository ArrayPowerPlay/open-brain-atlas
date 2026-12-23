/**
 * Where the signal is in a bare and in a myelinated axon, as functions of scene time.
 * Positions are shares (0–1) of the axon's length.
 */
import { myelin, phaseRange } from '../../../data/lessons/index.ts';
import { clamp01, ease, mix } from '../drawing/motion.ts';

export type Axon = 'bare' | 'wrapped';

/** Nodes of Ranvier, counting the ones at both ends. */
export const NODE_COUNT = 6;

/** One signal: when it starts and how many seconds it needs to reach the end. */
interface Run {
  launch: number;
  seconds: number;
}

/** Seconds a signal needs when both axons are compared. */
const RACE_SECONDS: Record<Axon, number> = { bare: 5.4, wrapped: 1.7 };

/** When both signals of the race start. */
export const RACE_LAUNCH = phaseRange(myelin, 'race').start + 1.6;
const speeds = phaseRange(myelin, 'speeds').start + 1.7;

/** The runs of each axon. The first one of the myelinated axon is slower, so that each jump can be followed. */
export const RUNS: Record<Axon, readonly Run[]> = {
  bare: [
    { launch: phaseRange(myelin, 'bare').start + 1.6, seconds: 5.4 },
    { launch: RACE_LAUNCH, seconds: RACE_SECONDS.bare },
    { launch: speeds, seconds: RACE_SECONDS.bare },
  ],
  wrapped: [
    { launch: phaseRange(myelin, 'jumping').start + 1.6, seconds: 5.8 },
    { launch: RACE_LAUNCH, seconds: RACE_SECONDS.wrapped },
    { launch: speeds, seconds: RACE_SECONDS.wrapped },
  ],
};

/** Returns the latest run that has started, or undefined before the first one. */
const currentRun = (axon: Axon, time: number) => RUNS[axon].findLast(({ launch }) => time >= launch);

/** Share of the time between two nodes that the node itself needs to fire. */
const FIRING_SHARE = 0.45;

/** Returns the way covered after a share of a run: steady in a bare axon, wait-and-jump in a myelinated one. */
function covered(axon: Axon, share: number): number {
  if (axon === 'bare') return share;
  const jumps = NODE_COUNT - 1;
  const jump = Math.min(jumps - 1, Math.floor(share * jumps));
  const within = clamp01((share * jumps - jump - FIRING_SHARE) / (1 - FIRING_SHARE));
  return share >= 1 ? 1 : (jump + ease(within)) / jumps;
}

/** Returns how far the front of the signal has come, or undefined before the first run. It stays at 1 after arriving. */
export function position(axon: Axon, time: number): number | undefined {
  const run = currentRun(axon, time);
  return run && covered(axon, clamp01((time - run.launch) / run.seconds));
}

/** Returns the seconds since the front passed a place, or a negative number when it has not come that far. */
export function sincePassing(axon: Axon, place: number, time: number): number {
  const run = currentRun(axon, time);
  // In a myelinated axon only nodes are asked for; the front reaches them at even intervals.
  return run ? time - run.launch - place * run.seconds : -1;
}

/** Strength of the signal at a place in a myelinated axon: full at each node, fading on the way to the next. */
export function strengthAt(place: number): number {
  const way = place * (NODE_COUNT - 1);
  const fraction = way - Math.floor(way + 1e-9);
  return mix(1, 0.25, clamp01(fraction));
}

/** Returns how completely a signal has arrived (0–1). It fades out again just before the next run starts. */
export function arrived(axon: Axon, time: number): number {
  const age = sincePassing(axon, 1, time);
  const next = RUNS[axon].find(({ launch }) => launch > time);
  return ease(clamp01(age / 0.3)) * (next ? clamp01((next.launch - 0.3 - time) / 0.4) : 1);
}
