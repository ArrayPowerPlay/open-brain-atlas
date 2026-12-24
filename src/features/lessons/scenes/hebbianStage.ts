/**
 * The scene about Hebb and STDP on a 3D stage, as plain functions of time: the camera of each step, how large the synapse
 * is, the signals of both neurons, what happens in the cleft, and the labels. When A and B fire and how strong their
 * synapse is comes from stdpModel.ts, which the graph and the flat drawing use as well. HebbianStage.tsx draws it, and
 * hebbianShapes.ts holds the solid things.
 *
 * In a narrow picture everything is turned by a quarter, so that A stands above B and leaves room for the graph.
 */
import { DoubleSide, Matrix4, Mesh, MeshBasicMaterial, Quaternion, Vector3, type Raycaster } from 'three';
import { hebbianStdp, phaseRange } from '../../../data/lessons/index.ts';
import { drift, mix, pulse, ramp, scatter } from '../drawing/motion.ts';
import { createCameraPath, type CameraPose, type Shot, type Spot } from '../stage3d/cameraPath.ts';
import type { TravellingSignal } from '../stage3d/glowMaterials.ts';
import { HEAD_ZONES, inputWay, RECEPTORS, RELEASE_SITES, SIZES, sized, sizeFor, STANDS, standMatrix, type HebbianShapes, type Side, type Stand, type Waiting } from './hebbianShapes.ts';
import { PAIRS, strength, TRAVEL, type Pair } from './stdpModel.ts';
import { receiverFace, senderFace, VESICLE } from './synapseShapes.ts';

type PhaseId = (typeof hebbianStdp.phases)[number]['id'];
type Layout = 'wide' | 'compact';

export const LABEL_IDS = ['sender', 'receiver', 'synapse', 'stronger', 'weaker', 'atFirst'] as const;
export type LabelId = (typeof LABEL_IDS)[number];
/** Labels of the narrow picture. There is no room for the names of the neurons, which carry a large letter anyway. */
export const NARROW_LABELS: readonly LabelId[] = ['synapse', 'stronger', 'weaker', 'atFirst'];

const phases = Object.fromEntries(hebbianStdp.phases.map(({ id }) => [id, phaseRange(hebbianStdp, id)])) as Record<PhaseId, { start: number; end: number }>;

/** Share of the picture's width that the graph covers, with the space beside it. */
export const PANEL_SHARE: Record<Layout, number> = { wide: 0.35, compact: 0.4 };
/** Turn of everything around the line of sight in the narrow picture. */
export const TURN = -Math.PI / 2;

/** What the camera shows in each step. */
const SHOTS: Record<PhaseId, Shot> = {
  hebb: { look: [-1, -0.9, 0], azimuth: -0.16, elevation: 0.08, width: 28, height: 21.5, drift: 0.02 },
  before: { look: [-1.1, -0.2, 0], azimuth: -0.04, elevation: 0.06, width: 22.6, height: 17.4, drift: 0.012 },
  after: { look: [-1.1, -0.2, 0], azimuth: 0.08, elevation: 0.06, width: 22.6, height: 17.4, drift: -0.012 },
  window: { look: [0.8, -0.5, 0], azimuth: -0.02, elevation: 0.07, width: 19, height: 14.6, drift: 0.012 },
  variety: { look: [-1, -0.9, 0], azimuth: 0.1, elevation: 0.1, width: 28, height: 21.5, drift: -0.016 },
};

/** The same steps with A above B. */
const NARROW: Record<PhaseId, Shot> = {
  hebb: { look: [0, 1.2, 0], azimuth: -0.12, elevation: 0.06, width: 21, height: 28, drift: 0.014 },
  before: { look: [0, 1.4, 0], azimuth: -0.04, elevation: 0.05, width: 18, height: 25.5, drift: 0.01 },
  after: { look: [0, 1.4, 0], azimuth: 0.06, elevation: 0.05, width: 18, height: 25.5, drift: -0.01 },
  window: { look: [0.3, 1.1, 0], azimuth: -0.02, elevation: 0.05, width: 11.5, height: 15, drift: 0.01 },
  variety: { look: [0, 1.2, 0], azimuth: 0.08, elevation: 0.08, width: 21, height: 28, drift: -0.012 },
};

