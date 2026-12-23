/**
 * The scene "Crossing a synapse" on a 3D stage, as plain functions of time: the camera of each step, the brightness of
 * each cell, where every vesicle, molecule, ion and protein is, and the labels. SynapseStage.tsx draws it, and
 * synapseShapes.ts holds the solid things. The moments themselves are shared with the flat drawing, see synapseModel.ts.
 */
import { DoubleSide, Matrix4, Mesh, MeshBasicMaterial, Quaternion, Vector3, type Raycaster } from 'three';
import { phaseRange, synapse } from '../../../data/lessons/index.ts';
import { clamp01, drift, mix, pulse, ramp, scatter } from '../drawing/motion.ts';
import { createCameraPath, type Shot, type Spot } from '../stage3d/cameraPath.ts';
import type { TravellingSignal } from '../stage3d/glowMaterials.ts';
import {
  CALCIUM_DEPARTURES, CALCIUM_OPENS, CALCIUM_SECONDS, CLEARING, CLEARING_SECONDS, DOCKING, DOCKING_SECONDS, IMPULSE, LETTING_GO,
  RECEPTORS_OPEN, RELEASE_TIMES, SODIUM_DEPARTURES, SODIUM_ROUTES, SODIUM_SECONDS,
} from './synapseModel.ts';
import {
  ASTROCYTE, CALCIUM_CHANNELS, RECEPTORS, receiverFace, RELEASE_SITES, senderFace, TRANSPORTERS, VESICLE, type SynapseShapes,
} from './synapseShapes.ts';

export type LabelId = keyof typeof synapse.labels;
type PhaseId = (typeof synapse.phases)[number]['id'];

const phases = Object.fromEntries(synapse.phases.map(({ id }) => [id, phaseRange(synapse, id)])) as Record<PhaseId, { start: number; end: number }>;

/** What the camera shows in each step. */
const SHOTS: Record<PhaseId, Shot> = {
  arrival: { look: [-1.1, 0.75, 0], azimuth: -0.3, elevation: 0.16, width: 20, height: 11.2, drift: 0.035 },
  calcium: { look: [-1, 0, 0], azimuth: -0.12, elevation: 0.09, width: 9, height: 5.7, drift: 0.02 },
  release: { look: [-0.55, 0.05, 0], azimuth: 0.02, elevation: 0.1, width: 8.4, height: 5.2, drift: 0.018 },
  binding: { look: [0.25, 0.05, 0], azimuth: 0.02, elevation: 0.08, width: 8, height: 4.9, drift: -0.02 },
  response: { look: [1.5, 0, 0], azimuth: -0.12, elevation: 0.12, width: 11, height: 6.2, drift: -0.02 },
  cleanup: { look: [0.5, 1.15, -0.3], azimuth: -0.1, elevation: 0.12, width: 14, height: 8.9, drift: -0.022 },
};

/** A narrow picture comes closer, and looks more from the side where that shows more. */
const NARROW: Partial<Record<PhaseId, Partial<Shot>>> = {
  arrival: { look: [-0.9, 0.4, 0], azimuth: -0.3, width: 13.4 },
  calcium: { look: [-0.75, 0, 0], width: 6.6 },
  release: { look: [-0.45, 0.05, 0], width: 6.4 },
  binding: { look: [0.05, 0.05, 0], width: 6.2 },
  response: { look: [1, 0, 0], width: 7.6 },
  cleanup: { look: [0.9, 1.15, -0.3], width: 10 },
};

const widePath = createCameraPath(synapse.phases, SHOTS);
const narrowPath = createCameraPath(
  synapse.phases,
  Object.fromEntries(Object.entries(SHOTS).map(([id, shot]) => [id, { ...shot, ...NARROW[id as PhaseId] }])) as Record<PhaseId, Shot>,
);

/** Returns the camera for a moment. */
export const cameraAt = (time: number, aspect: number, compact: boolean) => (compact ? narrowPath : widePath)(time, aspect);

