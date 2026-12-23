/**
 * The scene "Myelin and jumping signals" on a 3D stage, as plain functions of time: two axons, the cell that wraps one of
 * them, the Na⁺ channels, the camera, the signals and the labels. MyelinStage.tsx draws it. Where the signals are when
 * comes from myelinModel.ts, which the flat drawing uses as well.
 */
import { DoubleSide, Mesh, MeshBasicMaterial, Vector3, type BufferGeometry, type Raycaster } from 'three';
import { myelin, phaseRange } from '../../../data/lessons/index.ts';
import { clamp01, ease, keyframes, mix, pulse, ramp, scatter } from '../drawing/motion.ts';
import { createCameraPath, type CameraPose, type Shot, type Spot } from '../stage3d/cameraPath.ts';
import { around, growFibre, growWrappingCell, type Detail, type Fibre } from '../stage3d/fibreModel.ts';
import type { TravellingSignal } from '../stage3d/glowMaterials.ts';
import { ZONES } from '../stage3d/neuronModel.ts';
import { arrived, NODE_COUNT, position, RACE_LAUNCH, RUNS, sincePassing, strengthAt, type Axon } from './myelinModel.ts';

/** The labels; the word for an arrival appears once per axon. */
export type LabelId = Exclude<keyof typeof myelin.labels, 'arrived'> | 'arrivedBare' | 'arrivedWrapped';

/** Both axons are equally thick. */
const RADIUS = 0.26;
/** How far the myelin reaches from the middle of its axon. */
const SHEATH = 0.56;
/** The signals run between these two distances along both axons. In the myelinated one there is a node at each. */
const COURSE = { from: -6.25, to: 6.25 } as const;
const STEP = (COURSE.to - COURSE.from) / (NODE_COUNT - 1);
/** Width of a node of Ranvier. */
const GAP = 0.46;
/** Groups of channels along the bare axon. */
const BARE_SITES = 21;
/** Distance between two noted places in the middle of an axon. */
const MIDDLE_STEP = 0.1;
/** Which piece of myelin the drawn cell wraps, counted from the left. */
const WRAPPED_PIECE = 3;

/** Returns the distance along an axon that lies the given share of the course from its start. */
export const along = (place: number) => mix(COURSE.from, COURSE.to, place);

/** One Na⁺ channel: which axon and which place on the course it belongs to, its spot in the membrane, and the way out. */
export interface ChannelSpot {
  axon: Axon;
  place: number;
  at: Vector3;
  outward: Vector3;
}

export interface MyelinModel {
  axons: Record<Axon, Fibre>;
  /** The cell that makes the myelin, where its body is and how large. */
  glia: { shape: BufferGeometry; at: Spot; size: number };
  channels: ChannelSpot[];
  /** The middle of each axon at each group of channels, where light flashes when they open. */
  sites: { axon: Axon; place: number; at: Spot }[];
  /** The middle of each axon at even steps along the course and a little beyond, as x, y, z one after the other. */
  middles: Record<Axon, Float32Array>;
  /** The spot that each label names. */
  anchors: Record<LabelId, Spot>;
}

/** Returns a place in the scene as plain numbers. */
const spot = ({ x, y, z }: Vector3): Spot => [x, y, z];

/** Places channels around an axon in rings. */
function placeChannels(axon: Axon, { axonAt }: Fibre, place: number, rings: readonly number[], count: number): ChannelSpot[] {
  return rings.flatMap((offset, ring) => {
    const way = along(place) + offset;
    const { up, front } = around(axonAt, way);
    return Array.from({ length: count }, (_, item) => {
      // One channel of every first ring faces up and towards the viewer; the next ring fills the gaps.
      const angle = 0.55 + ((item + ring / 2) / count) * Math.PI * 2;
      const outward = up.clone().multiplyScalar(Math.cos(angle)).addScaledVector(front, Math.sin(angle));
      return { axon, place, outward, at: axonAt(way).addScaledVector(outward, RADIUS) };
    });
  });
}

const models = new Map<Detail, MyelinModel>();