const PATHS = { wide: createCameraPath(hebbianStdp.phases, SHOTS), compact: createCameraPath(hebbianStdp.phases, NARROW) };

/** Returns the camera for a moment. The scene stands in what the graph leaves free. */
export function cameraAt(time: number, aspect: number, compact: boolean): CameraPose {
  const layout = compact ? 'compact' : 'wide';
  const taken = PANEL_SHARE[layout];
  return { ...PATHS[layout](time, aspect * (1 - taken)), aside: taken / 2 };
}

/** Size of the synapse at its first strength. */
const FIRST: number = SIZES.first;
/** The size is averaged over some time around each moment, because living matter never changes with a jerk. */
const SMOOTH = Array.from({ length: 41 }, (_, step) => (step - 20) / 20);
const WEIGHTS = SMOOTH.map((offset) => 1 + Math.cos(offset * Math.PI));
const WEIGHT = WEIGHTS.reduce((sum, weight) => sum + weight, 0);

/** Half of that time in seconds. It is longer while the interval sweeps over zero, where the strength turns around at once. */
const smoothing = (time: number) => mix(0.45, 0.95, pulse(time, phases.window.start + 1, phases.variety.start + 1.5, 1.5));

/** Returns how far a thing in the synapse is there, which needs a certain size (0–1). */
export const presence = (size: number, needed: number) => ramp(size, needed, needed + 0.1);

/** Returns how visible the dashed line is that keeps the first size of the synapse, to compare with (0–1). */
export const firstLineAt = (time: number) => pulse(time, phases.before.start + 1.6, phases.variety.start + 1, 0.8);
export const FIRST_SIZE = FIRST;

/** Creates a value that has its own level in each step and changes over softly at the start of a step. */
function perStep(levels: Record<PhaseId, number>, seconds = 1.7): (time: number) => number {
  return (time) =>
    hebbianStdp.phases.reduce((level, { id }) => (id === 'hebb' ? levels.hebb : mix(level, levels[id], ramp(time, phases[id].start, phases[id].start + seconds))), 0);
}

/** How far the front half of bulb and spine has cleared away, to show the inside (0–1). */
export const openness = perStep({ hebb: 0.7, before: 1, after: 1, window: 1, variety: 0.7 });
/** Brightness of the two neurons, and of the synapse. What a step talks about shines, the rest is dimmed. */
const neuronLevel = perStep({ hebb: 0.95, before: 0.72, after: 0.72, window: 0.55, variety: 0.9 });
export const synapseLevel = perStep({ hebb: 0.95, before: 1.1, after: 1.1, window: 1.15, variety: 0.95 });

/** Returns how far the light has spread when the scene opens. */
export const revealAt = (time: number) => mix(2.5, 16, ramp(time, -0.4, 2.4));

/** Whether A fires first in a pair, so that its signal takes part in making B fire. */
const helps = ({ sender, receiver }: Pair) => receiver > sender;

/** Seconds from the arrival in the bulb until the first messengers are on the other side. */
const ACROSS = 0.18;

/** How a signal of A runs: it leaves the body as A fires, and is at the cleft `TRAVEL` seconds later. */
const START = 1.1;
const TAIL = 0.75;

/** Seconds that the light needs from the spine to the body of B. */
const INWARDS = 0.52;

/** Warm light that gathers around a place, in the units of the scene. */
export interface Gathering {
  at: Vector3;
  reach: number;
  strength: number;
}

const way = inputWay();

/** Something small on its way: its place, how large it is compared with its usual size, and how visible. */
export interface Mote {
  x: number;
  y: number;
  z: number;
  size: number;
  strength: number;
}

/** When a docked vesicle has melted into the membrane, and when the next one sets off and has arrived. */
const DOCK = { melted: 0.4, leaves: 0.85, arrived: 1.6 } as const;
/** Distance between the middle of a docked vesicle and the membrane. */
const DOCKED = VESICLE + 0.14;

/** A docked vesicle: `flat` tells how far it has flattened into the membrane. */
export interface Docked extends Mote {
  flat: number;
}

/** Messengers in one vesicle, and their radius. */
export const LOAD = 7;
export const MOLECULE = 0.085;

