/**
 * The scene "Excite or inhibit" on a 3D stage, as plain functions of time: the neuron with its four inputs, the camera
 * of each step, the signals and the light that spreads from the contacts, and the labels. The voltage and the moments
 * of all signals come from summationModel.ts, which the graph shows as well. ExcitationStage.tsx draws it.
 *
 * In a narrow picture everything is turned by a quarter, so that the axon points down and leaves room for the graph.
 */
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { excitationInhibition, phaseRange } from '../../../data/lessons/index.ts';
import { clamp01, ease, mix, pulse, ramp } from '../drawing/motion.ts';
import { createCameraPath, type CameraPose, type Shot, type Spot } from '../stage3d/cameraPath.ts';
import type { TravellingSignal } from '../stage3d/glowMaterials.ts';
import { growNeuron, ZONES, type NeuronModel } from '../stage3d/neuronModel.ts';
import type { TrainLights } from '../stage3d/pulseTrain.ts';
import type { Wave } from '../stage3d/spreadLight.ts';
import { buildInputs, courseLine, ENDINGS, FINENESS, LANE, type InputCourse, type InputKind } from './inputShape.ts';
import { ARRIVALS, EFFECT_SECONDS, JOURNEY, REST, SPIKE_TIME, THRESHOLD, TRAVEL, voltage } from './summationModel.ts';

type PhaseId = (typeof excitationInhibition.phases)[number]['id'];
type Layout = 'wide' | 'compact';

export const LABEL_IDS = ['excitatory', 'inhibitory', 'trigger', 'fires', 'silent'] as const;
export type LabelId = (typeof LABEL_IDS)[number];

/** Which side of the picture each label stands on. */
export const SIDES: Record<Layout, Record<LabelId, 'above' | 'below'>> = {
  wide: { excitatory: 'above', inhibitory: 'below', trigger: 'above', fires: 'above', silent: 'above' },
  compact: { excitatory: 'above', inhibitory: 'below', trigger: 'below', fires: 'below', silent: 'below' },
};

/** Share of the picture's width that the graph covers, with the space beside it. */
export const PANEL_SHARE: Record<Layout, number> = { wide: 0.33, compact: 0.38 };
/** Turn of everything around the line of sight in the narrow picture. */
export const TURN = -Math.PI / 2;

/** Voltages at the bottom and top of the graph, in millivolts, and where its scale changes. Below the curve there is room for the signs. */
const [LOWEST, HIGHEST] = [-92, 36];
export const GRAPH_BREAK = -50;
/** Share of the graph's height below that voltage. */
const LOWER_SHARE = 0.62;

/**
 * Returns how high a voltage stands in the graph (0–1). An impulse is twenty times as high as the effect of one signal,
 * so an even scale would flatten the adding up that this scene is about. The part up to just above the threshold is
 * therefore drawn larger; the graph marks the place where the scale changes.
 */
export const graphHeight = (value: number) =>
  value < GRAPH_BREAK
    ? (LOWER_SHARE * (value - LOWEST)) / (GRAPH_BREAK - LOWEST)
    : LOWER_SHARE + ((1 - LOWER_SHARE) * (value - GRAPH_BREAK)) / (HIGHEST - GRAPH_BREAK);

/** Myelin segments as distances along the axon. */
const SLEEVES = [[2.95, 4.35], [4.75, 6.15]] as const;
/** Width of the gap between an ending and the cell. */
const CLEFT = 0.09;