/** Returns the shapes of this scene, grown on the first call. */
export function myelinModel(detail: Detail): MyelinModel {
  const known = models.get(detail);
  if (known) return known;
  const start = -15;
  const bare = growFibre({
    seed: 4, detail, start, radius: RADIUS, terminals: 3,
    line: [[start, 1.5, -1.2], [-10, 1.65, -0.7], [-5, 2, -0.2], [0, 1.75, 0], [4, 1.5, -0.2], [6.8, 1.75, -0.3]],
  });
  const nodes = Array.from({ length: NODE_COUNT }, (_, index) => along(index / (NODE_COUNT - 1)));
  // The first piece covers what lies before the first node, so the axon does not seem to begin there.
  const spans = nodes.map((node, index) => [index === 0 ? start + 2 : nodes[index - 1]! + GAP / 2, node - GAP / 2] as const);
  const wrapped = growFibre({
    seed: 9, detail, start, radius: RADIUS, terminals: 3, sheaths: { spans, radius: SHEATH },
    line: [[start, -0.6, 1.2], [-10, -0.95, 0.8], [-5, -1.3, 0.4], [0, -1.05, 0.2], [4, -0.95, 0.3], [6.8, -1.25, 0.3]],
  });
  const [from, to] = spans[WRAPPED_PIECE]!;
  const glia = { at: [1.9, -3.05, -1.3], size: 0.6 } as const;
  const shape = growWrappingCell({
    seed: 3, detail, ...glia,
    wraps: { axonAt: wrapped.axonAt, from: mix(from, to, 0.36), to: mix(from, to, 0.7), radius: SHEATH },
    others: [[-0.9, -0.35, -0.5], [0.95, 0.05, -0.5], [0.5, -0.85, 0.1], [-0.5, -0.8, 0.35], [0.35, 0.55, -0.9]],
  });

  const light = detail === 'light';
  const sites = [
    ...Array.from({ length: BARE_SITES }, (_, index) => ({ axon: 'bare' as const, place: index / (BARE_SITES - 1) })),
    ...nodes.map((_, index) => ({ axon: 'wrapped' as const, place: index / (NODE_COUNT - 1) })),
  ];
  const axons = { bare, wrapped };
  const channels = sites.flatMap(({ axon, place }) =>
    axon === 'bare' ? placeChannels(axon, bare, place, [0], light ? 4 : 5) : placeChannels(axon, wrapped, place, [-0.095, 0.095], light ? 7 : 8),
  );
  /** Returns the middle of a piece of myelin, on its surface facing the viewer. */
  const onSheath = (piece: number, share: number) => {
    const way = mix(...spans[piece]!, share);
    return wrapped.axonAt(way).addScaledVector(around(wrapped.axonAt, way).front, SHEATH * 0.8);
  };
  /** Notes down the middle of an axon, so that lights can follow it without searching for the place in every picture. */
  const middleOf = ({ axonAt }: Fibre) => {
    const count = Math.ceil((COURSE.to + 1 - COURSE.from) / MIDDLE_STEP) + 1;
    return new Float32Array(Array.from({ length: count }, (_, index) => spot(axonAt(COURSE.from + index * MIDDLE_STEP))).flat());
  };
  const labelled = channels.find(({ axon, place }) => axon === 'bare' && place >= 0.5)!;
  const model: MyelinModel = {
    axons,
    glia: { shape, ...glia },
    middles: { bare: middleOf(bare), wrapped: middleOf(wrapped) },
    channels,
    sites: sites.map(({ axon, place }) => ({ axon, place, at: spot(axons[axon].axonAt(along(place))) })),
    anchors: {
      bare: spot(bare.axonAt(along(0.125))),
      wrapped: spot(onSheath(1, 0.5)),
      channels: spot(labelled.at.clone().addScaledVector(labelled.outward, 0.07)),
      sheath: spot(onSheath(1, 0.55)),
      node: spot(wrapped.axonAt(nodes[2]!)),
      glia: [glia.at[0] + 0.1, glia.at[1] + 0.12, glia.at[2] + 0.5],
      arrivedBare: spot(bare.axonAt(bare.reach.axon - 0.04)),
      arrivedWrapped: spot(wrapped.axonAt(wrapped.reach.axon - 0.04)),
    },
  };
  models.set(detail, model);
  return model;
}

const overview = phaseRange(myelin, 'overview');
const bare = phaseRange(myelin, 'bare');
const jumping = phaseRange(myelin, 'jumping');
const race = phaseRange(myelin, 'race');
const speeds = phaseRange(myelin, 'speeds');