/** Place of a messenger inside a vesicle, from its middle: one in the middle, the others around it. */
export function insideVesicle(index: number): Spot {
  if (index === 0) return [0.02, 0, 0];
  const angle = (index / (LOAD - 1)) * Math.PI * 2;
  return [Math.cos(angle) * 0.2, Math.sin(angle) * 0.2, index % 2 === 0 ? 0.08 : -0.08];
}

const vesicleHere: Docked = { x: 0, y: 0, z: 0, size: 0, strength: 0, flat: 0 };

/** Subunits around the pore of a receptor. */
export const SUBUNITS = 4;
const [place, turn, tilt, size, axis, FORWARD] = [new Vector3(), new Quaternion(), new Quaternion(), new Vector3(), new Vector3(), new Vector3(0, 0, 1)];

/** What the synapse of a picture goes through. The lesson knows all of it in advance; an experiment adds pairs as it runs. */
export interface HebbianSource {
  /** When A and B fire, in order of time. The array may grow while the picture runs. */
  pairs: readonly Pair[];
  /** Returns the strength of the link at a moment, 1 at first. */
  strength: (time: number) => number;
  /** Half of the time in seconds over which the size is averaged. */
  smoothing: (time: number) => number;
  /** Returns how strongly the signal of a pair shines on its way into B (0–1). */
  effect: (pair: Pair) => number;
  openness: (time: number) => number;
  neuronLevel: (time: number) => number;
  synapseLevel: (time: number) => number;
  firstLineAt: (time: number) => number;
}

/** Everything that the picture asks for at a moment. */
export type HebbianPlay = ReturnType<typeof createHebbianPlay>;

