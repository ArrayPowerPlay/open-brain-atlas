/**
 * What happens in the 3D scene "Reflex: faster than thought", as pure functions of time: camera, light, signals, the bend
 * of the elbow, labels and what lies under a point of the picture. The bodies come from reflexShapes.ts, and
 * ReflexStage.tsx draws them.
 */
import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, MeshBasicMaterial, type Raycaster } from 'three';
import { phaseRange, reflexArc } from '../../../data/lessons/index.ts';
import { clamp01, mix, pulse, ramp } from '../drawing/motion.ts';
import { bendSpot } from '../stage3d/bend.ts';
import { createCameraPath, type Shot, type Spot } from '../stage3d/cameraPath.ts';
import type { TravellingSignal } from '../stage3d/glowMaterials.ts';
import {
  BRAIN_PAIN, MODULATION_TRIP, MOTOR_TRIP, PAIN_TRIP, RELAY, RELAY_EXCITE, RELAY_INHIBIT, SENSORY_TRIP, STIMULUS, WITHDRAW, type Stretch,
} from './reflexModel.ts';
import {
  CELLS, HAZE_ROOM, JOINT, makeArm, makeBrain, makeCord, makeGrey, makeMuscle, makeNerves, makePlate, makeRings, PLACES, PLATE, START, type Detail, type Muscle, type Nerves,
} from './reflexShapes.ts';

export type LabelId = keyof typeof reflexArc.labels;
export type PhaseId = (typeof reflexArc.phases)[number]['id'];

/** All bodies of the scene, with the arm at rest. */
export interface ReflexModel {
  arm: BufferGeometry;
  flexor: Muscle;
  extensor: Muscle;
  cord: BufferGeometry;
  grey: BufferGeometry;
  brain: BufferGeometry;
  plate: BufferGeometry;
  rings: BufferGeometry;
  nerves: Nerves;
}

const models = new Map<Detail, ReflexModel>();

/** Returns the bodies; they are built once and kept. */
export function reflexModel(detail: Detail): ReflexModel {
  const known = models.get(detail);
  if (known) return known;
  const model: ReflexModel = {
    arm: makeArm(detail), flexor: makeMuscle('flexor', detail), extensor: makeMuscle('extensor', detail), cord: makeCord(detail), grey: makeGrey(detail),
    brain: makeBrain(detail), plate: makePlate(detail), rings: makeRings(detail), nerves: makeNerves(detail),
  };
  models.set(detail, model);
  return model;
}

/** Returns everything that is drawn, by name. */
export const shapesOf = ({ arm, cord, grey, brain, plate, rings, flexor, extensor, nerves }: ReflexModel): Record<string, BufferGeometry> => ({
  arm, cord, grey, brain, plate, rings, flexor: flexor.geometry, extensor: extensor.geometry, warm: nerves.warm, cool: nerves.cool,
});

/** Camera shots for each step, for a wide picture. */
const SHOTS: Record<PhaseId, Shot> = {
  stimulus: { look: [-4.85, -1.4, 0], azimuth: -0.16, elevation: 0.4, width: 5.8, height: 3.9, drift: 0.02 },
  'spinal-entry': { look: [0.1, 0.05, 0], azimuth: -0.12, elevation: 0.22, width: 13.6, height: 6, drift: 0.014 },
  relay: { look: [3.25, -0.3, 0.4], azimuth: -0.04, elevation: 0.08, width: 4.7, height: 4.3, drift: 0.016 },
  withdraw: { look: [-0.9, 0.1, 0], azimuth: -0.06, elevation: 0.16, width: 12.4, height: 6, drift: 0.012 },
  'pain-later': { look: [0.3, 1.45, 0], azimuth: -0.1, elevation: 0.14, width: 13.8, height: 7.8, drift: 0.012 },
  modulation: { look: [3.9, 1.5, 0], azimuth: -0.08, elevation: 0.12, width: 8.4, height: 8.2, drift: 0.016 },
};

/** What a phone shows differently. */
const NARROW: Partial<Record<PhaseId, Partial<Shot>>> = {
  stimulus: { width: 5, height: 4.2, look: [-5.1, -1.45, 0] },
  modulation: { height: 9.2, look: [3.9, 1.25, 0] },
};

