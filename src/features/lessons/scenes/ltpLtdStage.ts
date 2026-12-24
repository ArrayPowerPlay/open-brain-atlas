/**
 * The scene "Stronger or weaker synapses" on a 3D stage, as plain functions of time: the camera of each step, the
 * brightness of each part, where every vesicle, molecule, ion and receptor is, and the labels. LtpLtdStage.tsx draws it,
 * and ltpLtdShapes.ts holds the solid things. What happens when is shared with the flat drawing, see plasticityModel.ts.
 */
import { Matrix4, Mesh, MeshBasicMaterial, Quaternion, Vector3, type BufferGeometry, type Raycaster } from 'three';
import { ltpLtd, phaseRange } from '../../../data/lessons/index.ts';
import { clamp01, drift, ease, mix, pulse, ramp, scatter } from '../drawing/motion.ts';
import { createCameraPath, type CameraPose, type Shot, type Spot } from '../stage3d/cameraPath.ts';
import type { TravellingSignal } from '../stage3d/glowMaterials.ts';
import { AMPA_AT, CARRIER, DOCKS, NMDA_AT, senderFace, spineFace, VESICLE, type LtpLtdShapes } from './ltpLtdShapes.ts';
import {
  AMPA_ROLES, CALCIUM_ENTRIES, CROSSING, effect, inMembrane, INSERTION, isSingle, openSeconds, receptorOpening, responseSize, SIGNALS,
  singleEffect, SLOW, SODIUM_SECONDS, sodiumDepartures, TESTS, type Test,
} from './plasticityModel.ts';

type PhaseId = (typeof ltpLtd.phases)[number]['id'];
const phases = Object.fromEntries(ltpLtd.phases.map(({ id }) => [id, phaseRange(ltpLtd, id)])) as Record<PhaseId, { start: number; end: number }>;

/* ---------------------------------------------------------------- camera */

/** Share of the picture's width that the chart takes up, with its margins. */
export const PANEL_SHARE = { wide: 0.33, compact: 0.38 } as const;

/** What the camera shows in each step. */
const SHOTS: Record<PhaseId, Shot> = {
  receptors: { look: [0.6, -0.15, 0], azimuth: -0.25, elevation: 0.12, width: 13.4, height: 10, drift: 0.012 },
  before: { look: [0.35, -0.25, 0], azimuth: -0.16, elevation: 0.07, width: 8.6, height: 7.1, drift: 0.012 },
  strong: { look: [0.75, 0, 0], azimuth: -0.12, elevation: 0.08, width: 8.6, height: 6.9, drift: 0.012 },
  insertion: { look: [1.35, 0.25, 0], azimuth: -0.1, elevation: 0.07, width: 8.4, height: 6.9, drift: -0.014 },
  stronger: { look: [0.75, 0.3, 0], azimuth: -0.14, elevation: 0.07, width: 8.6, height: 7.1, drift: -0.012 },
  weak: { look: [0.85, 0, 0], azimuth: -0.08, elevation: 0.09, width: 8.6, height: 6.9, drift: -0.012 },
  weaker: { look: [0.75, 0, 0], azimuth: -0.14, elevation: 0.07, width: 8.6, height: 7.1, drift: -0.012 },
};

/** A narrow picture is higher than wide: it looks more at the spine, where things happen. */
const NARROW: Partial<Record<PhaseId, Partial<Shot>>> = {
  receptors: { look: [1.6, -0.85, 0], azimuth: -0.34, width: 7.4, height: 8 },
  before: { look: [0.5, -0.7, 0], width: 5.6, height: 8 },
  strong: { look: [0.95, 0, 0], width: 5.6 },
  insertion: { look: [1.6, 0.5, 0], width: 5.6, height: 7.6 },
  stronger: { look: [0.95, 0.5, 0], width: 5.6, height: 7.6 },
  weak: { look: [1.05, 0, 0], width: 5.6 },
  weaker: { look: [0.95, 0, 0], width: 5.6 },
};

const widePath = createCameraPath(ltpLtd.phases, SHOTS);
const narrowPath = createCameraPath(
  ltpLtd.phases,
  Object.fromEntries(Object.entries(SHOTS).map(([id, shot]) => [id, { ...shot, ...NARROW[id as PhaseId] }])) as Record<PhaseId, Shot>,
);

/** The moment at which the scene changes over to another synapse, and how long the picture fades before and after it. */
export const NEXT = phases.weak.start + 0.4;
const FADE = 0.5;
/** Seconds around that moment in which nothing at all can be seen. */
const HIDDEN = 0.05;
/** How far the camera glides along the dendrite before and after the change. */
const GLIDE = 1.5;

/** Returns how much of the picture is covered by the ground colour, while the scene changes to another synapse (0–1). */
export const veilAt = (time: number) => ramp(time, NEXT - HIDDEN - FADE, NEXT - HIDDEN) * (1 - ramp(time, NEXT + HIDDEN, NEXT + HIDDEN + FADE));