/** The camera flies to the race this much earlier, so that it has come to rest when the signals start. */
const HEAD_START = 0.5;
const SHOT_LENGTHS = [
  { id: 'overview', seconds: overview.end - overview.start },
  { id: 'bare', seconds: bare.end - bare.start },
  { id: 'jumping', seconds: jumping.end - jumping.start - HEAD_START },
  { id: 'race', seconds: race.end - race.start + HEAD_START },
  { id: 'speeds', seconds: speeds.end - speeds.start },
] as const;
type ShotId = (typeof SHOT_LENGTHS)[number]['id'];

/** What the camera shows. */
const SHOTS: Record<ShotId, Shot> = {
  overview: { look: [0.3, -0.45, 0], azimuth: -0.3, elevation: 0.17, width: 18.8, height: 9, drift: 0.035 },
  bare: { look: [0, 1.6, -0.1], azimuth: -0.2, elevation: 0.24, width: 8.2, height: 4.1, drift: 0.03 },
  jumping: { look: [0, -1.25, 0.2], azimuth: -0.12, elevation: 0.16, width: 8.8, height: 4.4, drift: 0.02 },
  // Seen from the side and nearly still: only then does the eye compare the two signals.
  race: { look: [0.8, 0.1, 0], azimuth: -0.12, elevation: 0.14, width: 18.6, height: 8.6, drift: 0.02 },
  speeds: { look: [1.5, 0.1, 0], azimuth: 0.52, elevation: 0.2, width: 17.6, height: 8.6, drift: -0.025 },
};

/** A narrow picture looks along the axons from one side, which makes them look shorter and larger. */
const NARROW: Partial<Record<ShotId, Partial<Shot>>> = {
  overview: { azimuth: -0.62, width: 16.4, drift: 0.02 },
  bare: { width: 7 },
  jumping: { width: 7.2 },
  race: { look: [0.8, -0.4, 0], azimuth: -0.5, width: 17 },
  speeds: { look: [1.5, -0.5, 0], azimuth: 0.66, width: 16.8 },
};

const widePath = createCameraPath(SHOT_LENGTHS, SHOTS);
const narrowPath = createCameraPath(
  SHOT_LENGTHS,
  Object.fromEntries(Object.entries(SHOTS).map(([id, shot]) => [id, { ...shot, ...NARROW[id as ShotId] }])) as Record<ShotId, Shot>,
);

/** How far to the right of its shot the camera is, in each step in which it goes along with a signal. */
const FOLLOW = [
  { phase: bare, run: RUNS.bare[0]!, reach: 3.6 },
  { phase: { start: jumping.start, end: jumping.end - HEAD_START }, run: RUNS.wrapped[0]!, reach: 3.7 },
].map(({ phase, run, reach }) => ({
  phase,
  way: keyframes([
    [phase.start, -reach],
    [run.launch + 0.2, -reach],
    [run.launch + run.seconds * 0.25, -reach * 0.62],
    [run.launch + run.seconds * 0.75, reach * 0.62],
    [run.launch + run.seconds + 0.3, reach],
  ]),
}));

/** Returns the camera for a moment. */
export function cameraAt(time: number, aspect: number, compact: boolean): CameraPose {
  const pose = (compact ? narrowPath : widePath)(time, aspect);
  // Each follow fades in and out with the flight to and from its shot.
  const aside = FOLLOW.reduce((sum, { phase, way }) => sum + way(time) * ramp(time, phase.start, phase.start + 2) * (1 - ramp(time, phase.end, phase.end + 2)), 0);
  return { ...pose, look: [pose.look[0] + aside, pose.look[1], pose.look[2]] };
}

/** Returns how much an axon is in the spotlight (0–1) while it is explained alone. */
const spotlight = (axon: Axon, time: number) =>
  axon === 'bare' ? pulse(time, bare.start, jumping.start + 0.8, 0.8) : pulse(time, jumping.start, race.start + 0.8, 0.8);

/** Returns the brightness of an axon: 1 is normal, less while the other one is explained. */
export function brightness(axon: Axon, time: number): number {
  const other = axon === 'bare' ? 'wrapped' : 'bare';
  const breath = 0.06 * Math.sin((time - bare.start) * 2);
  return 1 - 0.68 * spotlight(other, time) + spotlight(axon, time) * (0.2 + breath);
}

/** Returns the brightness of the cell that makes the myelin. It steps back when the signals are the subject. */
export const gliaBrightness = (time: number) =>
  mix(0.85, 1.05, 1 - ramp(time, bare.start, bare.start + 0.8)) + 0.1 * spotlight('wrapped', time) - 0.35 * spotlight('bare', time);

