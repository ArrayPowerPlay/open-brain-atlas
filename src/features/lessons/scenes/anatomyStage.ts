/**
 * The scene "Parts of a neuron" on a 3D stage, as plain functions of time: the neuron, the camera of each step, the
 * brightness of each part, the signals under way and the labels. AnatomyStage.tsx draws it.
 */
import { DoubleSide, Mesh, MeshBasicMaterial, Vector3, type Raycaster } from 'three';
import { neuronAnatomy, phaseRange } from '../../../data/lessons/index.ts';
import { clamp01, mix, pulse, ramp } from '../drawing/motion.ts';
import { createCameraPath, type Shot, type Spot } from '../stage3d/cameraPath.ts';
import type { TravellingSignal } from '../stage3d/glowMaterials.ts';
import { growNeuron, NUCLEUS, ZONES, type NeuronModel } from '../stage3d/neuronModel.ts';
import { ARRIVALS, DELIVERY, INCOMING, IGNITION, PASSAGE, TRIP, type Stretch } from './anatomyModel.ts';

export type LabelId = keyof typeof neuronAnatomy.labels;
type PhaseId = (typeof neuronAnatomy.phases)[number]['id'];

/** Myelin segments as distances along the axon. The gaps between them are the nodes of Ranvier. */
const SLEEVES = [[2.75, 4.55], [4.97, 6.77], [7.19, 8.99]] as const;

export interface AnatomyModel extends NeuronModel {
  /** The spot that each label names. */
  anchors: Record<LabelId, Spot>;
}

const models = new Map<string, AnatomyModel>();

/** Returns the neuron of this scene, grown on the first call. */
export function anatomyModel(detail: 'full' | 'light'): AnatomyModel {
  const known = models.get(detail);
  if (known) return known;
  const neuron = growNeuron({
    seed: 11,
    detail,
    axon: [[2.4, -0.12, 0.1], [4.6, -0.75, 0.6], [6.8, -0.7, 0.2], [8.8, -0.15, -0.4], [10.3, -0.2, -0.3]],
    sleeves: SLEEVES,
    terminals: 5,
  });
  const { axonAt, dendrites, bulbs, reach } = neuron;
  /** Returns a place in the scene as plain numbers. */
  const spot = ({ x, y, z }: Vector3): Spot => [x, y, z];
  const [first, second] = SLEEVES;
  const upper = bulbs.reduce((best, bulb) => (bulb.y + bulb.z * 0.4 > best.y + best.z * 0.4 ? bulb : best));
  const model: AnatomyModel = {
    ...neuron,
    anchors: {
      dendrites: spot(dendrites[1]![Math.floor(dendrites[1]!.length * 0.62)]!),
      soma: [0.34, -0.72, 0.4],
      nucleus: [NUCLEUS.at[0] - 0.12, NUCLEUS.at[1] + 0.14, NUCLEUS.at[2] + 0.3],
      hillock: spot(axonAt(1.5)),
      axon: spot(axonAt((SLEEVES[2][1] + reach.axon) / 2)),
      myelin: spot(axonAt((second[0] + second[1]) / 2)),
      node: spot(axonAt((first[1] + second[0]) / 2)),
      terminals: spot(upper),
    },
  };
  models.set(detail, model);
  return model;
}