/** Returns how far the camera has glided along the dendrite. It leaves one synapse downwards and reaches the next from above, at the same speed. */
function glideAt(time: number): number {
  const share = clamp01(1 - Math.abs(time - NEXT) / (FADE + HIDDEN));
  return (time < NEXT ? -1 : 1) * share * share * GLIDE;
}

/** Returns the camera for a moment. The picture stands aside for the chart. */
export function cameraAt(time: number, aspect: number, compact: boolean): CameraPose {
  const taken = PANEL_SHARE[compact ? 'compact' : 'wide'];
  const pose = (compact ? narrowPath : widePath)(time, aspect * (1 - taken));
  return { ...pose, look: [pose.look[0], pose.look[1] + glideAt(time), pose.look[2]], aside: taken / 2 };
}

/* ---------------------------------------------------------------- light */

/** Creates a value that has its own level in each step and changes over softly at the start of a step. */
function perStep(levelsOf: Record<PhaseId, number>, seconds = 1.7): (time: number) => number {
  return (time) =>
    ltpLtd.phases.reduce((level, { id }, index) => (index === 0 ? levelsOf[id] : mix(level, levelsOf[id], ramp(time, phases[id].start, phases[id].start + seconds))), 0);
}

/** How far the front half of the two cells has cleared away, to show the inside (0–1). */
export const openness = perStep({ receptors: 0.72, before: 1, strong: 1, insertion: 1, stronger: 1, weak: 1, weaker: 1 });

/** Brightness of the parts. What a step talks about shines, the rest is dimmed. */
export const levels = {
  sender: perStep({ receptors: 0.95, before: 1, strong: 0.72, insertion: 0.5, stronger: 0.85, weak: 0.72, weaker: 0.85 }),
  spine: perStep({ receptors: 1.1, before: 0.95, strong: 1.05, insertion: 1.1, stronger: 1.05, weak: 1.05, weaker: 1 }),
  reserve: perStep({ receptors: 0.65, before: 0.8, strong: 0.6, insertion: 0.42, stronger: 0.65, weak: 0.6, weaker: 0.65 }),
  ampa: perStep({ receptors: 1.25, before: 1.25, strong: 0.95, insertion: 1.05, stronger: 1.3, weak: 1.1, weaker: 1.3 }),
  nmda: perStep({ receptors: 1.2, before: 0.9, strong: 1.35, insertion: 0.85, stronger: 0.75, weak: 1.15, weaker: 0.75 }),
};

/** Returns the brightness of one AMPA receptor: those that arrive or leave stand out while they do. */
export function ampaLevel(index: number, time: number): number {
  const shining = AMPA_ROLES[index] === 'added' ? pulse(time, INSERTION.start - 1, phases.stronger.start + 1.6, 0.8) : AMPA_ROLES[index] === 'removed' ? ramp(time, SLOW[5]!, SLOW[5]! + 0.8) : 0;
  return levels.ampa(time) + 0.4 * shining;
}

/** Returns how far the light has spread from the cleft in the opening moments. */
export const revealAt = (time: number) => mix(1.5, 24, ramp(time, -0.4, 3));

/** Smooths a function of time over a short stretch, so that light never starts with a jolt. */
const smooth = (read: (time: number) => number, seconds: number) => (time: number) => {
  let [sum, weights] = [0, 0];
  for (let step = -4; step <= 4; step += 1) {
    const weight = 1 + Math.cos((step / 5) * Math.PI);
    sum += weight * read(time + (step / 5) * seconds);
    weights += weight;
  }
  return sum / weights;
};

/** Names of the test signals. */
const TEST_NAMES = Object.keys(TESTS) as Test[];
/** How strongly each signal drives the spine: a test signal as much as there are receptors to answer it. */
const WEIGHTS = SIGNALS.map((signal) => {
  const test = TEST_NAMES.find((name) => TESTS[name] === signal);
  return test ? 0.42 * responseSize(test) ** 1.4 : 0.5;
});
const drive = smooth((time) => SIGNALS.reduce((sum, signal, index) => sum + WEIGHTS[index]! * (isSingle(signal) ? singleEffect : effect)(time - signal - CROSSING), 0), 0.14);

/** Returns the warm light inside the spine: how positive all signals together have made it (0–1). */
export const chargeAt = (time: number) => 1 - Math.exp(-1.3 * drive(time));

/** Returns the warm light inside the bulb when a signal arrives there (0–1). */
export const bulbCharge = (time: number) => 1 - SIGNALS.reduce((dark, signal) => dark * (1 - pulse(time, signal - 0.35, signal + 0.5, 0.35)), 1);

/** Speed of the signals that come down the axon. */
const PACE = 13;

