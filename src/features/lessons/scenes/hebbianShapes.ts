/**
 * The solid things of the scene about Hebb and STDP in 3D: neuron A at the top left, whose axon ends in a large bulb,
 * and neuron B at the bottom right with a dendrite and a spine that faces the bulb. The synapse between them lies around
 * the origin, has the units of the scene "Crossing a synapse", and can grow and shrink. Both neurons have a scale of
 * their own, because `growNeuron` always grows a cell body with a radius of about 1.
 */
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Matrix4, Quaternion, SphereGeometry, Vector3 } from 'three';
import { clamp01, ease, mix } from '../drawing/motion.ts';
import type { Spot } from '../stage3d/cameraPath.ts';
import { createGrowingSurface } from '../stage3d/hebbianGrowth.ts';
import { distances, growNeuron, growTerminals, NUCLEOLUS, NUCLEUS, smoothLine, ZONES, type GrowEnding, type Limb, type NeuronModel } from '../stage3d/neuronModel.ts';
import type { SurfacePoint } from '../stage3d/glassShapes.ts';
import type { CutPoint } from '../stage3d/membraneCut.ts';
import { createRandom } from '../stage3d/random.ts';
import { createTurned } from '../stage3d/turnedGlass.ts';
import { FACE_EDGE, receiverFace, senderFace, VESICLE } from './synapseShapes.ts';

export type Detail = 'full' | 'light';
export type Side = 'sender' | 'receiver';

/** Smallest and largest size of the synapse, and the one at its first strength. At 1 it is as large as in the scene "Crossing a synapse". */
export const SIZES = { least: 0.58, first: 0.82, most: 1.22 } as const;

/** Where a neuron stands: the place of its body, the direction in which its axon leaves, and its size. */
export interface Stand {
  at: Spot;
  turn: number;
  scale: number;
}
export const STANDS: Record<Side, Stand> = {
  sender: { at: [-10.6, 5.7, -1.6], turn: -1.25, scale: 2.35 },
  receiver: { at: [8.3, -6.2, -1.2], turn: 0.05, scale: 2.35 },
};

const FORWARD = new Vector3(0, 0, 1);
/** Returns the matrix that puts a neuron in its place. */
export const standMatrix = ({ at, turn, scale }: Stand) =>
  new Matrix4().compose(new Vector3(...at), new Quaternion().setFromAxisAngle(FORWARD, turn), new Vector3(scale, scale, scale));

/** Turns places of the scene into places as the neuron itself sees them. */
const seenFrom = (stand: Stand, places: readonly Spot[]): Spot[] => {
  const inverse = standMatrix(stand).invert();
  return places.map((place) => new Vector3(...place).applyMatrix4(inverse).toArray());
};

/** Where the bulb begins on the axon of A, and where the spine ends on its neck. */
const JOINTS = { sender: -7.4, receiver: 6.3 } as const;
/** Radius of the axon of A and of the neck of the spine there. */
const AXON = 0.15 * STANDS.sender.scale;
const NECK = 0.5;

/** An outline as places [x, distance from the axis] at size 1, from the middle of the face outwards. */
type Outline = readonly (readonly [x: number, radius: number])[];
/** Returns places on a face. The first one mirrors the third, so that the tip is smooth. */
const facePlaces = (face: (y: number) => number): Outline => [-0.6, 0, 0.6, 1.2, 1.8, 2.3, 2.5].map((y) => [face(y), y] as const);
const OUTLINES: Record<Side, Outline> = {
  sender: [...facePlaces(senderFace), [-1.28, 2.84], [-2.1, 3.02], [-3.1, 2.82], [-4, 2.16], [-4.9, 1.3], [-5.8, 0.68], [-6.7, 0.42], [JOINTS.sender, AXON], [JOINTS.sender - 0.4, AXON]],
  receiver: [...facePlaces(receiverFace), [0.86, 2.72], [1.6, 2.84], [2.5, 2.52], [3.3, 1.8], [4.1, 1.06], [4.9, 0.64], [5.6, 0.52], [JOINTS.receiver, NECK], [JOINTS.receiver + 0.4, NECK]],
};

/** Returns the smooth line through an outline as evenly spaced points, starting in the middle of the face. */
function sampleOutline(side: Side, count: number): { x: number; radius: number }[] {
  const outline = OUTLINES[side];
  const line = new CatmullRomCurve3(outline.map(([x, radius]) => new Vector3(x, radius, 0)), false, 'centripetal');
  const points = line.getSpacedPoints(count).filter(({ y }) => y > 0.01).map(({ x, y }) => ({ x, radius: y }));
  return [{ x: outline[1]![0], radius: 0.0005 }, ...points];
}