/** Creates a value that has its own level in each step and changes over softly at the start of a step. */
function perStep(levels: Record<PhaseId, number>, seconds = 1.7): (time: number) => number {
  return (time) =>
    synapse.phases.reduce((level, { id }) => (id === 'arrival' ? levels.arrival : mix(level, levels[id], ramp(time, phases[id].start, phases[id].start + seconds))), 0);
}

/** How far the front half of the two cells has cleared away, to show the inside (0–1). */
export const openness = perStep({ arrival: 0.35, calcium: 1, release: 1, binding: 1, response: 0.9, cleanup: 0.75 });

/** Brightness of the cells and of each kind of protein. What a step talks about shines, the rest is dimmed. */
export const levels = {
  sender: perStep({ arrival: 1.15, calcium: 1, release: 1, binding: 0.62, response: 0.42, cleanup: 0.95 }),
  receiver: perStep({ arrival: 0.9, calcium: 0.6, release: 0.62, binding: 0.95, response: 1.15, cleanup: 0.75 }),
  astrocyte: perStep({ arrival: 0.6, calcium: 0.4, release: 0.35, binding: 0.35, response: 0.35, cleanup: 1.3 }),
  calciumChannel: perStep({ arrival: 0.8, calcium: 1.35, release: 0.85, binding: 0.7, response: 0.6, cleanup: 0.75 }),
  receptor: perStep({ arrival: 0.9, calcium: 0.85, release: 0.9, binding: 1.3, response: 1.35, cleanup: 0.8 }),
  reuptake: perStep({ arrival: 0.75, calcium: 0.65, release: 0.65, binding: 0.6, response: 0.5, cleanup: 1.4 }),
  /** Vesicles waiting inside the bulb. */
  reserve: perStep({ arrival: 0.6, calcium: 0.75, release: 1, binding: 0.5, response: 0.4, cleanup: 0.85 }),
};

/** Returns how far the light has spread from the cleft in the opening moments. */
export const revealAt = (time: number) => mix(1.5, 24, ramp(time, -0.4, 3));

/** Returns the impulse on its way down the axon. In the wide bulb it grows softer, so that the vesicles stay visible. */
export function impulseAt(time: number): TravellingSignal[] {
  if (time <= IMPULSE.start || time >= IMPULSE.end + 1.6) return [];
  const speed = 13.5 / (IMPULSE.end - IMPULSE.start);
  return [{ at: -14.5 + (time - IMPULSE.start) * speed, tail: 1.5, strength: pulse(time, IMPULSE.start, IMPULSE.end + 1.6, 0.8) * mix(1, 0.6, ramp(time, IMPULSE.end - 1.3, IMPULSE.end - 0.2)) }];
}

/** Returns the warm light that spreads through the spine once Na⁺ has come in. It is weak: one input alone is a nudge. */
export function responseAt(time: number): TravellingSignal[] {
  const [start, end] = [SODIUM_DEPARTURES[0]! + 0.7, phases.cleanup.start + 2.2];
  if (time <= start || time >= end) return [];
  return [{ at: mix(0.4, 8.5, ramp(time, start, end)), tail: 2.6, strength: 0.62 * pulse(time, start, end, 1.5) }];
}

/** Returns the warm light inside the bulb after the impulse has arrived, and inside the spine while Na⁺ comes in (0–1). */
export const senderCharge = (time: number) => pulse(time, IMPULSE.end - 1.1, CALCIUM_OPENS + 1.4, 1.2);
export const receiverCharge = (time: number) => pulse(time, SODIUM_DEPARTURES[0]! + 0.7, phases.cleanup.start + 2.4, 1.4);

/** Returns how far the calcium channels are open (0–1). */
export const calciumOpening = (time: number) => ramp(time, CALCIUM_OPENS, CALCIUM_OPENS + 0.6) * (1 - ramp(time, phases.release.start, phases.release.start + 0.8));
/** Returns how far a receptor is open (0–1). */
export const receptorOpening = (receptor: number, time: number) =>
  ramp(time, RECEPTORS_OPEN + receptor * 0.15, RECEPTORS_OPEN + 0.7 + receptor * 0.15) * (1 - ramp(time, LETTING_GO, LETTING_GO + 0.8));