/** Returns how far the light has spread from the left when the scene opens. The shader counts from the middle outwards. */
export const revealAt = (time: number) => mix(1.5, 20, ramp(time, -0.4, 2.8));

/** Seconds that a signal needs from the end of its course to the bulbs. */
const LAST_STRETCH = 0.9;

/** Creates room for the signals of one axon. */
export const createSignals = (): TravellingSignal[] => Array.from({ length: 3 }, () => ({ at: 0, tail: 1, strength: 0 }));

/** Writes the one steady signal of the bare axon into the first place of `signals`. */
function setSteadySignal(signal: TravellingSignal, fibre: Fibre, time: number) {
  const way = position('bare', time);
  signal.strength = 0;
  if (way === undefined) return;
  const after = sincePassing('bare', 1, time);
  const { launch, seconds } = RUNS.bare.findLast((run) => time >= run.launch)!;
  const speed = (COURSE.to - COURSE.from) / seconds;
  // It keeps its speed into the terminals.
  signal.at = way < 1 ? along(way) : Math.min(COURSE.to + Math.max(0, after) * speed, fibre.reach.terminals + 1);
  signal.tail = 0.6;
  signal.strength = ramp(time, launch, launch + 0.3) * (1 - ramp(after, LAST_STRETCH - 0.35, LAST_STRETCH + 0.35));
}

/**
 * Writes the signals of the myelinated axon: each node sends one out, which weakens under the myelin until the next node
 * takes over. At most three can be seen at once.
 */
function setJumpingSignals(signals: TravellingSignal[], fibre: Fibre, time: number) {
  for (const signal of signals) signal.strength = 0;
  const way = position('wrapped', time);
  if (way === undefined) return;
  const jumps = NODE_COUNT - 1;
  for (let node = 0; node < NODE_COUNT; node += 1) {
    const age = sincePassing('wrapped', node / jumps, time);
    const last = node === jumps;
    const next = last ? age - LAST_STRETCH * 0.6 : sincePassing('wrapped', (node + 1) / jumps, time);
    const strength = ramp(age, -0.02, 0.12) * (1 - ramp(next, 0, 0.55));
    if (strength <= 0) continue;
    const spread = clamp01(way * jumps - node);
    const signal = signals[node % signals.length]!;
    signal.at = last ? mix(COURSE.to, fibre.reach.terminals, ease(clamp01(age / LAST_STRETCH))) : along((node + spread) / jumps);
    signal.tail = 0.5;
    signal.strength = strength * (last ? 1 : strengthAt((spread * 0.9999) / jumps));
  }
}

/** Writes the signals under way in an axon into `signals`, which comes from `createSignals`. */
export function setSignals(signals: TravellingSignal[], axon: Axon, { axons }: MyelinModel, time: number) {
  if (axon === 'bare') {
    signals[1]!.strength = signals[2]!.strength = 0;
    setSteadySignal(signals[0]!, axons.bare, time);
  } else setJumpingSignals(signals, axons.wrapped, time);
}

/**
 * Writes the place of the light that a signal carries at its front into `at`, and returns how much of it is left (0–1).
 * It ends where the axon branches, because there is no single middle beyond.
 */
export function headAt(at: [number, number, number], { middles, axons }: MyelinModel, axon: Axon, way: number): number {
  const middle = middles[axon];
  const step = clamp01((way - COURSE.from) / (COURSE.to + 1 - COURSE.from)) * (middle.length / 3 - 1);
  const before = Math.min(middle.length / 3 - 2, Math.floor(step));
  for (let axis = 0; axis < 3; axis += 1) at[axis] = mix(middle[before * 3 + axis]!, middle[before * 3 + 3 + axis]!, step - before);
  const { axon: end } = axons[axon].reach;
  return 1 - ramp(way, Math.max(COURSE.to, end - 0.4), Math.max(COURSE.to + 0.2, end));
}

/** How long a channel waits after the front has come, so that those of one group do not move like a machine. */
export const delayOf = (index: number) => scatter(index + 11) * 0.12;

/** Returns how far a channel is open (0–1), from the seconds since the signal came. */
export const openness = (age: number) => pulse(age, 0, 0.8, 0.2);

/** Returns the flash at a group of channels that opens (0–1). */
export const flash = (age: number) => pulse(age, 0, 0.85, 0.25);