const widePath = createCameraPath(reflexArc.phases, SHOTS);
const narrowPath = createCameraPath(
  reflexArc.phases,
  Object.fromEntries(Object.entries(SHOTS).map(([id, shot]) => [id, { ...shot, ...NARROW[id as PhaseId] }])) as Record<PhaseId, Shot>,
);

/** Returns the camera pose at a moment. */
export const cameraAt = (time: number, aspect: number, compact: boolean) => (compact ? narrowPath : widePath)(time, aspect);

/** How bright the whole scene is while it opens. */
const opening = (time: number) => mix(0.25, 1, ramp(time, -0.3, 1.5));

/** How far the arm has pulled back: 0 on the plate, 1 pulled away. Near the end it relaxes a little. */
export const withdrawAmount = (time: number) =>
  ramp(time, WITHDRAW.start, WITHDRAW.start + 1.25) * (1 - 0.12 * ramp(time, WITHDRAW.end - 1, WITHDRAW.end + 1.4));

/** Angle in radians by which the elbow bends. The forearm swings up, away from the plate. */
export const elbowAngle = (time: number) => -0.8 * withdrawAmount(time);

/** How contracted a muscle is; the extensor gives way and becomes longer and thinner. */
export const contraction = (muscle: 'flexor' | 'extensor', time: number) => withdrawAmount(time) * (muscle === 'flexor' ? 1 : -0.7);

/** Seconds that a signal needs from the back wing of the cord through one interneuron. */
const RELAY_SECONDS = 1.7;

/** A signal that sets out at `start`, reaches the end of its way at `end`, and lets its tail run out. */
function run(time: number, { start, end }: Stretch, [from, to]: readonly [number, number], tail: number): TravellingSignal | undefined {
  const at = mix(from, to, (time - start) / (end - start));
  // It keeps its pace; at the end of the way only the tail is left, which fades.
  const strength = ramp(time, start - 0.05, start + 0.3) * (1 - ramp(at, to, to + tail * 2.2));
  return strength > 0 ? { at, tail, strength } : undefined;
}

/** Warmth around one place, such as a cell body that is excited. */
const rest = (at: number, tail: number, strength: number): TravellingSignal | undefined => (strength > 0 ? { at, tail, strength } : undefined);

/** Leaves out what is not under way. */
const underWay = (signals: (TravellingSignal | undefined)[]) => signals.filter((signal) => signal !== undefined);

/** Signals in the neurons, the flexor and the brain at a moment. In each group at most three are under way at once. */
export function signalsAt(time: number, { nerves: { lengths }, flexor }: ReflexModel) {
  const { sensory, excite, inhibit, flexor: motor, ascending, descending } = lengths;
  const relayed = RELAY_EXCITE.start + RELAY_SECONDS;
  return {
    warm: underWay([
      // The endings in the skin fire first; then the signal sets out for the cord.
      run(time, STIMULUS, [0, 1.5], 0.7),
      run(time, SENSORY_TRIP, [0, sensory], 0.8),
      // The last stretch once more, seen from near.
      run(time, { start: RELAY.start, end: RELAY_EXCITE.start + 0.35 }, [sensory - 2, sensory], 0.45),
      run(time, { start: RELAY_EXCITE.start + 0.25, end: relayed }, [START.excite - 0.3, START.excite + excite], 0.45),
      // The motor neuron stays excited until its own signal sets out.
      rest(START.flexor + 0.1, 0.9, 0.95 * ramp(time, relayed - 0.05, relayed + 0.7) * (1 - ramp(time, MOTOR_TRIP.start + 0.2, MOTOR_TRIP.start + 1.1))),
      run(time, MOTOR_TRIP, [START.flexor, START.flexor + motor], 0.75),
      run(time, PAIN_TRIP, [START.ascending, START.ascending + ascending], 0.7),
    ]),
    cool: underWay([
      run(time, { start: RELAY_INHIBIT.start + 0.1, end: RELAY_INHIBIT.start + RELAY_SECONDS }, [START.inhibit - 0.3, START.inhibit + inhibit], 0.5),
      run(time, MODULATION_TRIP, [START.descending, START.descending + descending], 0.8),
    ]),
    flexor: underWay([rest(mix(0, flexor.length * 1.05, ramp(time, WITHDRAW.start, WITHDRAW.start + 0.9)), 3, 0.95 * pulse(time, WITHDRAW.start, WITHDRAW.end + 1.6, 0.8))]),
    brain: underWay([rest(mix(0, 2.3, ramp(time, BRAIN_PAIN.start, BRAIN_PAIN.start + 1.4)), 1.8, 0.8 * pulse(time, BRAIN_PAIN.start, BRAIN_PAIN.end + 0.9, 0.8))]),
  };
}