/** Returns how active the transporters are (0–1). */
export const reuptakeOpening = (time: number) => ramp(time, LETTING_GO + 0.4, LETTING_GO + 1) * (1 - ramp(time, phases.cleanup.end - 0.7, phases.cleanup.end));

/** The cut through a docked vesicle: part of a circle, closed at first and then opening towards the cleft. */
export interface Pocket {
  /** Middle of the circle and its radius. */
  x: number;
  radius: number;
  /** Half the angle that is left of the circle: π while it is closed. */
  spread: number;
  /** Half the width of the opening in the membrane. */
  mouth: number;
  /** How deep the pocket still is. */
  depth: number;
  strength: number;
}

/** Works out the state of a docked vesicle. It moves to the membrane, melts into it, opens and flattens out. */
export function pocketAt(site: number, time: number, pocket: Pocket): Pocket {
  const face = senderFace(RELEASE_SITES[site]!);
  const fusion = RELEASE_TIMES[site]!;
  const open = ramp(time, fusion, fusion + 1.5);
  pocket.strength = 1 - ramp(time, fusion + 0.85, fusion + 1.45);
  pocket.depth = Math.max(0.004, VESICLE * 2 * (1 - open));
  pocket.mouth = 0.62 * open;
  if (open <= 0) {
    pocket.radius = VESICLE;
    pocket.spread = Math.PI;
    pocket.x = face - mix(0.76, VESICLE, ramp(time, fusion - 1.2, fusion));
  } else {
    // The circle through both edges of the mouth and the deepest point.
    const { mouth, depth } = pocket;
    pocket.radius = (mouth * mouth + depth * depth) / (2 * depth);
    const half = Math.asin(Math.min(1, mouth / pocket.radius));
    pocket.spread = depth > pocket.radius ? Math.PI - half : half;
    pocket.x = face - depth + pocket.radius;
  }
  return pocket;
}

/** Something small on its way: its place and how visible it is. */
export interface Mote {
  x: number;
  y: number;
  z: number;
  strength: number;
}

/** Molecules in one docked vesicle. */
export const LOAD = 7;
/** Radius of a molecule. */
export const MOLECULE = 0.075;
/** The molecule that the label follows: it leaves the first vesicle and stays in the cleft until the end. */
export const LABELLED = { site: 1, index: 5 } as const;

/** Place of a molecule inside a vesicle, from its centre: one in the middle, the others around it. */
export function insideVesicle(index: number, count = LOAD): Spot {
  if (index === 0) return [0.02, 0, 0];
  const angle = (index / (count - 1)) * Math.PI * 2;
  return [Math.cos(angle) * 0.2, Math.sin(angle) * 0.2, index % 2 === 0 ? 0.08 : -0.08];
}

const pocketHere: Pocket = { x: 0, radius: 0, spread: 0, mouth: 0, depth: 0, strength: 0 };