/** Returns how much a place takes part in the growth: fully in the head, not at all where the thin neck begins. */
const partAt = (x: number) => 1 - ease(clamp01((Math.abs(x) - 3.2) / 2.8));

/** Returns where a point of the outline lies at a size. The cleft keeps its width, and the joint its place. */
export function sized(side: Side, x: number, radius: number, size: number): { x: number; radius: number } {
  const face = side === 'sender' ? senderFace : receiverFace;
  const larger = mix(1, size, partAt(x));
  const middle = face(0);
  const wide = radius * larger;
  // Points of the face stay on the curve of the face; behind it the head becomes longer or shorter.
  const onFace = face(wide);
  const behind = middle + (x - middle) * larger;
  const share = ease(clamp01((radius - 2.1) / 0.6));
  const isFace = radius < 2.7 && Math.abs(x) < 1.1 ? 1 - share : 0;
  return { x: mix(behind, onFace, isFace), radius: wide };
}

/** Parts of the bulb and of the spine that shine on their own: neck, head, and the front half that can clear away. */
export const HEAD_ZONES = { neck: 0, back: 1, front: 2 } as const;

/** Returns the point of a row of points at a position between two indices. */
function pointBetween(points: readonly { x: number; radius: number }[], position: number) {
  const first = Math.min(points.length - 2, Math.max(0, Math.floor(position)));
  const [from, to] = [points[first]!, points[first + 1]!];
  return { x: mix(from.x, to.x, position - first), radius: mix(from.radius, to.radius, position - first) };
}

/** A living surface is never perfectly round. The faces stay smooth, because other things sit on them. */
const uneven = (x: number, radius: number, around: number) => 1 + 0.028 * ease(clamp01((radius - 2.5) / 0.4)) * Math.sin(around * 3 + x * 1.4);

/** Distance along the neuron that a signal has covered at a place of the bulb or the spine, on the scale of the neuron. */
type Course = (x: number) => number;

/** Returns a point of the bulb or the spine. */
function headPoint(side: Side, x: number, radius: number, angle: number, size: number, course: Course): SurfacePoint {
  // The outline of the spine leads to the right, so its angle runs the other way round: the surface then faces outwards.
  const around = side === 'sender' ? angle : -angle;
  const now = sized(side, x, radius, size);
  const wide = now.radius * uneven(x, radius, around);
  const z = wide * Math.sin(around);
  const neck = ease(clamp01((Math.abs(x) - 4.4) / 1.7));
  const front = ease(clamp01((z + 0.12) / 0.5)) * ease(clamp01((radius - 2.1) / 0.6 + (Math.abs(x) > 1.2 ? 9 : 0)));
  // The face is seen from its edge, where glass is brightest. It is toned down together with the front.
  const face = Math.abs(x) < 1.2 ? 1 - ease(clamp01((radius - 1.9) / 0.6)) : 0;
  return { at: new Vector3(now.x, wide * Math.cos(around), z), zone: neck > 0 ? mix(1 + front, 0, neck) : 1 + Math.max(front, face), along: course(x) };
}

/** The spots along the two membranes. Those further out exist only while the synapse is large enough. */
export const RELEASE_SITES = [0, 1.3, -1.3, 2.3, -2.3] as const;
export const RECEPTORS = [0.6, -0.6, 1.5, -1.5, 2.2, -2.2] as const;

/** Returns the size at which the face reaches as far as a spot, with some room beyond it. */
export const sizeFor = (y: number, room: number) => (Math.abs(y) + room) / FACE_EDGE;

/** A vesicle that waits in the bulb, and the size of the bulb at which there is room for it. */
export interface Waiting {
  at: Spot;
  size: number;
}

/** Returns the radius of the bulb at a place inside it, whose outline is given at the size it has there. */
function roomAt(outline: readonly { x: number; radius: number }[], x: number): number {
  let room = 0;
  for (let index = 1; index < outline.length; index += 1) {
    if ((outline[index - 1]!.x - x) * (outline[index]!.x - x) <= 0) room = Math.max(room, outline[index]!.radius);
  }
  return room;
}