/** Returns the signals on their way down the axon of the sending neuron. There are never more than three. */
export const impulsesAt = (time: number): TravellingSignal[] =>
  SIGNALS.filter((signal) => time > signal - 0.72 && time < signal + 0.45).map((signal) => ({
    at: -1.2 + (time - signal) * PACE, tail: 1.1, strength: 0.75 * pulse(time, signal - 0.72, signal + 0.45, 0.3),
  }));

/** Returns the warm light that runs from the spine into the dendrite after a test signal, as strong as the response. */
export const responsesAt = (time: number): TravellingSignal[] =>
  TEST_NAMES.filter((test) => time > TESTS[test] + 0.7 && time < TESTS[test] + 3.8).map((test) => {
    const [start, end] = [TESTS[test] + 0.7, TESTS[test] + 3.8];
    return { at: mix(0.6, 9.5, ramp(time, start, end)), tail: 2.4, strength: Math.min(0.95, 0.52 * responseSize(test) ** 1.4) * pulse(time, start, end, 1.1) };
  });

/* ---------------------------------------------------------------- bubbles in the membranes */

/** The cut through a bubble: part of a circle, closed at first and open towards the cleft once it melts into the membrane. */
export interface Pocket {
  /** Middle of the circle and its radius. */
  x: number;
  y: number;
  radius: number;
  /** Half the angle that is left of the circle, measured from its deepest point: π while it is closed. */
  spread: number;
  /** Half the width of the opening in the membrane. */
  mouth: number;
  /** How far it has melted into the membrane: 0 is closed, 1 is flat. */
  open: number;
  /** How large it is while it forms or goes (0–1), and how visible its glass is (0–1). */
  scale: number;
  strength: number;
  /** Where the receptor sits in its wall. */
  receptorX: number;
}

/** Creates a pocket to be filled in. */
export const createPocket = (): Pocket => ({ x: 0, y: 0, radius: 0, spread: Math.PI, mouth: 0, open: 0, scale: 1, strength: 0, receptorX: 0 });

/** Shapes a pocket that is open by the circle through both edges of its mouth and its deepest point. `inward` is 1 to the right, -1 to the left. */
function meltPocket(pocket: Pocket, face: number, inward: 1 | -1, mouth: number, depth: number) {
  pocket.mouth = mouth;
  pocket.radius = (mouth * mouth + depth * depth) / (2 * depth);
  const half = Math.asin(Math.min(1, mouth / pocket.radius));
  pocket.spread = depth > pocket.radius ? Math.PI - half : half;
  pocket.x = face + inward * (depth - pocket.radius);
}

/** Seconds a vesicle needs to open and flatten, and when the next one starts to take its place and has done so. */
const MELTING = 0.5;
const REFILL = { start: 0.54, end: 1.16 } as const;
/** Half the width of the opening of a flat vesicle, and how deep in the bulb the next one forms. */
const DOCK_MOUTH = 0.5;
const REFILL_DEPTH = 1.35;

/** The pair of docks that each signal uses. Test signals use the same pair, so that they are all alike. */
const PAIRS = SIGNALS.map((signal, index) => (isSingle(signal) ? 1 : index % 3));
/** When each dock releases its molecules. */
const RELEASES = DOCKS.map((_, site) => SIGNALS.filter((__, index) => PAIRS[index] === Math.floor(site / 2)));

/** Works out the state of the vesicle at a dock: waiting, melting into the membrane, or replaced by the next one. */
export function dockAt(site: number, time: number, pocket: Pocket): Pocket {
  const y = DOCKS[site]!;
  const face = senderFace(y);
  const age = time - (RELEASES[site]!.findLast((moment) => moment <= time) ?? -100);
  pocket.y = y;
  if (age >= 0 && age < REFILL.start) {
    pocket.open = ramp(age, 0, MELTING);
    pocket.scale = 1;
    pocket.strength = 1 - ramp(age, MELTING * 0.55, MELTING * 0.95);
    meltPocket(pocket, face, -1, DOCK_MOUTH * pocket.open, Math.max(0.004, VESICLE * 2 * (1 - pocket.open)));
    return pocket;
  }
  const back = age >= REFILL.start ? ramp(age, REFILL.start, REFILL.end) : 1;
  pocket.open = pocket.mouth = 0;
  pocket.scale = pocket.strength = ramp(age, REFILL.start, REFILL.start + 0.4);
  pocket.radius = Math.max(0.002, VESICLE * pocket.scale);
  pocket.spread = Math.PI;
  pocket.x = face - mix(REFILL_DEPTH, VESICLE, back);
  return pocket;
}

/** Half the opening that a receptor's bubble leaves in the membrane once it is flat. The membrane around the receptor fills it. */
const CARRIER_MOUTH = 0.38;

/** Seconds that a bubble needs to form, to travel, and to melt into the membrane. LTD plays the same the other way round. */
const BRINGING = { form: -0.95, leave: -0.8, arrive: 0.8, flat: 1.9 } as const;
const TAKING = { bend: 0.8, closed: 1.8, arrive: 3, gone: 3.2 } as const;