/** Works out where a released molecule is: out of its vesicle, wandering in the cleft, perhaps on a receptor, and cleared away. */
export function moleculeAt(site: number, index: number, time: number, mote: Mote): Mote {
  const seed = site * LOAD + index;
  const home = RELEASE_SITES[site]!;
  const pocket = pocketAt(site, time, pocketHere);
  const flat = pocket.depth / (VESICLE * 2);
  const [dx, dy, dz] = insideVesicle(index);
  const face = senderFace(home);
  const middle = pocket.mouth > 0 ? face - pocket.depth / 2 : pocket.x;

  // Out through the mouth first, then sideways into the cleft, where it is pushed around at random.
  const leaves = RELEASE_TIMES[site]! + 0.25 + index * 0.12;
  const spill = ramp(time, leaves, leaves + 1.7);
  const spreadOut = ramp(time, leaves + 0.3, leaves + 2.3);
  const wander = drift(seed, time, 0.13);
  const aside = drift(seed + 50, time * 0.9, 0.16);
  const cloudY = home + (scatter(seed + 7) - 0.5) * 1.3;
  const cloudX = mix(-0.46, 0, scatter(seed + 31)) - 0.03 * cloudY * cloudY;
  const cloudZ = (scatter(seed + 13) - 0.5) * 1.7;
  let x = mix(middle + dx * flat, cloudX + wander.x, spill);
  let y = mix(home + dy * flat, cloudY + wander.y, spreadOut);
  let z = mix(dz * flat, cloudZ + aside.x, spreadOut);

  // Two of each vesicle's molecules find a receptor and hold on to it, one on each side of its pore.
  if (index < 2) {
    const receptor = RECEPTORS[site]!;
    const set = DOCKING[site]![index]!;
    const bound = ramp(time, set, set + DOCKING_SECONDS) * (1 - ramp(time, LETTING_GO, LETTING_GO + 0.9));
    const side = index === 0 ? -1 : 1;
    x = mix(x, receiverFace(receptor) - 0.62, bound);
    y = mix(y, receptor + side * (0.14 + 0.14 * receptorOpening(site, time)), bound);
    z = mix(z, 0.2, bound);
  }

  // Finally back into the bulb through a transporter, or into the foot of the astrocyte.
  const leaving = mix(CLEARING.start, CLEARING.end, scatter(seed + 90));
  if (time > leaving) {
    const approach = ramp(time, leaving, leaving + CLEARING_SECONDS * 0.62);
    const enter = ramp(time, leaving + CLEARING_SECONDS * 0.42, leaving + CLEARING_SECONDS);
    if (site === 2 && index % 2 === 0) {
      const [footX, footY, footZ] = ASTROCYTE.foot;
      x = mix(x, footX, approach);
      z = mix(z, footZ + 0.1, approach);
      y = mix(mix(y, 2.7, approach), footY + 0.2, enter);
    } else {
      const door = TRANSPORTERS[site === 2 ? 1 : site === 0 ? 0 : index % 2]!;
      x = mix(mix(x, senderFace(door) + 0.55, approach), senderFace(door) - 0.75, enter);
      y = mix(y, door, approach);
      z = mix(z, 0, approach);
    }
  }
  mote.x = x;
  mote.y = y;
  mote.z = z;
  mote.strength = 1 - ramp(time, leaving + CLEARING_SECONDS - 0.45, leaving + CLEARING_SECONDS);
  return mote;
}

/** A way through a protein: from where an ion waits, in front of the pore, straight through it, to where it ends up. */
interface Passage {
  wait: Spot;
  /** Height of the pore. */
  pore: number;
  /** Where along x the ion turns into the pore, and where it has left it. */
  before: number;
  after: number;
  goal: Spot;
}

/** Places an ion on its way through a pore. `share` runs from 0 to 1 at an even pace. */
function pass({ wait, pore, before, after, goal }: Passage, share: number, mote: Mote): Mote {
  const align = ramp(share, 0, 0.42);
  const cross = ramp(share, 0.24, 0.86);
  const leave = ramp(share, 0.64, 1);
  mote.x = mix(mix(wait[0], before, align), after, cross) + (goal[0] - after) * leave;
  mote.y = mix(mix(wait[1], pore, align), goal[1], leave);
  mote.z = mix(mix(wait[2], 0.02, align), goal[2], leave);
  return mote;
}

/** The ways of the six Ca²⁺: three through each channel. The first ones go deepest. */
const CALCIUM_WAYS: readonly Passage[] = Array.from({ length: 6 }, (_, index) => {
  const side = index % 2 === 0 ? -1 : 1;
  const row = Math.floor(index / 2);
  const pore = CALCIUM_CHANNELS[index % 2]!;
  const face = senderFace(pore);
  const [waitX, waitY] = ([[-0.2, 0.34], [0, 0.92], [-0.3, 1.5]] as const)[row]!;
  const [goalX, goalY] = ([[-1.86, 0.16], [-1.3, -0.14], [-0.76, 0.1]] as const)[row]!;
  return { wait: [waitX, side * waitY, 0.3], pore, before: face + 0.7, after: face - 0.72, goal: [face + goalX, pore + side * goalY, 0.3] };
});