/** Scatters vesicles in the bulb. In the picture they hardly cover one another, and none is in the way of the docked ones. */
function scatterVesicles(count: number): Waiting[] {
  const random = createRandom(9);
  const points = sampleOutline('sender', 90);
  // Every attempt asks for the same few sizes, so each outline is worked out only once.
  const outlines = new Map<number, { x: number; radius: number }[]>();
  /** Returns how far from the axis the middle of a vesicle may lie at a place, in a bulb of a size. */
  const room = (x: number, size: number) => {
    let outline = outlines.get(size);
    if (!outline) {
      outline = points.map((point) => sized('sender', point.x, point.radius, size)).filter(({ radius }) => radius > 1e-3);
      outlines.set(size, outline);
    }
    return roomAt(outline, x) - VESICLE - 0.2;
  };
  const found: Waiting[] = [];
  for (let attempt = 0; attempt < 4000 && found.length < count; attempt += 1) {
    const x = random.between(-5, -2.25);
    const largest = room(x, SIZES.most);
    if (largest <= 0) continue;
    const [y, z] = [random.between(-largest, largest), random.between(-0.7, 0.5)];
    if (Math.hypot(y, z) > largest || found.some(({ at }) => Math.hypot(at[0] - x, at[1] - y) < VESICLE * 2.05)) continue;
    let size: number = SIZES.least;
    while (size < SIZES.most && room(x, size) < Math.hypot(y, z)) size += 0.02;
    // At the sizes that last for a while a vesicle is either there or not, never half grown.
    if (size > SIZES.most - 0.14) continue;
    if (size > SIZES.least && size < SIZES.least + 0.05) size = SIZES.least + 0.05;
    if (size > SIZES.first - 0.1 && size < SIZES.first) size = SIZES.first;
    found.push({ at: [x, y, z], size });
  }
  return found;
}

/** Outline of a receptor's subunit from its small inner end to the large head in the cleft, as [radius, height]. */
const SUBUNIT = [[0, -0.5], [0.052, -0.47], [0.1, -0.4], [0.12, -0.3], [0.112, -0.18], [0.094, -0.04], [0.098, 0.1], [0.128, 0.22], [0.138, 0.33], [0.105, 0.43], [0.05, 0.485], [0, 0.5]] as const;

/** How fine the shapes are. */
const DETAIL = {
  full: { neuron: 'light', rings: 60, sides: 44, subunit: 10, vesicle: [16, 11], waiting: 24, ball: [36, 24] },
  light: { neuron: 'far', rings: 42, sides: 32, subunit: 7, vesicle: [12, 8], waiting: 18, ball: [24, 16] },
} as const;

/** Lane of the dendrite of B that carries the spine, which tells it apart from the others. */
const TRUNK_LANE = -1;

export interface HebbianShapes {
  neurons: Record<Side, NeuronModel>;
  /** Both nuclei with their small nucleoli. Zones tell them apart: 0 and 1 for A, 2 and 3 for B. */
  nuclei: BufferGeometry;
  /** Bulb and spine, with the attribute `grow`. Their last indices, from `neck` on, belong to the neck. */
  heads: Record<Side, BufferGeometry>;
  neck: Record<Side, number>;
  /** Outlines of both, for the cut membrane, at size 1. */
  outlines: Record<Side, { x: number; radius: number }[]>;
  courses: Record<Side, Course>;
  subunit: BufferGeometry;
  waiting: Waiting[];
  vesicle: readonly [number, number];
}

/** The way of the light through the spine and its neck, and along the dendrite to the body of B, in the scene. */
export const inputWay = () => new CatmullRomCurve3([[1.6, 0, 0], [JOINTS.receiver - 0.4, 0, 0], [7.7, -1.1, -0.1], [8.35, -3.4, -0.6], [...STANDS.receiver.at] as const].map(([x, y, z]) => new Vector3(x, y, z)), false, 'centripetal');

/** Places in the scene that the axon of A passes on its way to the bulb. */
const AXON_WAY: readonly Spot[] = [[-9.5, 2.2, -1.2], [-9.1, 0.75, -0.7], [-8.4, 0.08, -0.15], [JOINTS.sender, 0, 0], [JOINTS.sender + 0.05, 0, 0]];
/** The dendrite of B that carries the spine, from the cell body upwards, and the axon of B. */
const TRUNK_WAY: readonly Spot[] = [[8.35, -4.8, -0.9], [8.5, -3, -0.4], [8.55, 0, 0], [8.95, 3.4, -0.3], [9.9, 7.4, -1], [10.4, 12, -1.8], [9.6, 18, -2.4], [10.4, 25, -3], [9.8, 32, -3.4]];
const RECEIVER_AXON: readonly Spot[] = [[12, -6.5, -1], [15.4, -7.9, -0.8], [19.6, -9, -1.2], [23.6, -8.4, -1.4]];