/** Works out from a source what the picture shows at any moment. */
export function createHebbianPlay(source: HebbianSource) {
  const { pairs } = source;

  let latest = { time: NaN, size: FIRST };
  /** Returns how large the synapse is, as a share of that in "Crossing a synapse". It stands for the strength of the link. */
  function sizeAt(time: number): number {
    // Many things ask for the size of the same moment.
    if (latest.time !== time) {
      const half = source.smoothing(time);
      const now = SMOOTH.reduce((sum, offset, item) => sum + source.strength(Math.max(0, time + offset * half)) * WEIGHTS[item]!, 0) / WEIGHT;
      latest = { time, size: Math.min(SIZES.most, Math.max(SIZES.least, FIRST * now ** 0.6)) };
    }
    return latest.size;
  }
  /** Returns the same as a share of the way from the smallest to the largest size, as the growing shapes need it. */
  const growthAt = (time: number) => (sizeAt(time) - SIZES.least) / (SIZES.most - SIZES.least);

  /** Returns how far a receptor is there. More of them fit into the face of a large spine. */
  const receptorPresence = (index: number, time: number) => presence(sizeAt(time), sizeFor(RECEPTORS[index]!, 0.24));
  /** Returns how far a docked vesicle is there. */
  const dockPresence = (site: number, time: number) => presence(sizeAt(time), sizeFor(RELEASE_SITES[site]!, 0.25));

  /** Returns how brightly the body of a neuron flashes because it fires (0–1). */
  function firingAt(side: Side, time: number): number {
    return pairs.reduce((most, pair) => Math.max(most, ramp(time, pair[side] - 0.16, pair[side] + 0.08) * (1 - ramp(time, pair[side] + 0.2, pair[side] + 0.62))), 0);
  }

  /** Returns the brightness of the six zones of a neuron. */
  function levelsAt(side: Side, time: number): number[] {
    const breath = 0.03 * Math.sin(time * 1.6 + (side === 'sender' ? 0 : 2));
    const level = source.neuronLevel(time) * mix(0.35, 1, ramp(time, -0.4, 1.8)) + breath;
    const fired = firingAt(side, time);
    return [level + fired * 0.15, level + fired * 0.25, level + fired * 0.25, level + fired * 0.15, level + fired * 0.15, level];
  }

  /** Returns the signals on the axon of A and in its bulb. `end` is the distance to the cleft. */
  function senderSignals(time: number, end: number): TravellingSignal[] {
    const pace = (end - START) / TRAVEL;
    return pairs.filter(({ sender }) => time > sender && time < sender + TRAVEL + 1).map(({ sender }) => {
      const age = time - sender;
      return { at: START + pace * age, tail: TAIL, strength: ramp(age, 0, 0.18) * (1 - ramp(age, TRAVEL + 0.1, TRAVEL + 0.95)) };
    });
  }

  /** Returns the signal of B on its own axon. `end` is the distance to its farthest terminal. */
  function receiverSignals(time: number, end: number): TravellingSignal[] {
    const seconds = 1.5;
    return pairs.filter(({ receiver }) => time > receiver && time < receiver + seconds + 0.6).map(({ receiver }) => {
      const age = time - receiver;
      return { at: START + ((end - START) / seconds) * age, tail: TAIL, strength: ramp(age, 0, 0.2) * (1 - ramp(age, seconds - 0.1, seconds + 0.6)) };
    });
  }

  /** Returns the light that runs from the spine into the body of B. There it adds up to an impulse, or fades away. */
  function inputLight(time: number, light: Gathering): Gathering {
    light.strength = 0;
    for (const pair of pairs) {
      const age = time - pair.sender - TRAVEL - ACROSS;
      if (age <= 0 || age >= 1.7) continue;
      const share = ramp(age, 0, INWARDS);
      way.getPointAt(share, light.at);
      light.reach = mix(1.3, 2.6, share);
      // It is weaker when A comes too late to have helped.
      light.strength = ramp(age, 0, 0.22) * (1 - ramp(age, INWARDS, 1.7)) * source.effect(pair);
    }
    return light;
  }

  /** Returns the light that stays in the head of the spine for a while after messengers have arrived. */
  function spineLight(time: number, light: Gathering): Gathering {
    const age = releaseAge(time) - ACROSS;
    light.at.set(1.8, 0, 0);
    light.reach = 2.6;
    light.strength = age <= 0 ? 0 : 0.5 * ramp(age, 0, 0.3) * (1 - ramp(age, 0.5, 1.4));
    return light;
  }

  /** Returns the light in the body of a neuron that fires. It spreads as it grows. */
  function bodyLight(side: Side, time: number, light: Gathering): Gathering {
    const { at, scale } = STANDS[side];
    const fired = firingAt(side, time);
    light.at.set(...at);
    light.reach = scale * (0.9 + 0.65 * fired);
    light.strength = fired * 0.62;
    return light;
  }

  /** Returns how long ago the bulb last released messengers, or a negative number before the first time. */
  function releaseAge(time: number): number {
    let age = -1;
    for (const { sender } of pairs) if (sender + TRAVEL <= time) age = time - sender - TRAVEL;
    return age;
  }

  /** Works out where the vesicle at a release site is. It melts into the membrane, and another one takes its place. */
  function dockedAt(site: number, time: number, mote: Docked): Docked {
    const y = RELEASE_SITES[site]!;
    const age = releaseAge(time);
    const face = senderFace(y);
    const there = dockPresence(site, time);
    mote.y = y;
    mote.z = 0;
    if (age < 0 || age >= DOCK.leaves) {
      const come = age < 0 ? 1 : ramp(age, DOCK.leaves, DOCK.arrived);
      mote.x = face - mix(1.35, DOCKED, come);
      mote.size = there * (age < 0 ? 1 : ramp(age, DOCK.leaves, DOCK.leaves + 0.4));
      mote.flat = 0;
    } else {
      const melt = ramp(age, 0, DOCK.melted);
      mote.x = face - DOCKED * (1 - melt);
      mote.size = there;
      mote.flat = melt;
    }
    mote.strength = mote.flat < 0.995 && mote.size > 0.01 ? 1 : 0;
    return mote;
  }

  /** Works out where a messenger of a docked vesicle is: inside it, on its way across the cleft, or in the next vesicle. */
  function moleculeAt(site: number, index: number, time: number, mote: Mote): Mote {
    const age = releaseAge(time);
    const [dx, dy, dz] = insideVesicle(index);
    const y = RELEASE_SITES[site]!;
    if (age < 0 || age >= DOCK.leaves) {
      const { x, size } = dockedAt(site, time, vesicleHere);
      mote.x = x + dx * size;
      mote.y = y + dy * size;
      mote.z = dz * size;
      mote.size = size;
      mote.strength = size;
      return mote;
    }
    const seed = site * LOAD + index;
    const there = dockPresence(site, time);
    const spill = ramp(age, 0.02 + 0.015 * index, 0.42 + 0.03 * index);
    const aside = ramp(age, 0.08, 0.75);
    const wander = drift(seed, time, 0.1 * aside);
    const goalY = y + (scatter(seed + 7) - 0.5) * 1.5;
    mote.x = mix(senderFace(y) - DOCKED + dx * there, mix(0.05, 0.5, scatter(seed + 31)) - 0.03 * goalY * goalY, spill) + wander.x;
    mote.y = mix(y + dy * there, goalY, aside) + wander.y;
    mote.z = mix(dz * there, (scatter(seed + 13) - 0.5) * 1.5, aside);
    mote.size = there;
    mote.strength = there * (1 - ramp(age, 0.5, DOCK.leaves - 0.02));
    return mote;
  }

  /** Works out where a waiting vesicle floats. It is there only while the bulb is large enough. */
  function waitingAt({ at, size: needed }: Waiting, index: number, time: number, mote: Mote): Mote {
    const wander = drift(index + 20, time * 0.7, 0.05);
    mote.x = at[0] + wander.x;
    mote.y = at[1] + wander.y;
    mote.z = at[2];
    mote.size = needed <= SIZES.least ? 1 : presence(sizeAt(time), needed);
    mote.strength = mote.size;
    return mote;
  }

  /** Returns how far the receptors are open while messengers are there (0–1). */
  const receptorOpening = (time: number) => {
    const age = releaseAge(time);
    return age < 0 ? 0 : ramp(age, 0.2, 0.5) * (1 - ramp(age, 0.9, 1.5));
  };

  /** Works out where one subunit of a receptor stands: around the pore, further out while the receptor is open. */
  function subunitAt(index: number, part: number, time: number, matrix: Matrix4): Matrix4 {
    const y = RECEPTORS[index]!;
    const there = Math.max(1e-4, receptorPresence(index, time));
    const open = receptorOpening(time);
    const around = ((part + 0.5) / SUBUNITS) * Math.PI * 2;
    const out = mix(0.17, 0.27, open) * there;
    place.set(receiverFace(y) - 0.14 * there, y + Math.cos(around) * out, Math.sin(around) * out);
    turn.setFromAxisAngle(FORWARD, 0.06 * y);
    tilt.setFromAxisAngle(axis.set(0, -Math.sin(around), Math.cos(around)), -0.16 * open);
    return matrix.compose(place, turn.premultiply(tilt), size.set(1.02 * there, 0.86 * there, 0.86 * there));
  }

  return {
    openness: source.openness, synapseLevel: source.synapseLevel, firstLineAt: source.firstLineAt,
    sizeAt, growthAt, receptorPresence, dockPresence, firingAt, levelsAt, senderSignals, receiverSignals, inputLight, spineLight, bodyLight, releaseAge, dockedAt, moleculeAt, waitingAt, receptorOpening, subunitAt,
  };
}