/** Works out where a calcium ion is. */
export function calciumAt(index: number, time: number, mote: Mote): Mote {
  pass(CALCIUM_WAYS[index]!, clamp01((time - CALCIUM_DEPARTURES[index]!) / CALCIUM_SECONDS), mote);
  // It trembles while it waits and once it is inside, but not inside the narrow pore.
  const calm = 1 - pulse(time, CALCIUM_DEPARTURES[index]!, CALCIUM_DEPARTURES[index]! + CALCIUM_SECONDS, 0.5);
  const wander = drift(index + 60, time, 0.045 * calm);
  mote.x += wander.x;
  mote.y += wander.y;
  mote.strength = ramp(time, phases.calcium.start + 0.6, phases.calcium.start + 1.3) * (1 - ramp(time, phases.release.end - 1.3, phases.release.end));
  return mote;
}

/** The ways of the six Na⁺ through the receptors. */
const SODIUM_WAYS: readonly Passage[] = SODIUM_ROUTES.map((receptor, index) => {
  const pore = RECEPTORS[receptor]!;
  const face = receiverFace(pore);
  const side = SODIUM_ROUTES.indexOf(receptor) < index ? 1 : -1;
  return { wait: [face - (side > 0 ? 1.14 : 1.02), pore + side * 0.42, 0.3], pore, before: face - 0.82, after: face + 0.72, goal: [face + (side > 0 ? 0.95 : 1.3), pore + side * 0.3, 0.3] };
});

/** Works out where a sodium ion is. */
export function sodiumAt(index: number, time: number, mote: Mote): Mote {
  pass(SODIUM_WAYS[index]!, clamp01((time - SODIUM_DEPARTURES[index]!) / SODIUM_SECONDS), mote);
  const calm = 1 - pulse(time, SODIUM_DEPARTURES[index]!, SODIUM_DEPARTURES[index]! + SODIUM_SECONDS, 0.5);
  const wander = drift(index + 80, time, 0.04 * calm);
  mote.x += wander.x;
  mote.y += wander.y;
  mote.strength = ramp(time, phases.response.start + 0.2, phases.response.start + 0.9) * (1 - ramp(time, phases.cleanup.start + 0.5, phases.cleanup.start + 1.8));
  return mote;
}

/** Works out where a waiting vesicle floats. */
export function reserveAt(home: Spot, index: number, time: number, mote: Mote): Mote {
  const wander = drift(index + 20, time * 0.7, 0.05);
  mote.x = home[0] + wander.x;
  mote.y = home[1] + wander.y;
  mote.z = home[2];
  mote.strength = 1;
  return mote;
}

export type ProteinKind = 'calciumChannel' | 'receptor' | 'reuptake';

/** Where the proteins of each kind sit, and how their subunits stand. */
export const PROTEINS: Record<ProteinKind, { at: readonly number[]; face: (y: number) => number; shift: number; length: number; width: number; closed: number; open: number; headLeft: boolean }> = {
  calciumChannel: { at: CALCIUM_CHANNELS, face: senderFace, shift: 0.02, length: 0.9, width: 1, closed: 0.19, open: 0.35, headLeft: false },
  receptor: { at: RECEPTORS, face: receiverFace, shift: -0.14, length: 1.08, width: 1.08, closed: 0.2, open: 0.37, headLeft: true },
  reuptake: { at: TRANSPORTERS, face: senderFace, shift: 0.02, length: 0.72, width: 0.86, closed: 0.17, open: 0.25, headLeft: false },
};
/** Subunits around the pore of every protein. */
export const SUBUNITS = 4;

/** Returns how far a protein is open (0–1). */
export const openingOf = (kind: ProteinKind, index: number, time: number) =>
  kind === 'calciumChannel' ? calciumOpening(time) : kind === 'receptor' ? receptorOpening(index, time) : reuptakeOpening(time);

const place = new Vector3();
const turn = new Quaternion();
const size = new Vector3();
const [FORWARD, axis, tilt] = [new Vector3(0, 0, 1), new Vector3(), new Quaternion()];