/** Returns how an AMPA receptor stands: how large it is, how far it has travelled to the membrane, and how flat its bubble is there (each 0–1). */
function journeyAt(index: number, time: number): { scale: number; way: number; open: number } {
  const role = AMPA_ROLES[index]!;
  const delay = (index % 2) * 0.6;
  if (role === 'added') {
    if (time >= NEXT) return { scale: 0, way: 0, open: 0 };
    const age = time - INSERTION.start - delay;
    return { scale: ramp(age, BRINGING.form, BRINGING.form + 0.7), way: ramp(age, BRINGING.leave, BRINGING.arrive), open: ramp(age, BRINGING.arrive, BRINGING.flat) };
  }
  if (role === 'removed') {
    const age = time - SLOW[5]! - delay;
    return { scale: 1 - ramp(age, TAKING.gone - 0.7, TAKING.gone), way: 1 - ramp(age, TAKING.closed, TAKING.arrive), open: 1 - ramp(age, TAKING.bend, TAKING.closed) };
  }
  return { scale: 1, way: 1, open: 1 };
}

/** Works out where an AMPA receptor is, and the shape of the bubble that carries it. */
export function carrierAt(index: number, time: number, pocket: Pocket): Pocket {
  const { scale, way, open } = journeyAt(index, time);
  const y = AMPA_AT[index]!;
  const face = spineFace(y);
  pocket.open = open;
  pocket.scale = scale;
  pocket.y = y;
  pocket.strength = scale * (1 - ramp(open, 0.6, 0.97));
  if (open > 0) {
    const depth = Math.max(0.004, CARRIER * 2 * (1 - open));
    meltPocket(pocket, face, 1, CARRIER_MOUTH * ease(Math.min(1, open * 1.7)), depth);
    pocket.receptorX = face + depth;
    return pocket;
  }
  // From deep in the spine in a bend to the place in the membrane.
  const [near, far] = [face + CARRIER, 4.5];
  const bow = 2 * way * (1 - way);
  const [start, end] = [(1 - way) ** 2, way ** 2];
  pocket.x = start * far + bow * 3.2 + end * near;
  pocket.y = y * (start * 0.25 + bow * 0.92 + end);
  pocket.radius = CARRIER * scale;
  pocket.spread = Math.PI;
  pocket.mouth = 0;
  pocket.receptorX = pocket.x + pocket.radius;
  return pocket;
}

/** Returns whether an AMPA receptor sits in the membrane from a signal until its glutamate has gone. */
const staysIn = (index: number, signal: number) => journeyAt(index, signal).open === 1 && journeyAt(index, signal + CROSSING + openSeconds(signal) + 0.2).open === 1;

/** Number of AMPA receptors that the scene has room for, and how many are in the membrane at a moment. */
export const AMPA_COUNT = AMPA_AT.length;
export const ampaCount = (time: number) => AMPA_ROLES.reduce((sum, role, index) => sum + (inMembrane(role, index % 2, time) > 0.5 ? 1 : 0), 0);

/** Returns how far glutamate has opened the receptors (0–1), without a jolt. */
const gateAt = smooth(receptorOpening, 0.12);
const ownPocket = createPocket();
/** Returns how far an AMPA receptor is open (0–1). Only one that sits in the membrane can open. */
export const ampaOpening = (index: number, time: number) => gateAt(time) * ramp(carrierAt(index, time, ownPocket).open, 0.9, 1);

/* ---------------------------------------------------------------- molecules and ions */

/** Something small on its way: its place and how visible it is. */
export interface Mote {
  x: number;
  y: number;
  z: number;
  strength: number;
}
/** Creates a mote to be filled in. */
export const createMote = (): Mote => ({ x: 0, y: 0, z: 0, strength: 0 });

/** Molecules in one vesicle, and those that one signal releases from two of them. */
export const LOAD = 7;
export const MOLECULES = LOAD * 2;
/** Signals whose molecules can be in the cleft at the same time. */
export const SLOTS = 5;
/** Radius of a molecule and of an ion in scene units. */
export const MOLECULE = 0.075;
export const ION_RADIUS = 0.29;

/** Place of a molecule inside a vesicle, from its centre: one in the middle, the others around it. */
export function insideVesicle(index: number, count = LOAD): Spot {
  if (index === 0) return [0.02, 0, 0];
  const angle = (index / (count - 1)) * Math.PI * 2;
  return [Math.cos(angle) * 0.2, Math.sin(angle) * 0.2, index % 2 === 0 ? 0.08 : -0.08];
}

/** Returns the latest signal of a slot, or -1. The signals take turns in the slots. */
const signalOf = (slot: number, time: number) => SIGNALS.findLastIndex((signal, index) => index % SLOTS === slot && signal <= time);