/** Where each input touches the cell, and from where it comes. Inputs are numbered as in the model of the voltage. */
const INPUTS: readonly { kind: InputKind; dendrite?: number; along?: number; towards: Spot; bend: Spot; from: Spot }[] = [
  { kind: 'excitatory', dendrite: 1, along: 2.15, towards: [-0.85, 0.2, 0.5], bend: [-3.3, 3.5, 1.5], from: [-10.5, 6.6, 1.6] },
  { kind: 'excitatory', dendrite: 0, along: 2.35, towards: [-0.1, -0.85, 0.55], bend: [-4.1, -0.25, 1.9], from: [-12.5, -0.9, 1.4] },
  { kind: 'excitatory', dendrite: 3, along: 2.3, towards: [0.1, -0.85, 0.55], bend: [-3.7, -3, 1.6], from: [-10.5, -6.8, 1.2] },
  { kind: 'inhibitory', towards: [0.72, -0.5, 0.5], bend: [3, -2.9, 1.6], from: [6.5, -10.5, 1.2] },
];
/** Whether an input is inhibitory. */
export const isInhibitory = (input: number) => INPUTS[input]!.kind === 'inhibitory';

/** Where an input meets the cell. */
interface Contact {
  /** The place on the cell, the tip of the ending opposite, and the middle of the ending. */
  surface: Spot;
  face: Spot;
  middle: Spot;
  /** Direction from the cell to the ending. */
  outward: Spot;
  /** A spot on the fibre just before the ending, where a line from a label leaves the sign free. */
  neck: Spot;
}

export interface ExcitationModel extends NeuronModel {
  inputs: Record<InputKind, BufferGeometry>;
  /** Length of every input's fibre. */
  lengths: number[];
  /** A spot on the level stretch of the second fibre, where a label in the wide picture stays clear of all signs. */
  fibre: Spot;
  /** A spot on the inhibitory fibre some way before its ending, where a label in the narrow picture stays clear of the axon. */
  inhibitoryFibre: Spot;
  contacts: Contact[];
  hillock: Vector3;
}

const pickable = new MeshBasicMaterial({ side: DoubleSide });
const spot = ({ x, y, z }: Vector3): Spot => [x, y, z];

/** Finds where the cell's surface lies on the way from a place outside to a place inside. */
function touch(limbs: Mesh, inside: Vector3, outward: Vector3): Vector3 {
  const [hit] = new Raycaster(inside.clone().addScaledVector(outward, 1.6), outward.clone().negate()).intersectObject(limbs);
  if (!hit) throw new Error('An input misses the cell');
  return hit.point;
}

/**
 * Gives every point of the cell its distance from the contacts. On the other dendrites the way through the cell body is
 * longer than the straight line, so they count as farther away.
 */
function measureContacts(neuron: NeuronModel, contacts: readonly Contact[]) {
  const places = neuron.cell.getAttribute('position');
  const along = neuron.cell.getAttribute('along');
  const lanes = neuron.cell.getAttribute('lane');
  const result = new Float32Array(places.count * 4);
  const point = new Vector3();
  const surfaces = contacts.map(({ surface }) => new Vector3(...surface));
  for (let item = 0; item < places.count; item += 1) {
    point.fromBufferAttribute(places, item);
    const out = Math.max(0, point.length() - 1.4);
    // Near the body all dendrites share one lane; further out each has its own.
    const own = clamp01(out / 0.5);
    const blend = own * own * (3 - 2 * own);
    surfaces.forEach((surface, contact) => {
      const { dendrite } = INPUTS[contact]!;
      const expected = 0.5 + ((dendrite ?? 0) / 6 - 0.5) * blend;
      const same = dendrite !== undefined && along.getX(item) < 0 && Math.abs(lanes.getX(item) - expected) < 0.07 * blend + 0.001;
      result[item * 4 + contact] = point.distanceTo(surface) + (same ? 0 : out * 1.4);
    });
  }
  neuron.cell.setAttribute('contacts', new BufferAttribute(result, 4));
}

const models = new Map<string, ExcitationModel>();