/** Works out where one subunit of a protein stands: around the pore, further out while the protein is open. */
export function subunitAt(kind: ProteinKind, index: number, part: number, open: number, matrix: Matrix4): Matrix4 {
  const { at, face, shift, length, width, closed, open: wide, headLeft } = PROTEINS[kind];
  const y = at[index]!;
  const around = ((part + 0.5) / SUBUNITS) * Math.PI * 2;
  const out = mix(closed, wide, open);
  // The membrane is slightly curved, and the protein stands upright in it.
  const lean = 0.06 * y;
  place.set(face(y) + shift, y + Math.cos(around) * out, Math.sin(around) * out);
  turn.setFromAxisAngle(FORWARD, (headLeft ? 0 : Math.PI) + lean);
  // Opening also spreads the heads a little more than the rest.
  tilt.setFromAxisAngle(axis.set(0, -Math.sin(around), Math.cos(around)), (headLeft ? -1 : 1) * 0.16 * open);
  turn.premultiply(tilt);
  return matrix.compose(place, turn, size.set(length, width, width));
}

/** Which side of the picture each label stands on. */
export const SIDES: Record<LabelId, 'above' | 'below'> = {
  terminal: 'above', nextNeuron: 'below', cleft: 'below', calciumChannel: 'above', vesicle: 'above', transmitter: 'below', receptor: 'above', reuptake: 'above', astrocyte: 'above',
};

/** When each label can be seen. */
const LABEL_TIMES: Record<LabelId, readonly [start: number, end: number]> = {
  terminal: [-1, phases.arrival.end - 0.1],
  nextNeuron: [-1, phases.cleanup.end + 1],
  cleft: [-1, phases.arrival.end - 0.1],
  calciumChannel: [phases.calcium.start + 1, phases.calcium.end - 0.2],
  vesicle: [phases.release.start + 0.7, phases.binding.start],
  transmitter: [phases.release.start + 4, phases.response.start - 0.1],
  receptor: [phases.binding.start + 1, SODIUM_DEPARTURES[4]! + 0.1],
  reuptake: [phases.cleanup.start + 1.9, phases.cleanup.end + 1],
  astrocyte: [phases.cleanup.start + 1.9, phases.cleanup.end + 1],
};

/** Returns how visible a label is (0–1). */
export function labelStrength(id: LabelId, time: number): number {
  const [start, end] = LABEL_TIMES[id];
  const seen = ramp(time, start, start + 0.6) * (1 - ramp(time, end - 0.3, end + 0.2));
  // The next neuron would only be in the way while the camera looks into the bulb and the cleft.
  if (id !== 'nextNeuron') return seen;
  return 1 - ramp(time, phases.arrival.end - 0.4, phases.arrival.end + 0.1) + ramp(time, phases.response.start + 0.3, phases.response.start + 0.9);
}

/** The waiting vesicle that carries the label: the one nearest to the viewer in the upper half. */
const labelledVesicle = ({ reserve }: SynapseShapes) =>
  reserve.reduce((best, [x, y, z], index) => {
    const value = ([vx, vy, vz]: Spot) => vz * 1.2 + Math.min(vy, 1) * 0.8 + vx * 0.6;
    return value([x, y, z]) > value(reserve[best]!) ? index : best;
  }, 0);

const spotMote: Mote = { x: 0, y: 0, z: 0, strength: 0 };
const spotMatrix = new Matrix4();
const spotPoint = new Vector3();

/** The subunit that each protein label points at, one on the side of the viewer, and how far along it: ±0.5 are its ends. */
const LABELLED_SUBUNITS: Record<ProteinKind, { index: number; part: number; share: number }> = {
  calciumChannel: { index: 1, part: 0, share: 0.24 },
  receptor: { index: 2, part: 0, share: -0.2 },
  reuptake: { index: 1, part: 0, share: -0.2 },
};