/** What the camera shows in each step. */
const SHOTS: Record<PhaseId, Shot> = {
  overview: { look: [3.9, -0.1, 0], azimuth: -0.28, elevation: 0.16, width: 18.6, height: 9.7, drift: 0.05 },
  dendrites: { look: [-1.2, 0.1, 0], azimuth: -0.5, elevation: 0.12, width: 9, height: 8.6, drift: 0.035 },
  soma: { look: [0.05, 0, 0], azimuth: -0.12, elevation: 0.14, width: 5.2, height: 4.7, drift: 0.045 },
  hillock: { look: [1.45, -0.05, 0], azimuth: 0.16, elevation: 0.16, width: 5, height: 4.2, drift: 0.04 },
  axon: { look: [6.4, -0.35, 0], azimuth: 0.3, elevation: 0.2, width: 13, height: 6.4, drift: 0.03 },
  myelin: { look: [4.9, -0.65, 0.4], azimuth: 0.1, elevation: 0.2, width: 6.2, height: 4, drift: 0.05 },
  terminals: { look: [11.7, 0, -0.1], azimuth: 0.2, elevation: 0.12, width: 6.4, height: 6, drift: 0.04 },
  signal: { look: [3.9, -0.1, 0], azimuth: -0.2, elevation: 0.14, width: 18.6, height: 9.7, drift: 0.03 },
};

/** A narrow picture looks along the neuron from one side, which makes it look shorter and larger. */
const NARROW: Partial<Record<PhaseId, Partial<Shot>>> = {
  overview: { azimuth: -0.62, width: 16 },
  axon: { azimuth: 0.7, width: 10.4 },
  signal: { azimuth: -0.6, width: 16.6, drift: 0.015 },
};

const widePath = createCameraPath(neuronAnatomy.phases, SHOTS);
const narrowPath = createCameraPath(
  neuronAnatomy.phases,
  Object.fromEntries(Object.entries(SHOTS).map(([id, shot]) => [id, { ...shot, ...NARROW[id as PhaseId] }])) as Record<PhaseId, Shot>,
);

/** Returns the camera for a moment. */
export const cameraAt = (time: number, aspect: number, compact: boolean) => (compact ? narrowPath : widePath)(time, aspect);

/** Steps that explain a part, with the zone that lights up. */
const EXPLAINED = [
  ['dendrites', ZONES.dendrites], ['soma', ZONES.soma], ['hillock', ZONES.hillock], ['axon', ZONES.axon], ['myelin', ZONES.myelin], ['terminals', ZONES.terminals],
] as const;

/** How much brighter than normal a part gets while it is explained, on top of the dimmed rest. Large parts need less. */
const GAIN = { dendrites: 1.05, soma: 0.8, hillock: 1.1, axon: 1.1, myelin: 0.55, terminals: 1.1 } as const;

/** Returns how much a part is in the spotlight (0–1). */
function spotlight(phase: PhaseId, time: number): number {
  const { start, end } = phaseRange(neuronAnatomy, phase);
  return pulse(time, start, end + 0.8, 0.8);
}

/** Returns the brightness of every zone: 1 is normal, more for the part that is explained, less for the others. */
export function levelsAt(time: number): number[] {
  const levels = [0, 0, 0, 0, 0, 0];
  const total = Math.min(1, EXPLAINED.reduce((sum, [phase]) => sum + spotlight(phase, time), 0));
  for (const [phase, zone] of EXPLAINED) {
    const { start } = phaseRange(neuronAnatomy, phase);
    // The light breathes slowly, so that the picture stays alive while the text is read.
    const breath = 0.08 * Math.sin((time - start) * 2);
    levels[zone] = mix(1, 0.4, total) + spotlight(phase, time) * (GAIN[phase] + breath);
  }
  // The axon stays in sight inside its myelin, and so do the gaps.
  levels[ZONES.axon]! += 0.45 * spotlight('myelin', time);
  return levels;
}

/** Returns the brightness of the nucleus. */
export const nucleusLevel = (time: number) => 0.62 + 0.3 * spotlight('soma', time);

/** Returns how far the light has spread from the cell body in the opening moments. */
export const revealAt = (time: number) => mix(1.2, 18, ramp(time, -0.4, 2.8));

/** Returns a signal on its way between two distances, or nothing before and after. Its tail follows it out of sight. */
function travel(time: number, { start, end }: Stretch, from: number, to: number, look: { tail: number; stagger?: number }): TravellingSignal[] {
  if (time <= start || time >= end) return [];
  const share = (time - start) / (end - start);
  const { tail, stagger = 0 } = look;
  return [{ at: mix(from, to + stagger + tail * 2, share), tail, stagger, strength: pulse(time, start, end, 0.25) }];
}