/** Grows two additional limbs of B in place of what usually ends an axon: the dendrite with the spine, and its neck. */
const growTrunk: GrowEnding = ({ random, at, heading, radius, along, step }) => {
  const stand = STANDS.receiver;
  /** Creates a limb whose distances count down towards the cell body, like those of every dendrite. */
  const limb = (places: readonly Spot[], start: number, thick: (share: number, way: number) => number): Limb => {
    const points = smoothLine(seenFrom(stand, places).map((place) => new Vector3(...place)), step);
    const ways = distances(points, start);
    const total = ways.at(-1)! - start;
    return { points, radii: ways.map((way) => thick((way - start) / total, way) / stand.scale), along: ways.map((way) => -way), zones: ways.map(() => ZONES.dendrites), lane: TRUNK_LANE };
  };
  const trunk = limb(TRUNK_WAY, 0.65, (share, way) => mix(1.12, 0.5, share) * (1 + 0.04 * Math.sin(way * 3)) + 0.7 * Math.exp(-Math.max(0, way - 0.7) / 0.5));
  const branch = trunk.points.reduce((best, point, index) => {
    const goal = new Vector3(...seenFrom(stand, [[8.55, 0, 0]])[0]!);
    return point.distanceTo(goal) < trunk.points[best]!.distanceTo(goal) ? index : best;
  }, 0);
  const neck = limb([[8.4, 0, 0], [7.4, 0, 0], [JOINTS.receiver, 0, 0]], -trunk.along[branch]!, (share) => mix(0.62, NECK * 0.985, ease(clamp01(share * 1.6))));
  const ends = growTerminals(random, at, heading, 2, radius, along, step);
  return { limbs: [...ends.limbs, trunk, neck], bulbs: ends.bulbs };
};

/**
 * How far each dendrite is bent aside, in radians, so that none of them crosses the synapse in the picture. The numbers
 * are those of the lanes that `growNeuron` gives its six dendrites.
 */
const BENDS: Record<Side, readonly number[]> = { sender: [0.1, 0.25, 0.75, 0, 0, 0], receiver: [0.5, 1.2, 0, 0.35, 0.15, 0] };

/** Bends the dendrites of a neuron aside, more and more with the distance from its body. */
function arrange(side: Side, { cell }: NeuronModel) {
  const [places, lanes, along] = [cell.getAttribute('position'), cell.getAttribute('lane'), cell.getAttribute('along')];
  const [normals, auras] = [cell.getAttribute('normal'), cell.getAttribute('aura')];
  const point = new Vector3();
  for (let item = 0; item < places.count; item += 1) {
    if (along.getX(item) >= 0) continue;
    point.fromBufferAttribute(places, item);
    const distance = point.length();
    const lane = lanes.getX(item);
    if (lane < 0) continue;
    const dendrite = Math.round(lane * 6);
    // Near the body the lanes blend into one another, so only what is clearly part of a dendrite moves.
    const angle = (BENDS[side][dendrite] ?? 0) * ease(clamp01((distance - 1.45) / 1.7));
    if (angle === 0) continue;
    for (const list of [places, normals, auras]) {
      point.fromBufferAttribute(list, item).applyAxisAngle(FORWARD, angle);
      list.setXYZ(item, point.x, point.y, point.z);
    }
  }
}

/** Joins the nuclei of both neurons, in their places, into one shape. */
function buildNuclei([across, down]: readonly [number, number]): BufferGeometry {
  const parts = (['sender', 'receiver'] as const).flatMap((side, item) =>
    [NUCLEUS, NUCLEOLUS].map(({ at, radius }, ball) => ({ zone: item * 2 + ball, geometry: new SphereGeometry(radius, across, down).translate(at[0], at[1], at[2]).applyMatrix4(standMatrix(STANDS[side])) })),
  );
  // The nuclei come first, so that each nucleolus is drawn over its nucleus.
  parts.sort((a, b) => (a.zone % 2) - (b.zone % 2));
  const [position, normal, zone, index] = [[] as number[], [] as number[], [] as number[], [] as number[]];
  for (const { zone: number, geometry } of parts) {
    const first = zone.length;
    position.push(...geometry.getAttribute('position').array);
    normal.push(...geometry.getAttribute('normal').array);
    for (let item = 0; item < geometry.getAttribute('position').count; item += 1) zone.push(number);
    index.push(...Array.from(geometry.index!.array, (item) => item + first));
    geometry.dispose();
  }
  const result = new BufferGeometry();
  result.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  result.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3));
  result.setAttribute('aura', result.getAttribute('normal'));
  result.setAttribute('zone', new BufferAttribute(new Float32Array(zone), 1));
  for (const name of ['along', 'lane']) result.setAttribute(name, new BufferAttribute(new Float32Array(zone.length), 1));
  result.setIndex(index);
  return result;
}