/** Returns the neuron of this scene with its inputs, grown on the first call. */
export function excitationModel(detail: 'full' | 'light'): ExcitationModel {
  const known = models.get(detail);
  if (known) return known;
  const neuron = growNeuron({
    seed: 11,
    detail,
    axon: [[2.4, -0.1, 0.1], [4, -0.45, 0.35], [5.4, -0.35, 0.15], [6.6, -0.05, 0]],
    sleeves: SLEEVES,
    terminals: 3,
  });
  const limbs = new BufferGeometry();
  limbs.setAttribute('position', neuron.cell.getAttribute('position'));
  limbs.setIndex(neuron.cell.index);
  limbs.setDrawRange(0, neuron.limbs);
  const target = new Mesh(limbs, pickable);

  const contacts: Contact[] = [];
  const courses = INPUTS.map(({ kind, dendrite, along = 0, towards, bend, from }): InputCourse => {
    const outward = new Vector3(...towards).normalize();
    const inside = new Vector3();
    if (dendrite !== undefined) {
      const line = neuron.dendrites[dendrite]!;
      const index = Math.max(1, line.findIndex((point) => point.length() > along));
      inside.copy(line[index]!);
      const tangent = new Vector3().subVectors(line[index + 1]!, line[index - 1]!).normalize();
      outward.addScaledVector(tangent, -outward.dot(tangent)).normalize();
    }
    const surface = touch(target, inside, outward);
    const { half } = ENDINGS[kind];
    /** Returns a place at a distance outside the surface. */
    const out = (distance: number) => surface.clone().addScaledVector(outward, distance);
    const course = { kind, places: [new Vector3(...from), new Vector3(...bend), out(CLEFT + half * 2 + 0.75), out(CLEFT + half), out(CLEFT)] };
    contacts.push({
      surface: spot(surface), face: spot(out(CLEFT)), middle: spot(out(CLEFT + half)), outward: spot(outward), neck: spot(out(CLEFT + half * 2 + 0.3)),
    });
    return course;
  });
  measureContacts(neuron, contacts);

  /** Builds the inputs of one kind. */
  const build = (kind: InputKind) => buildInputs(courses.filter((course) => course.kind === kind), detail).shape;
  /** Returns the spot at a share of an input's course. */
  const alongFibre = (input: number, share: number) => spot(new CatmullRomCurve3([...courses[input]!.places], false, 'centripetal').getPointAt(share));
  const model: ExcitationModel = {
    ...neuron,
    inputs: { excitatory: build('excitatory'), inhibitory: build('inhibitory') },
    fibre: alongFibre(1, 0.78),
    inhibitoryFibre: alongFibre(3, 0.72),
    lengths: courses.map((course) => courseLine(course, FINENESS[detail].step).ways.at(-1)!),
    contacts,
    hillock: neuron.axonAt(1.5),
  };
  models.set(detail, model);
  return model;
}

/** What the camera shows in each step. */
const SHOTS: Record<PhaseId, Shot> = {
  rest: { look: [0.55, -0.1, 0], azimuth: -0.24, elevation: 0.1, width: 12.2, height: 9.4, drift: 0.02 },
  single: { look: [-1.3, 0.25, 0.2], azimuth: -0.3, elevation: 0.08, width: 8, height: 6.2, drift: 0.022 },
  summation: { look: [-0.7, 0, 0.1], azimuth: -0.14, elevation: 0.1, width: 9.6, height: 7.6, drift: 0.02 },
  spike: { look: [3.3, -0.2, 0], azimuth: 0.06, elevation: 0.12, width: 11.4, height: 7, drift: 0.02 },
  inhibition: { look: [0.8, -0.75, 0.2], azimuth: 0.16, elevation: 0.02, width: 7, height: 5.6, drift: 0.016 },
  balance: { look: [-0.2, -0.1, 0.1], azimuth: -0.12, elevation: 0.08, width: 10.4, height: 8.2, drift: 0.016 },
};