/** The lesson itself. */
export const lessonPlay = createHebbianPlay({
  pairs: PAIRS, strength, smoothing, openness, neuronLevel, synapseLevel, firstLineAt, effect: (pair) => (helps(pair) ? 0.85 : 0.5),
});
export const {
  sizeAt, growthAt, receptorPresence, dockPresence, firingAt, levelsAt, senderSignals, receiverSignals, inputLight, spineLight, bodyLight, releaseAge, dockedAt, moleculeAt, waitingAt, receptorOpening, subunitAt,
} = lessonPlay;

/** Which side of the picture each label stands on. */
export const SIDES: Record<Layout, Record<LabelId, 'above' | 'below'>> = {
  wide: { sender: 'above', receiver: 'below', synapse: 'below', stronger: 'above', weaker: 'above', atFirst: 'below' },
  compact: { sender: 'above', receiver: 'below', synapse: 'below', stronger: 'above', weaker: 'above', atFirst: 'below' },
};

/** Returns how visible a label is (0–1). Labels wait until the camera is nearly there. */
export function labelStrength(id: LabelId, time: number): number {
  const { hebb, before, after, window, variety } = phases;
  switch (id) {
    case 'sender':
    case 'receiver':
      return pulse(time, id === 'sender' ? 0.6 : 0.9, before.start + 0.2, 0.5);
    case 'synapse':
      return pulse(time, 1.2, before.start + 0.2, 0.5) + ramp(time, variety.start + 1.2, variety.start + 1.7);
    case 'stronger':
      return pulse(time, before.start + 4, before.end + 0.3, 0.5);
    case 'weaker':
      return pulse(time, after.start + 4.4, after.end + 0.3, 0.5);
    case 'atFirst':
      return (pulse(time, hebb.end + 4, before.end + 0.3, 0.5) + pulse(time, after.start + 4.4, after.end + 0.3, 0.5)) * (time < window.start + 1 ? 1 : 0);
  }
}