/** Works out where a molecule in a docked vesicle is. Once the vesicle opens, `moleculeAt` goes on with it. */
export function storedAt(site: number, index: number, time: number, mote: Mote): Mote {
  const { x, y, scale, strength, mouth } = dockAt(site, time, ownPocket);
  const [dx, dy, dz] = insideVesicle(index);
  mote.x = x + dx * scale;
  mote.y = y + dy * scale;
  mote.z = dz * scale;
  mote.strength = mouth > 0 ? 0 : strength;
  return mote;
}

/** What the first molecules of each vesicle look for: the receptors of the upper half and of the lower one, as heights and AMPA index or -1. */
const SEATS = [1, -1].map((half) =>
  [...AMPA_AT.map((y, ampa) => ({ y, ampa })), ...NMDA_AT.map((y) => ({ y, ampa: -1 }))].filter(({ y }) => y * half > 0).sort((a, b) => b.y - a.y),
);

/** Works out where a released molecule is: out of its vesicle, across the cleft to a receptor or near one, until it is gone. */
export function moleculeAt(slot: number, index: number, time: number, mote: Mote): Mote {
  mote.strength = 0;
  const number = signalOf(slot, time);
  if (number < 0) return mote;
  const signal = SIGNALS[number]!;
  const age = time - signal;
  // It stays at the receptors as long as they are open.
  const gone = CROSSING + openSeconds(signal) + 0.2;
  if (age >= gone) return mote;
  const half = index % 2;
  const item = Math.floor(index / 2);
  const seed = number * MOLECULES + index;
  const site = PAIRS[number]! * 2 + half;
  const home = DOCKS[site]!;
  const face = senderFace(home);
  const flat = 1 - ramp(age, 0, MELTING);
  const [dx, dy, dz] = insideVesicle(item);

  const seat = SEATS[half]![item];
  const bound = seat !== undefined && (seat.ampa < 0 || staysIn(seat.ampa, signal));
  const wander = drift(seed, time, bound ? 0.02 : 0.11);
  const goalY = bound ? seat.y + (item % 2 === 0 ? 0.17 : -0.17) : (half === 0 ? 1 : -1) * mix(0.1, 2.7, scatter(seed + 7));
  const goalX = bound ? spineFace(seat.y) - 0.6 : mix(-0.45, 0.1, scatter(seed + 31)) - 0.02 * goalY * goalY;
  const goalZ = bound ? 0.22 : (scatter(seed + 13) - 0.5) * 1.3;

  // Out through the mouth first, then sideways as well.
  const leaves = 0.03 + item * 0.022;
  const out = ramp(age, leaves, leaves + 0.62);
  const aside = ramp(age, leaves + 0.24, leaves + 0.95);
  mote.x = mix(face - VESICLE * flat + dx * flat, goalX + wander.x, out);
  mote.y = mix(home + dy * flat, goalY + wander.y, aside);
  mote.z = mix(dz * flat, goalZ, aside);
  mote.strength = 1 - ramp(age, gone - 0.45, gone);
  return mote;
}

/** A way through a receptor: from where an ion waits, in front of the pore, straight through it, to where it ends up. */
interface Passage {
  wait: Spot;
  /** Height of the pore. */
  pore: number;
  goal: Spot;
}

/** Places an ion on its way through a pore. `share` runs from 0 to 1 at an even pace; the ion heads for the other side from `enters` on. */
function pass({ wait, pore, goal }: Passage, share: number, mote: Mote, enters = 0.18): Mote {
  const face = spineFace(pore);
  const [before, after] = [face - 0.7, face + 0.7];
  const align = ramp(share, 0, 0.4);
  const cross = ramp(share, enters, enters + 0.64);
  const leave = ramp(share, 0.6, 1);
  mote.x = mix(mix(wait[0], before, align), after, cross) + (goal[0] - after) * leave;
  mote.y = mix(mix(wait[1], pore, align), goal[1], leave);
  mote.z = mix(mix(wait[2], 0.02, align), goal[2], leave);
  return mote;
}

/** Na⁺ with a symbol: two for each AMPA receptor and test signal. */
export const SODIUM_IONS = AMPA_COUNT * 2;
/** The ways of the Na⁺. The first of each receptor goes further, so that the second finds room behind it. */
const SODIUM_WAYS: readonly Passage[] = Array.from({ length: SODIUM_IONS }, (_, index) => {
  const pore = AMPA_AT[index % AMPA_COUNT]!;
  const first = index < AMPA_COUNT;
  return { wait: [spineFace(pore) - 0.92, pore, 0.2], pore, goal: [spineFace(pore) + (first ? 1.72 : 0.98), pore * (first ? 0.97 : 1), 0.25] };
});