/** The same steps with the axon pointing down. */
const NARROW: Record<PhaseId, Shot> = {
  rest: { look: [0, -0.9, 0], azimuth: -0.12, elevation: 0.08, width: 8.4, height: 10.8, drift: 0.015 },
  single: { look: [0.3, 1.1, 0.2], azimuth: -0.16, elevation: 0.06, width: 6, height: 7.6, drift: 0.018 },
  summation: { look: [0, 0.7, 0.1], azimuth: -0.1, elevation: 0.08, width: 7.6, height: 8.8, drift: 0.015 },
  spike: { look: [0, -3.2, 0], azimuth: 0.05, elevation: 0.1, width: 7, height: 11, drift: 0.015 },
  inhibition: { look: [-0.4, -0.6, 0.2], azimuth: 0.08, elevation: 0.02, width: 6.4, height: 7.8, drift: 0.015 },
  balance: { look: [0, 0.2, 0.1], azimuth: -0.08, elevation: 0.08, width: 7.8, height: 9.4, drift: 0.012 },
};

const PATHS = { wide: createCameraPath(excitationInhibition.phases, SHOTS), compact: createCameraPath(excitationInhibition.phases, NARROW) };

/** Returns the camera for a moment. The scene stands in what the graph leaves free. */
export function cameraAt(time: number, aspect: number, compact: boolean): CameraPose {
  const layout = compact ? 'compact' : 'wide';
  const taken = PANEL_SHARE[layout];
  return { ...PATHS[layout](time, aspect * (1 - taken)), aside: taken / 2 };
}

const inhibition = phaseRange(excitationInhibition, 'inhibition');
const balance = phaseRange(excitationInhibition, 'balance');
const spike = phaseRange(excitationInhibition, 'spike');
const summation = phaseRange(excitationInhibition, 'summation');
const single = phaseRange(excitationInhibition, 'single');

/**
 * Turns a share of the way to the threshold into light. It starts and ends softly, and in between it grows with the
 * voltage, so that one signal looks like about a third and only the threshold looks full.
 */
const glowOf = (level: number) => ease(clamp01(level));

/**
 * Returns the light that the cell body has collected, from its voltage: warm above rest, cold below it. The dip after
 * an impulse is not the work of an inhibitory input, so it stays dark.
 */
export function chargeAt(time: number): { warm: number; cold: number } {
  const level = (voltage(time) - REST) / (THRESHOLD - REST);
  // An impulse swings far beyond the scale of this light, which stays full and then goes out evenly.
  const age = time - SPIKE_TIME;
  if (age >= 0 && age < 4) return { warm: 1 - ramp(age, 0.7, 2.6), cold: 0 };
  return { warm: glowOf(level), cold: time < inhibition.start ? 0 : glowOf(-level * 1.6) };
}

/** Returns the signal on its way along an input, with `at` as the distance from the far end of its fibre. */
export function inputSignalAt(input: number, time: number, length = 12): TravellingSignal | undefined {
  const arrival = ARRIVALS.find((item) => item.input === input && time > item.time - TRAVEL && time < item.time + 1);
  if (!arrival) return undefined;
  const age = time - arrival.time;
  // It comes in at an even pace and settles in the ending. Only the last stretch is in the picture.
  const share = ramp(age, -TRAVEL, 0.35);
  const strength = ramp(age, -TRAVEL, -TRAVEL + 0.5) * (1 - ramp(age, 0.15, 1));
  return { at: mix(length - 8.5, length, share), tail: 0.7, strength };
}

/** Returns the signal of an input as the materials of its kind need it, where the inputs lie one after another. */
export function kindSignals(kind: InputKind, time: number, lengths: readonly number[]): TravellingSignal[] {
  const members = INPUTS.map((_, input) => input).filter((input) => INPUTS[input]!.kind === kind);
  return members.flatMap((input, item) => {
    const signal = inputSignalAt(input, time, lengths[input]);
    return signal ? [{ ...signal, at: signal.at + item * LANE }] : [];
  });
}

/** Speed of the wave from a contact, in scene units per second. It reaches the hillock when its effect is strongest. */
const WAVE_SPEED = 2;