const built = new Map<Detail, HebbianShapes>();

/** Returns the shapes of this scene, built on the first call. */
export function hebbianShapes(detail: Detail): HebbianShapes {
  const known = built.get(detail);
  if (known) return known;
  const { neuron, rings, sides, subunit, vesicle, waiting, ball } = DETAIL[detail];
  const neurons = {
    sender: growNeuron({ seed: 5, detail: neuron, smooth: true, axon: seenFrom(STANDS.sender, AXON_WAY), ending: () => ({ limbs: [], bulbs: [] }) }),
    receiver: growNeuron({ seed: 8, detail: neuron, axon: seenFrom(STANDS.receiver, RECEIVER_AXON), sleeves: [[2.2, 3.7]], ending: growTrunk }),
  };
  arrange('sender', neurons.sender);
  arrange('receiver', neurons.receiver);
  const joint = { sender: neurons.sender.reach.axon - 0.05 / STANDS.sender.scale, receiver: neckEnd(neurons.receiver) };
  const courses: Record<Side, Course> = {
    sender: (x) => joint.sender + (x - JOINTS.sender) / STANDS.sender.scale,
    receiver: (x) => joint.receiver - (JOINTS.receiver - x) / STANDS.receiver.scale,
  };
  const row = sides + 1;
  /** Builds the bulb or the spine, and finds where its neck begins. */
  const head = (side: Side) => {
    const points = sampleOutline(side, rings);
    const geometry = createGrowingSurface(points.map((_, index) => index), sides, (position, around, share) => {
      const { x, radius } = pointBetween(points, position);
      return headPoint(side, x, radius, around, mix(SIZES.least, SIZES.most, share), courses[side]);
    });
    const neck = points.findIndex(({ x }) => Math.abs(x) > Math.abs(JOINTS[side]) - 0.75);
    return { geometry, neck: (geometry.index!.count / (points.length - 1)) * neck, row };
  };
  const heads = { sender: head('sender'), receiver: head('receiver') };
  const shapes: HebbianShapes = {
    neurons,
    nuclei: buildNuclei(ball),
    heads: { sender: heads.sender.geometry, receiver: heads.receiver.geometry },
    neck: { sender: heads.sender.neck, receiver: heads.receiver.neck },
    outlines: { sender: sampleOutline('sender', 150), receiver: sampleOutline('receiver', 150) },
    courses,
    // Lies along the x axis, with its head towards the cleft.
    subunit: createTurned(SUBUNIT, subunit).rotateZ(Math.PI / 2),
    waiting: scatterVesicles(waiting),
    vesicle,
  };
  built.set(detail, shapes);
  return shapes;
}

/** Returns the distance of the end of the spine's neck, counted like that of all dendrites. */
function neckEnd({ cell }: NeuronModel): number {
  const [places, along, lane] = [cell.getAttribute('position'), cell.getAttribute('along'), cell.getAttribute('lane')];
  const goal = new Vector3(...seenFrom(STANDS.receiver, [[JOINTS.receiver, 0, 0]])[0]!);
  let [best, nearest] = [0, Infinity];
  const point = new Vector3();
  for (let item = 0; item < places.count; item += 1) {
    if (lane.getX(item) > TRUNK_LANE + 0.01) continue;
    const distance = point.fromBufferAttribute(places, item).distanceTo(goal);
    if (distance < nearest) [best, nearest] = [along.getX(item), distance];
  }
  return best;
}

/** Fills in the cut edge of the bulb or the spine beyond its face for a size: the upper or the lower half. */
export function outerCut(points: readonly { x: number; radius: number }[], side: Side, upper: boolean, size: number, course: Course, result: CutPoint[]): CutPoint[] {
  const around = upper ? 0 : Math.PI;
  let reach = 0;
  points.forEach(({ x, radius }, index) => {
    const now = sized(side, x, radius, size);
    const y = now.radius * uneven(x, radius, around) * (upper ? 1 : -1);
    const point = result[index]!;
    if (index > 0) reach += Math.hypot(now.x - result[index - 1]!.x, y - result[index - 1]!.y);
    point.x = now.x;
    point.y = y;
    point.z = 0;
    point.reach = reach;
    point.along = course(x);
  });
  return result;
}