/** Works out where one of the Na⁺ is that carry their symbol. They wait right before the pore and set off at once, so that the first are inside before the response peaks. They pass after a test signal, through the receptors that are there. */
export function sodiumAt(index: number, time: number, mote: Mote): Mote {
  const receptor = index % AMPA_COUNT;
  const test = Object.values<number>(TESTS).findLast((signal) => signal <= time);
  mote.strength = 0;
  if (test === undefined || inMembrane(AMPA_ROLES[receptor]!, receptor % 2, test) < 0.95) return mote;
  const departure = sodiumDepartures(test, receptor)[Math.floor(index / AMPA_COUNT)]!;
  pass(SODIUM_WAYS[index]!, clamp01((time - departure) / SODIUM_SECONDS), mote, 0);
  const wander = drift(index + 80, time, 0.03 * ramp(time, departure + SODIUM_SECONDS, departure + SODIUM_SECONDS + 0.6));
  mote.x += wander.x;
  mote.y += wander.y;
  mote.strength = ramp(time, departure - 0.42, departure - 0.08) * (1 - ramp(time, test + 3.7, test + 4.3));
  return mote;
}

/** Na⁺ as small dots during a series of signals, where Ca²⁺ is what matters: one for each receptor and signal. */
const TRICKLING = AMPA_ROLES.filter((role) => role !== 'added').length;
export const TRICKLE = SLOTS * TRICKLING;

/** Works out where one of the small Na⁺ is. */
export function trickleAt(index: number, time: number, mote: Mote): Mote {
  const receptor = index % TRICKLING;
  const signal = SIGNALS[signalOf(Math.floor(index / TRICKLING), time)];
  mote.strength = 0;
  if (signal === undefined || isSingle(signal) || !staysIn(receptor, signal)) return mote;
  const pore = AMPA_AT[receptor]!;
  const share = clamp01((time - signal - CROSSING) / 0.78);
  mote.x = mix(spineFace(pore) - 0.85, spineFace(pore) + 1.3, ease(share));
  mote.y = pore + 0.03;
  mote.z = 0.05;
  mote.strength = 0.9 * pulse(share, 0, 1, 0.26);
  return mote;
}

/** Which NMDA receptor each Ca²⁺ passes, and where it stays: heights and distances behind the face. */
const doorOf = (ion: number) => ion % 2;
const CALCIUM_GOALS: readonly (readonly [x: number, y: number])[] = [[2.75, 0.95], [2.75, -1.15], [1.95, 1.4], [1.95, -1.65], [1.95, 0.55], [1.95, -0.8], [2.8, -0.1], [1.95, -1.6], [1.95, 1.1]];
/** On which side of an NMDA receptor its Mg²⁺ waits. The Ca²⁺ comes from the other one. */
const sideOf = (door: number) => (door === 0 ? 1 : -1);
const CALCIUM_WAYS: readonly Passage[] = CALCIUM_ENTRIES.map((_, ion) => {
  const pore = NMDA_AT[doorOf(ion)]!;
  return { wait: [spineFace(pore) - 0.95, pore - sideOf(doorOf(ion)) * 0.5, 0.3], pore, goal: [...CALCIUM_GOALS[ion]!, 0.3] };
});
const CALCIUM_SECONDS = 1.3;

/** Works out where a Ca²⁺ is: through an NMDA receptor into the spine, where it stays for a while. */
export function calciumAt(ion: number, time: number, mote: Mote): Mote {
  const entry = CALCIUM_ENTRIES[ion]!;
  pass(CALCIUM_WAYS[ion]!, clamp01((time - entry) / CALCIUM_SECONDS), mote);
  const wander = drift(ion + 40, time, 0.05 * ramp(time, entry + CALCIUM_SECONDS, entry + CALCIUM_SECONDS + 0.8));
  mote.x += wander.x;
  mote.y += wander.y;
  // During strong activity the ions stay until the new receptors are on their way.
  const leaves = entry < phases.strong.end ? phases.insertion.start + 2.6 : entry + 2.4;
  mote.strength = ramp(time, entry - 0.35, entry) * (1 - ramp(time, leaves, leaves + 1.2));
  return mote;
}

/** Returns how far Mg²⁺ has left an NMDA receptor (0–1): it makes way for every Ca²⁺ that comes. */
const awayAt = (door: number, time: number) =>
  1 - CALCIUM_ENTRIES.reduce((stays, entry, ion) => (doorOf(ion) === door ? stays * (1 - pulse(time, entry - 0.6, entry + 1.5, 0.6)) : stays), 1);

/** Returns how far the NMDA receptors are open (0–1). Glutamate opens them, but Mg²⁺ still plugs them. */
export const nmdaOpening = (time: number) => 0.3 + 0.7 * gateAt(time);

/** Works out where the Mg²⁺ of an NMDA receptor is: in its mouth, or pushed out into the cleft. */
export function magnesiumAt(door: number, time: number, mote: Mote): Mote {
  const y = NMDA_AT[door]!;
  const away = awayAt(door, time);
  const wander = drift(door + 70, time, 0.05 * away);
  mote.x = mix(spineFace(y) - 0.55, spineFace(y) - 1.05, away) + wander.x;
  mote.y = y + sideOf(door) * 0.62 * away + wander.y;
  mote.z = mix(0.34, 0.45, away);
  mote.strength = 1;
  return mote;
}