const [senderPlace, receiverPlace] = [standMatrix(STANDS.sender), standMatrix(STANDS.receiver)];

/** Creates the function that finds the spot each label names at a moment, as the picture shows it. */
export function createLocator(compact: boolean, sizeNow: (time: number) => number = sizeAt): (id: string, time: number) => Spot {
  const point = new Vector3();
  /** Returns a spot on the surface of a cell body, in a direction of the scene. */
  const onBody = ({ at, scale }: Stand, x: number, y: number, z: number): Spot => {
    point.set(x, y, z).normalize().multiplyScalar(scale * 0.9);
    return [point.x + at[0], point.y + at[1], point.z + at[2]];
  };
  const sender = onBody(STANDS.sender, 0.1, 0.72, 0.8);
  const receiver = onBody(STANDS.receiver, -0.1, -0.72, 0.8);
  /** Returns the spot before the quarter turn. */
  const find = (id: LabelId, time: number): Spot => {
    if (id === 'sender') return sender;
    if (id === 'receiver') return receiver;
    const size = sizeNow(time);
    // On the glass of the spine or the bulb, a little inside its edge.
    if (id === 'atFirst') {
      // On the line around the spine if A stands above B: there it is clear of the word "stronger".
      const { x, radius } = compact ? sized('receiver', 1.6, 2.84, FIRST) : sized('sender', -2.1, 3.02, FIRST);
      return [x, compact ? radius : -radius, 0.02];
    }
    const { x, radius } = sized('sender', -3.1, 2.82, size);
    // The word "stronger" names what has been added, outside the dashed line.
    const [across, near] = id === 'synapse' ? [-0.72, 0.45] : id === 'stronger' ? [0.88, 0.2] : [0.72, 0.45];
    return [x, radius * across, radius * near];
  };
  return (id, time) => {
    const [x, y, z] = find(id as LabelId, time);
    return compact ? [y, -x, z] : [x, y, z];
  };
}

const solid = new MeshBasicMaterial({ side: DoubleSide });

/** Returns the name of the thing that a ray meets first, at a moment. */
export function partAtRay(shapes: HebbianShapes, ray: Raycaster, time: number, compact: boolean): 'sender' | 'receiver' | 'synapse' | undefined {
  const growth = growthAt(time);
  const turned = new Matrix4().makeRotationZ(compact ? TURN : 0);
  const things: [name: 'sender' | 'receiver' | 'synapse', mesh: Mesh][] = [];
  for (const side of ['sender', 'receiver'] as const) {
    const cell = new Mesh(shapes.neurons[side].cell, solid);
    cell.matrixWorld.multiplyMatrices(turned, side === 'sender' ? senderPlace : receiverPlace);
    things.push([side, cell]);
    const head = shapes.heads[side].clone();
    const [at, grow] = [head.getAttribute('position'), head.getAttribute('grow')];
    for (let item = 0; item < at.count; item += 1) at.setXYZ(item, at.getX(item) + grow.getX(item) * growth, at.getY(item) + grow.getY(item) * growth, at.getZ(item) + grow.getZ(item) * growth);
    head.computeBoundingSphere();
    const mesh = new Mesh(head, solid);
    mesh.matrixWorld.copy(turned);
    things.push(['synapse', mesh]);
  }
  const [hit] = ray.intersectObjects(things.map(([, mesh]) => mesh));
  if (!hit) return undefined;
  const [name] = things.find(([, mesh]) => mesh === hit.object)!;
  // The neck belongs to the neuron, not to the synapse.
  if (name === 'synapse' && (hit.object as Mesh).geometry.getAttribute('zone').getX(hit.face!.a) < (HEAD_ZONES.neck + HEAD_ZONES.back) / 2) return undefined;
  return name;
}