/** Returns the wave that spreads from each contact. */
export function wavesAt(time: number): Wave[] {
  return INPUTS.map((_, input) => {
    const arrival = ARRIVALS.find((item) => item.input === input && time >= item.time && time < item.time + 4.6);
    if (!arrival) return { front: 0, crest: 0, glow: 0 };
    const age = time - arrival.time;
    return {
      front: age * WAVE_SPEED,
      crest: ramp(age, 0, 0.35) * (1 - ramp(age, 1.7, 3.2)),
      glow: 0.7 * ramp(age, 0.1, 0.8) * (1 - ramp(age, EFFECT_SECONDS, 4.4)),
    };
  });
}

/** Returns the glow of an ending while a signal is in it (0–1). */
export function endingGlow(input: number, time: number): number {
  return ARRIVALS.filter((arrival) => arrival.input === input).reduce(
    (most, arrival) => Math.max(most, ramp(time, arrival.time - 0.35, arrival.time + 0.15) * (1 - ramp(time, arrival.time + 0.7, arrival.time + 2.2))),
    0,
  );
}

/** Seconds that the messengers need across the cleft and until they are gone. */
export const RELEASE_SECONDS = 1.5;
/** Returns how long ago an input released its messengers, if they can still be seen. */
export const releaseAge = (input: number, time: number): number | undefined =>
  ARRIVALS.filter((arrival) => arrival.input === input).map((arrival) => time - arrival.time + 0.1).find((age) => age > 0 && age < RELEASE_SECONDS);

/** Returns the neuron's own impulse on its way from the hillock to the farthest terminal. */
export function impulseAt(time: number, end: number): TravellingSignal | undefined {
  const age = time - SPIKE_TIME;
  const tail = 0.75;
  const pace = (end - 1.2) / JOURNEY.end;
  // After its arrival the tail still has to follow, as far as the step lasts.
  const out = JOURNEY.end + (tail * 1.6) / pace;
  if (age <= 0 || age >= out) return undefined;
  return { at: 1.2 + pace * age, tail, strength: ramp(age, 0, 0.4) * (1 - ramp(age, JOURNEY.end - 0.1, out)) };
}

/** Returns the flash at the hillock when the neuron fires (0–1). */
export const sparkAt = (time: number) => pulse(time, SPIKE_TIME - 0.15, SPIKE_TIME + 1.3, 0.55);

/** Returns the brightness of the zones of the cell. The body steps forward once signals add up in it. */
export function levelsAt(time: number): number[] {
  const opening = ramp(time, -0.4, 2);
  const firing = pulse(time, SPIKE_TIME - 0.4, spike.end + 0.6, 1);
  // The light breathes slowly, so that the picture stays alive while the text is read.
  const breath = 0.05 * Math.sin(time * 1.7);
  const level = mix(0.3, 0.92, opening) + breath;
  return [level * mix(1, 0.8, firing), level * mix(1, 0.92, firing), level, level * mix(0.85, 1.25, firing), level * mix(0.85, 1.25, firing), level * mix(0.75, 1.05, firing)];
}

/** Returns the brightness of the inputs of one kind: those at work, or being introduced, stand out. */
export function inputLevel(kind: InputKind, time: number): number {
  const opening = ramp(time, 0, 2.2);
  const other = kind === 'excitatory'
    ? pulse(time, SPIKE_TIME, balance.start + 0.8, 1)
    : pulse(time, single.start, inhibition.start + 0.8, 0.8);
  return opening * mix(1.15, 0.72, other);
}