/** Height above the membrane at which an ion waits, and how deep inside it ends. */
const ION_WAY = { from: 0.27, to: -0.17 } as const;

/** Returns how high above the membrane the ion of a channel is. It waits, rushes in, and later another takes its place. */
export function ionHeight(age: number): number {
  const entry = clamp01(age / 0.7);
  return mix(ION_WAY.from, ION_WAY.to, entry < 1 ? ease(entry) : 0);
}

/** Returns how visible the ion is (0–1). */
export const ionStrength = (age: number) => (age < 0.7 ? 1 - ramp(age, 0.5, 0.7) : ramp(age, 1.4, 2));

/** Seconds from the end of the course until the bulbs light up, which is when the signal comes to them. */
const TO_BULBS = 0.82;

/** Returns the light in the terminals of an axon once its signal has reached them (0–1). It fades before the next run. */
export const goalLight = (axon: Axon, time: number) =>
  Math.min(arrived(axon, time), arrived(axon, time - TO_BULBS)) * Math.min(1, brightness(axon, time));

/** Returns the visibility of a label (0–1). */
export function labelStrength(id: LabelId, time: number): number {
  /** Shows a label between two moments. It waits until the camera is nearly there, and leaves before the next ones come. */
  const between = (start: number, end: number) => ramp(time, start, start + 0.6) * (1 - ramp(time, end - 0.1, end + 0.35));
  switch (id) {
    // First the axons and the cell are named, then the parts of the myelin, and during the race the axons again.
    case 'bare':
    case 'wrapped':
      return between(0.9, 3.7) + between(race.start + 1.4, speeds.end + 1);
    case 'glia':
      return between(0.9, 3.7);
    case 'sheath':
    case 'node':
      return between(4.3, overview.end) + pulse(time, ...LABELLED[id], 0.5);
    case 'channels':
      return pulse(time, ...LABELLED.channels, 0.5);
    case 'arrivedBare':
      return arrived('bare', time) * (time < RACE_LAUNCH ? 1 - ramp(time, bare.end - 0.25, bare.end + 0.2) : 1);
    case 'arrivedWrapped':
      return arrived('wrapped', time) * (time < RACE_LAUNCH ? 1 - ramp(time, jumping.end - 0.25, jumping.end + 0.2) : 1);
  }
}

/** While the camera goes along with a signal, these labels show as long as what they name is well inside the picture. */
const LABELLED = {
  channels: [bare.start + 2.6, bare.start + 5.9],
  sheath: [jumping.start + 1.4, jumping.start + 2.9],
  node: [jumping.start + 2.4, jumping.start + 5],
} as const;

const pickable = new MeshBasicMaterial({ side: DoubleSide });

/** Returns the names that fit what a ray meets first. */
export function partsAt(model: MyelinModel, ray: Raycaster): readonly LabelId[] {
  const { bare: open, wrapped } = model.axons;
  const shapes = { bare: open.axon, wrapped: wrapped.axon, myelin: wrapped.myelin, glia: model.glia.shape };
  const names = Object.keys(shapes) as (keyof typeof shapes)[];
  const [hit] = ray.intersectObjects(names.map((name) => Object.assign(new Mesh(shapes[name], pickable), { name })));
  // Channels stand out from the membrane a little, and are too small to be missed by more than their size.
  const channel = model.channels.find(({ at, axon, outward }) =>
    axon === 'bare' && outward.dot(ray.ray.direction) < 0 && ray.ray.distanceToPoint(at) < 0.12 && (!hit || ray.ray.origin.distanceTo(at) < hit.distance + 0.3));
  if (channel) return ['channels', 'bare'];
  if (!hit?.face) return [];
  if (hit.object.name === 'glia') return ['glia'];
  if (hit.object.name === 'myelin') return ['sheath', 'wrapped'];
  const { zone, along: ways } = shapes[hit.object.name as Axon].attributes;
  const isBare = hit.object.name === 'bare';
  const way = ways!.getX(hit.face.a);
  // The goal is where the axon branches.
  if (zone!.getX(hit.face.a) > ZONES.axon || way > COURSE.to + GAP / 2) return [isBare ? 'arrivedBare' : 'arrivedWrapped'];
  if (isBare) return ['bare'];
  const nearNode = Math.abs((way - COURSE.from) / STEP - Math.round((way - COURSE.from) / STEP)) * STEP;
  return nearNode < GAP ? ['node'] : [];
}