/** Brightness of each body, so that one thing stands out at a time while the rest stays visible. */
export function glowWeights(time: number) {
  const open = opening(time);
  /** Returns how much a step is the current one (0–1). */
  const focus = (id: PhaseId) => {
    const { start, end } = phaseRange(reflexArc, id);
    const begins = id === 'stimulus' ? 1 : ramp(time, start - 0.5, start + 0.5);
    return id === 'modulation' ? begins : begins * (1 - ramp(time, end - 0.5, end + 0.5));
  };
  const [touch, entry, relay, withdraw, pain, adjust] = [focus('stimulus'), focus('spinal-entry'), focus('relay'), focus('withdraw'), focus('pain-later'), focus('modulation')];
  /** From the resting brightness to a brighter one. */
  const lit = (low: number, high: number, share: number) => mix(low, high, clamp01(share)) * open;
  const answered = RELAY_INHIBIT.start + RELAY_SECONDS;
  const held = ramp(time, answered - 0.3, answered + 0.7) * (1 - ramp(time, WITHDRAW.end, WITHDRAW.end + 1));
  const signsEnd = phaseRange(reflexArc, 'relay').end + 0.5;
  return {
    arm: lit(0.5, 1.1, touch + withdraw + entry * 0.45),
    flexor: lit(0.5, 0.75, withdraw),
    extensor: lit(0.5, 0.95, withdraw),
    cord: lit(0.42, 0.85, entry * 0.8 + relay * 0.7 + adjust * 0.7),
    grey: lit(0.45, 1, entry * 0.6 + relay * 0.75 + adjust * 0.7),
    brain: lit(0.42, 1.1, pain + adjust),
    plate: lit(0.55, 0.95, touch + withdraw * 0.5),
    rings: lit(0.6, 1.15, touch + withdraw * 0.4) * (1 + 0.06 * Math.sin(time * 1.7)),
    sensory: lit(0.5, 1.05, touch + entry + relay * 0.5),
    excite: lit(0.5, 1.05, relay + entry * 0.2),
    flexorNeuron: lit(0.5, 1.05, relay + withdraw),
    ascending: lit(0.4, 1.05, pain),
    inhibit: lit(0.5, 1.05, relay + entry * 0.2 + adjust * 0.4),
    // The neuron to the extensor is held back, so it grows dim.
    extensorNeuron: lit(0.5, 1, relay + withdraw * 0.4) * (1 - 0.45 * held),
    descending: lit(0.4, 1.05, adjust),
    /** How visible the signs at the two synapses are. */
    plus: pulse(time, RELAY_EXCITE.start + 0.9, signsEnd, 0.6),
    minus: pulse(time, RELAY_INHIBIT.start + 0.9, signsEnd, 0.6),
  };
}

/** How strongly the skin of the fingertip answers to the heat. It is over before the hand moves. */
export const skinHeat = (time: number) => pulse(time, STIMULUS.start, SENSORY_TRIP.start + 1.4, 0.9);

/** One wisp of haze above the plate at a moment. It rises, widens and fades, and starts anew while it cannot be seen. */
export function hazeAt(index: number, time: number): { at: Spot; size: number; strength: number } {
  const share = (time / 3.4 + index * 0.381) % 1;
  const angle = index * 2.4;
  const away = HAZE_ROOM.radius * Math.sqrt(((index * 0.618) % 1) * 0.9 + 0.1);
  return {
    at: [PLATE[0] + Math.cos(angle) * away + 0.07 * Math.sin(time * 1.3 + index), PLATE[1] + 0.06 + HAZE_ROOM.height * share, PLATE[2] + Math.sin(angle) * away],
    size: mix(0.2, 0.44, share),
    strength: Math.sin(Math.PI * share) ** 2,
  };
}