/** Creates the function that finds the spot each label names at a moment. */
export function createLocator(shapes: SynapseShapes): (id: string, time: number) => Spot {
  const vesicle = labelledVesicle(shapes);
  const fixed: Partial<Record<LabelId, Spot>> = {
    terminal: [-3.3, 1.7, 2.1],
    nextNeuron: [3.3, 0, 0.3],
    cleft: [-0.1, -1.3, 0.05],
    astrocyte: [1.2, 4.22, -0.42],
  };
  return (id, time) => {
    if (id in LABELLED_SUBUNITS) {
      const kind = id as ProteinKind;
      const { index, part, share } = LABELLED_SUBUNITS[kind];
      const { x, y, z } = spotPoint.set(share, 0, 0).applyMatrix4(subunitAt(kind, index, part, openingOf(kind, index, time), spotMatrix));
      return [x, y, z + 0.08];
    }
    if (id === 'transmitter') moleculeAt(LABELLED.site, LABELLED.index, time, spotMote);
    else if (id === 'vesicle') reserveAt(shapes.reserve[vesicle]!, vesicle, time, spotMote);
    else return fixed[id as LabelId]!;
    return [spotMote.x, spotMote.y, spotMote.z];
  };
}

const outside = new MeshBasicMaterial();
const solid = new MeshBasicMaterial({ side: DoubleSide });

/**
 * Returns the name of the thing that a ray meets first. With `through`, it looks past the glass of the cells, as the
 * viewer does, to the small things in and between them.
 */
export function partAt(shapes: SynapseShapes, ray: Raycaster, time: number, through: boolean): LabelId | 'ion' | undefined {
  if (through) {
    const found: { id: LabelId | 'ion'; distance: number }[] = [];
    /** Notes a ball if the ray passes through it. */
    const ball = (id: LabelId | 'ion', at: Vector3, radius: number) => {
      if (ray.ray.distanceToPoint(at) < radius) found.push({ id, distance: at.distanceTo(ray.ray.origin) });
    };
    const mote: Mote = { x: 0, y: 0, z: 0, strength: 0 };
    const at = new Vector3();
    /** Notes a small thing while it can be seen. */
    const note = (id: LabelId | 'ion', { x, y, z, strength }: Mote, radius: number) => strength > 0.3 && ball(id, at.set(x, y, z), radius);
    shapes.reserve.forEach((home, index) => note('vesicle', reserveAt(home, index, time, mote), VESICLE));
    for (const site of RELEASE_SITES.keys()) for (let index = 0; index < LOAD; index += 1) note('transmitter', moleculeAt(site, index, time, mote), MOLECULE);
    for (let index = 0; index < 6; index += 1) {
      note('ion', calciumAt(index, time, mote), 0.2);
      note('ion', sodiumAt(index, time, mote), 0.2);
    }
    const matrix = new Matrix4();
    for (const kind of Object.keys(PROTEINS) as ProteinKind[]) {
      PROTEINS[kind].at.forEach((_, index) => {
        for (let part = 0; part < SUBUNITS; part += 1) {
          subunitAt(kind, index, part, openingOf(kind, index, time), matrix);
          for (const share of [-0.36, -0.2, -0.04, 0.12, 0.28]) ball(kind, at.set(share, 0, 0).applyMatrix4(matrix), 0.1);
        }
      });
    }
    // Ions and molecules are drawn before the proteins, so a protein always covers them.
    const proteins = found.filter(({ id }) => id in PROTEINS);
    return (proteins.length > 0 ? proteins : found).sort((a, b) => a.distance - b.distance)[0]?.id;
  }
  const [hit] = ray.intersectObjects([new Mesh(shapes.sender, outside), new Mesh(shapes.receiver, outside), new Mesh(shapes.astrocyte, solid)]);
  if (hit) return hit.object instanceof Mesh && hit.object.geometry === shapes.sender ? 'terminal' : (hit.object as Mesh).geometry === shapes.receiver ? 'nextNeuron' : 'astrocyte';
  // Neither cell is hit: between them lies the cleft.
  const t = -ray.ray.origin.z / ray.ray.direction.z;
  const { x, y } = ray.ray.at(t, new Vector3());
  return Math.abs(y) < 2.4 && x > senderFace(y) && x < receiverFace(y) ? 'cleft' : undefined;
}

/** Labels of things that are seen through the glass of a cell, or that are small and lie in the cleft. */
export const SMALL: readonly LabelId[] = ['calciumChannel', 'vesicle', 'transmitter', 'receptor', 'reuptake'];