/** What the picture asks for at a moment. The lesson answers from its script; an experiment from what happens in it. */
export interface ExcitationPlay {
  /** Impulses on the neuron's own axon, whose farthest terminal lies at `end`. */
  impulses: (time: number, end: number) => TravellingSignal[];
  /** Lights of the cell that can carry many impulses at once, and what fills them. They take the place of `impulses`. */
  train?: TrainLights;
  levels: (time: number) => number[];
  charge: (time: number) => { warm: number; cold: number };
  waves: (time: number) => Wave[];
  spark: (time: number) => number;
  endingGlow: (input: number, time: number) => number;
  inputLevel: (kind: InputKind, time: number) => number;
  kindSignals: (kind: InputKind, time: number, lengths: readonly number[]) => TravellingSignal[];
  /** How visible the sign on an ending is (0–1). */
  sign: (input: number, time: number) => number;
  releaseAge: (input: number, time: number) => number | undefined;
  /** Share of the messengers that an ending releases (0–1). */
  released: (input: number, time: number) => number;
}

/** The lesson itself. */
export const lessonPlay: ExcitationPlay = {
  impulses: (time, end) => {
    const impulse = impulseAt(time, end);
    return impulse ? [impulse] : [];
  },
  levels: levelsAt,
  charge: chargeAt,
  waves: wavesAt,
  spark: sparkAt,
  endingGlow,
  inputLevel,
  kindSignals,
  sign: (input, time) => Math.min(1, inputLevel(isInhibitory(input) ? 'inhibitory' : 'excitatory', time) * 1.3),
  releaseAge,
  released: () => 1,
};

/** The moment at which it is clear that the neuron stays silent although three excitatory signals have come. */
const VERDICT = ARRIVALS.at(-1)!.time + EFFECT_SECONDS - 0.4;

/** The moment in the last step at which the signals have come in, and the place where they add up is named. */
const ADDING = balance.start + 1.7 + TRAVEL;

/** Returns the visibility of a label (0–1). Labels wait until the camera is nearly there. */
export function labelStrength(id: LabelId, time: number): number {
  switch (id) {
    case 'excitatory':
      return pulse(time, 0.9, spike.start + 0.5, 0.6) + pulse(time, balance.start + 0.9, ADDING, 0.5);
    case 'inhibitory':
      return pulse(time, 1.3, single.start + 0.2, 0.6) + pulse(time, inhibition.start + 0.9, ADDING, 0.6);
    case 'trigger':
      return pulse(time, summation.start + 1.2, SPIKE_TIME + 0.3, 0.5) + pulse(time, ADDING - 0.1, VERDICT, 0.5);
    case 'fires':
      return pulse(time, SPIKE_TIME + 0.6, spike.end + 0.2, 0.5);
    case 'silent':
      return ramp(time, VERDICT, VERDICT + 0.5);
  }
}

/** Returns the place that a label names, as the picture shows it. */
export function anchorAt(model: ExcitationModel, id: LabelId, compact: boolean): Spot {
  const own = {
    excitatory: compact ? model.contacts[1]!.neck : model.fibre,
    inhibitory: model.contacts[3]!.neck,
    trigger: spot(model.hillock),
    fires: spot(model.axonAt(2.6)),
    silent: spot(model.axonAt(2.6)),
  }[id];
  return compact ? [own[1], -own[0], own[2]] : own;
}

/** Returns the name of the part that a ray meets first. */
export function partAt(model: ExcitationModel, ray: Raycaster, compact: boolean): string | undefined {
  const cell = new Mesh(model.cell, pickable);
  const things = { excitatory: new Mesh(model.inputs.excitatory, pickable), inhibitory: new Mesh(model.inputs.inhibitory, pickable), myelin: new Mesh(model.myelin, pickable) };
  const all = [cell, ...Object.values(things)];
  for (const thing of all) {
    thing.rotation.z = compact ? TURN : 0;
    thing.updateMatrixWorld();
  }
  const [hit] = ray.intersectObjects(all);
  if (!hit?.face) return undefined;
  const thing = Object.entries(things).find(([, mesh]) => mesh === hit.object);
  if (thing) return thing[0];
  const zone = Math.round(model.cell.getAttribute('zone').getX(hit.face.a));
  return Object.entries(ZONES).find(([, number]) => number === zone)?.[0];
}