/** Returns the signals under way at a moment. */
export function signalsAt(time: number, { reach }: NeuronModel): TravellingSignal[] {
  /** Signals that come in through the dendrites and fade in the cell body. */
  const incoming = (stretch: Stretch) => travel(time, stretch, reach.dendrites - 0.4, -0.2, { tail: 0.55, stagger: 1.6 });
  /** The neuron's own signal, between two distances from the cell body. */
  const outgoing = (stretch: Stretch, from: number, to: number) => travel(time, stretch, from, to, { tail: 0.75 });
  return [
    ...incoming(INCOMING),
    ...incoming(TRIP.dendrites),
    ...outgoing(IGNITION, 1.2, 4),
    ...outgoing(PASSAGE, 1.3, reach.terminals),
    ...outgoing(DELIVERY, reach.axon - 2, reach.terminals),
    ...outgoing(TRIP.axon, 1.2, reach.terminals),
  ];
}

/** Returns the warm light inside the cell body while signals pass through it (0–1). */
export const bodyCharge = (time: number) =>
  Math.max(pulse(time, TRIP.body.start, TRIP.body.end, 0.6), 0.6 * pulse(time, INCOMING.end - 1, INCOMING.end + 0.5, 0.5));

/** Returns the spark at the axon hillock where the neuron's own signal starts (0–1). */
export const sparkAt = (time: number) =>
  Math.max(...[IGNITION.start, TRIP.axon.start].map((start) => pulse(time, start - 0.5, start + 0.6, 0.45)));

/** Returns, for each time the terminals release messengers, how long ago it began, if it is still going on. */
export const releaseAge = (time: number): number | undefined =>
  ARRIVALS.map((start) => time - start).find((age) => age > 0 && age < RELEASE_SECONDS);

/** How long the released messengers stay visible. */
export const RELEASE_SECONDS = 1.7;

/** Returns the visibility of a label (0–1): during its own step, and faintly in the last one, which shows the whole trip. */
export function labelStrength(id: LabelId, time: number): number {
  const phase = id === 'nucleus' ? 'soma' : id === 'node' ? 'myelin' : id;
  const { start, end } = phaseRange(neuronAnatomy, phase);
  // Labels wait until the camera is nearly there, and leave before the next ones come.
  const own = ramp(time, start + 0.9, start + 1.5) * (1 - ramp(time, end - 0.1, end + 0.35));
  const last = phaseRange(neuronAnatomy, 'signal').start;
  const again = id === 'nucleus' || id === 'node' ? 0 : ramp(time, last + 1.6, last + 2.2);
  return clamp01(own + again);
}

const pickable = new MeshBasicMaterial({ side: DoubleSide });

/** Returns the name of the part that a ray meets first. The nucleus lies inside the cell, so it is looked for behind the glass. */
export function partAt(model: AnatomyModel, ray: Raycaster, insideBody: boolean): LabelId | undefined {
  const cell = new Mesh(model.cell, pickable);
  const [hit] = ray.intersectObjects([cell, new Mesh(model.myelin, pickable)]);
  if (!hit?.face) return undefined;
  if (hit.object !== cell) return 'myelin';
  const zone = Math.round(model.cell.getAttribute('zone').getX(hit.face.a));
  if (insideBody && zone === ZONES.soma) {
    const missed = ray.ray.distanceToPoint(new Vector3(...NUCLEUS.at));
    return missed < NUCLEUS.radius ? 'nucleus' : 'soma';
  }
  if (zone === ZONES.axon) {
    const along = model.cell.getAttribute('along').getX(hit.face.a);
    return along > SLEEVES[0][1] - 0.2 && along < SLEEVES[2][0] + 0.2 ? 'node' : 'axon';
  }
  return (['dendrites', 'soma', 'hillock', 'axon', 'terminals'] as const)[zone];
}