/** Works out where a waiting vesicle floats. The other synapse has its vesicles in other places. */
export function reserveAt(home: Spot, index: number, time: number, mote: Mote): Mote {
  const wander = drift(index + 20, time * 0.7, 0.05);
  mote.x = home[0] + wander.x;
  mote.y = home[1] * (time < NEXT ? 1 : -1) + wander.y;
  mote.z = home[2];
  mote.strength = 1;
  return mote;
}

/* ---------------------------------------------------------------- receptors */

export type ReceptorKind = 'ampa' | 'nmda';

/** How the subunits of each kind stand. NMDA receptors are longer and wider, so that colour is not all that tells them apart. */
const RECEPTORS: Record<ReceptorKind, { at: readonly number[]; shift: number; length: number; width: number; closed: number; open: number }> = {
  ampa: { at: AMPA_AT, shift: -0.12, length: 1, width: 0.92, closed: 0.165, open: 0.28 },
  nmda: { at: NMDA_AT, shift: -0.15, length: 1.26, width: 1.2, closed: 0.18, open: 0.3 },
};
/** Subunits around the pore of every receptor. */
export const SUBUNITS = 4;

const place = new Vector3();
const turn = new Quaternion();
const size = new Vector3();
const [FORWARD, axis, tilt] = [new Vector3(0, 0, 1), new Vector3(), new Quaternion()];
const holder = createPocket();

/** Works out where one subunit of a receptor stands: around the pore, further out while the receptor is open. */
export function subunitAt(kind: ReceptorKind, index: number, part: number, time: number, matrix: Matrix4): Matrix4 {
  const { at, shift, length, width, closed, open: wide } = RECEPTORS[kind];
  let [x, y, scale] = [spineFace(at[index]!), at[index]!, 1];
  if (kind === 'ampa') ({ receptorX: x, y, scale } = carrierAt(index, time, holder));
  const open = kind === 'ampa' ? ampaOpening(index, time) : nmdaOpening(time);
  const around = ((part + 0.5) / SUBUNITS) * Math.PI * 2;
  const out = mix(closed, wide, open) * scale;
  place.set(x + shift * scale, y + Math.cos(around) * out, Math.sin(around) * out);
  // The membrane is slightly curved, and the receptor stands upright in it.
  turn.setFromAxisAngle(FORWARD, 0.04 * y);
  tilt.setFromAxisAngle(axis.set(0, -Math.sin(around), Math.cos(around)), -0.14 * open);
  turn.premultiply(tilt);
  const shown = Math.max(1e-4, scale);
  return matrix.compose(place, turn, size.set(length * shown, width * shown, width * shown));
}

/* ---------------------------------------------------------------- labels */

export const LABEL_IDS = ['sender', 'spine', 'ampa', 'nmda', 'glutamate'] as const;
export type LabelId = (typeof LABEL_IDS)[number];

/** Which side of the picture each label stands on. */
export const SIDES: Record<LabelId, 'above' | 'below'> = { sender: 'above', ampa: 'above', spine: 'below', nmda: 'below', glutamate: 'below' };

/** When the receptors have closed again after the first test signal. */
const SODIUM_STOPS = TESTS.before + CROSSING + openSeconds(TESTS.before) + 0.2;
/** When the names of the first AMPA receptor and of a new one can be seen. */
const NEW_RECEPTOR = phases.insertion.end - 1.1;

/** When each label can be seen. They follow the text one after the other, so that no two share a row and push each other. */
const LABEL_TIMES: Record<LabelId, readonly (readonly [start: number, end: number])[]> = {
  sender: [[-1, phases.receptors.start + 2.3]],
  spine: [[-1, phases.receptors.start + 2.3]],
  ampa: [[phases.receptors.start + 2.6, SODIUM_STOPS], [NEW_RECEPTOR, phases.stronger.end - 0.4]],
  nmda: [[phases.receptors.start + 3.4, phases.receptors.end - 0.1], [TESTS.before + 1.5, phases.before.end - 0.1]],
  glutamate: [[phases.before.start + 0.4, TESTS.before + 1.1]],
};

/** Returns how visible a label is (0–1). */
export const labelStrength = (id: LabelId, time: number) =>
  LABEL_TIMES[id].reduce((sum, [start, end]) => sum + ramp(time, start, start + 0.6) * (1 - ramp(time, end - 0.3, end + 0.2)), 0);

/** The molecule that carries the label: in a vesicle first, then in the cleft. */
const LABELLED = { site: 3, item: 6 } as const;