/** Visibility (0–1) of each label at a moment. */
export function labelStrength(id: LabelId, time: number): number {
  const show = (phase: PhaseId, delay = 0.8, hold = 0.3) => {
    const { start, end } = phaseRange(reflexArc, phase);
    return ramp(time, start + delay, start + delay + 0.55) * (1 - ramp(time, end - 0.15, end + hold));
  };
  switch (id) {
    case 'heat':
      return show('stimulus');
    case 'sensory':
      return clamp01(show('stimulus') + show('spinal-entry'));
    case 'spinalCord':
      return clamp01(show('spinal-entry', 1.4) + show('modulation'));
    case 'interneuron':
    case 'flexorMotor':
    case 'extensorMotor':
      return show('relay');
    case 'flexor':
    case 'extensor':
      return show('withdraw');
    case 'brain':
      return clamp01(show('pain-later', 1.4) + show('modulation'));
    case 'ascending':
      return show('pain-later');
    case 'descending':
      return show('modulation');
  }
}

/** Which side of its target each label stands on. */
export const LABEL_SIDES: Record<LabelId, 'above' | 'below'> = {
  heat: 'below', sensory: 'above', spinalCord: 'below', interneuron: 'above', flexorMotor: 'below', extensorMotor: 'below', flexor: 'above', extensor: 'below',
  brain: 'above', ascending: 'above', descending: 'above',
};

/** Where each label points while the arm is at rest. */
const TARGETS: Record<LabelId, Spot> = {
  heat: PLACES.hotPlate, sensory: PLACES.sensoryInArm, spinalCord: PLACES.whiteMatter, interneuron: CELLS.excite, flexorMotor: CELLS.flexor, extensorMotor: CELLS.extensor,
  flexor: PLACES.flexorBelly, extensor: PLACES.extensorBelly, brain: PLACES.brain, ascending: PLACES.ascending, descending: PLACES.descending,
};

/** Returns the place that a label names at a moment. The one for the sensory neuron moves on while nobody sees it. */
export function anchorAt(id: LabelId, time: number): Spot {
  if (id === 'sensory' && time > phaseRange(reflexArc, 'spinal-entry').start + 0.5) return PLACES.sensoryOutside;
  return bendSpot(JOINT, TARGETS[id], elbowAngle(time));
}

const pickable = new MeshBasicMaterial({ side: DoubleSide });

/** Returns a shape as it is while the elbow is bent. */
function bent(shape: BufferGeometry, angle: number): BufferGeometry {
  if (angle === 0) return shape;
  const places = shape.getAttribute('position');
  const moved = new Float32Array(places.count * 3);
  for (let item = 0; item < places.count; item += 1) moved.set(bendSpot(JOINT, [places.getX(item), places.getY(item), places.getZ(item)], angle), item * 3);
  return new BufferGeometry().setAttribute('position', new BufferAttribute(moved, 3)).setIndex(shape.index);
}

/** Returns what a ray meets first at a moment, as the visitor sees it: things inside the glass arm count, the arm itself does not. */
export function partAt({ nerves: { parts }, plate, rings, flexor, extensor, brain, cord, grey }: ReflexModel, ray: Raycaster, time: number): LabelId | undefined {
  const angle = elbowAngle(time);
  flexor.shape(contraction('flexor', time));
  extensor.shape(contraction('extensor', time));
  const items: [LabelId, BufferGeometry][] = [
    ['heat', plate], ['heat', rings], ['sensory', bent(parts.sensory, angle)], ['interneuron', parts.excite], ['interneuron', parts.inhibit],
    ['flexorMotor', parts.flexor], ['extensorMotor', parts.extensor], ['flexor', bent(flexor.geometry, angle)], ['extensor', bent(extensor.geometry, angle)],
    ['brain', brain], ['ascending', parts.ascending], ['descending', parts.descending], ['spinalCord', cord], ['spinalCord', grey],
  ];
  const meshes = items.map(([, shape]) => new Mesh(shape, pickable));
  const [hit] = ray.intersectObjects(meshes);
  return hit && items[meshes.indexOf(hit.object as (typeof meshes)[number])]![0];
}