/** Returns the spot on the near side of a shape that lies closest to a place in the picture plane. */
function nearSpot(shape: BufferGeometry, x: number, y: number): Spot {
  const places = shape.getAttribute('position');
  let [best, nearest] = [0, Infinity];
  for (let item = 0; item < places.count; item += 1) {
    const distance = places.getZ(item) > 0 ? Math.hypot(places.getX(item) - x, places.getY(item) - y) : Infinity;
    if (distance < nearest) [best, nearest] = [item, distance];
  }
  return [places.getX(best), places.getY(best), places.getZ(best)];
}

/** Creates the function that finds the spot each label names at a moment. */
export function createLocator(shapes: LtpLtdShapes): (id: string, time: number) => Spot {
  const fixed: Partial<Record<LabelId, Spot>> = { sender: nearSpot(shapes.sender, -1.9, 1.9), spine: nearSpot(shapes.spine, 1.7, -1.4) };
  const [mote, matrix, point] = [createMote(), new Matrix4(), new Vector3()];
  return (id, time) => {
    if (id === 'ampa' || id === 'nmda') {
      // On a subunit that faces the viewer, away from the mouth, where Mg²⁺ sits.
      if (id === 'ampa') point.set(-0.22, 0, 0).applyMatrix4(subunitAt('ampa', time < NEW_RECEPTOR - 1 ? 2 : 4, 1, time, matrix));
      else point.set(0.3, 0, 0).applyMatrix4(subunitAt('nmda', 1, 0, time, matrix));
      return [point.x, point.y, point.z + 0.08];
    }
    if (id !== 'glutamate') return fixed[id as LabelId]!;
    const released = time >= TESTS.before;
    if (released) moleculeAt(SIGNALS.indexOf(TESTS.before) % SLOTS, LABELLED.item * 2 + (LABELLED.site % 2), time, mote);
    else storedAt(LABELLED.site, LABELLED.item, time, mote);
    return [mote.x, mote.y, mote.z];
  };
}

/** Labels of things that are seen through the glass of a cell, or that are small and lie in the cleft. */
export const SMALL: readonly LabelId[] = ['ampa', 'nmda', 'glutamate'];

const outside = new MeshBasicMaterial();

/**
 * Returns the name of the thing that a ray meets first. With `through`, it looks past the glass of the cells, as the
 * viewer does, to the small things in and between them.
 */
export function partAt(shapes: LtpLtdShapes, ray: Raycaster, time: number, through: boolean): LabelId | 'ion' | undefined {
  if (!through) {
    const [hit] = ray.intersectObjects([new Mesh(shapes.sender, outside), new Mesh(shapes.spine, outside)]);
    return hit && ((hit.object as Mesh).geometry === shapes.sender ? 'sender' : 'spine');
  }
  const found: { id: LabelId | 'ion'; distance: number; solid: boolean }[] = [];
  const [mote, matrix, at] = [createMote(), new Matrix4(), new Vector3()];
  /** Notes a ball if the ray passes through it. */
  const ball = (id: LabelId | 'ion', radius: number, solid: boolean) => {
    if (ray.ray.distanceToPoint(at) < radius) found.push({ id, distance: at.distanceTo(ray.ray.origin), solid });
  };
  /** Notes a small thing while it can be seen. */
  const note = (id: LabelId | 'ion', { x, y, z, strength }: Mote, radius: number, solid = false) => {
    at.set(x, y, z);
    if (strength > 0.3) ball(id, radius, solid);
  };
  DOCKS.forEach((_, site) => Array.from({ length: LOAD }, (__, index) => note('glutamate', storedAt(site, index, time, mote), MOLECULE)));
  for (let index = 0; index < SLOTS * MOLECULES; index += 1) note('glutamate', moleculeAt(Math.floor(index / MOLECULES), index % MOLECULES, time, mote), MOLECULE);
  for (let index = 0; index < SODIUM_IONS; index += 1) note('ion', sodiumAt(index, time, mote), ION_RADIUS);
  CALCIUM_ENTRIES.forEach((_, ion) => note('ion', calciumAt(ion, time, mote), ION_RADIUS));
  for (const door of NMDA_AT.keys()) note('ion', magnesiumAt(door, time, mote), ION_RADIUS, true);
  for (const kind of ['ampa', 'nmda'] as const) {
    RECEPTORS[kind].at.forEach((_, index) => {
      for (let part = 0; part < SUBUNITS; part += 1) {
        subunitAt(kind, index, part, time, matrix);
        if (size.x < 0.5) continue;
        for (const share of [-0.36, -0.2, -0.04, 0.12, 0.28]) {
          at.set(share, 0, 0).applyMatrix4(matrix);
          ball(kind, 0.1, true);
        }
      }
    });
  }
  // Ions and molecules are drawn before the receptors, so a receptor always covers them. Only Mg²⁺ sits in front.
  const solid = found.filter((thing) => thing.solid);
  return (solid.length > 0 ? solid : found).sort((a, b) => a.distance - b.distance)[0]?.id;
}
