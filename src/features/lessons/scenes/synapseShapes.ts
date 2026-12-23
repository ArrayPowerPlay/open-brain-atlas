/**
 * The solid things of the synapse scene in 3D: the axon with its bulb on the left, the spine of the next neuron on the
 * right, the cleft between them around x = 0, and an astrocyte above. A signal crosses from left to right.
 */
import { CatmullRomCurve3, LatheGeometry, Vector2, Vector3, type BufferGeometry } from 'three';
import { clamp01, ease, mix } from '../drawing/motion.ts';
import type { Spot } from '../stage3d/cameraPath.ts';
import { createSurface, growStar, type Arm, type SurfacePoint } from '../stage3d/glassShapes.ts';
import type { CutPoint } from '../stage3d/membraneCut.ts';
import { createRandom } from '../stage3d/random.ts';

/** Half the distance between the middles of the two membranes. */
const HALF_GAP = 0.75;
/** How strongly the two membranes curve, the same on both sides, so that the cleft is equally wide everywhere. */
const CURVE = 0.03;
/** Up to this distance from the middle the membranes face each other. Beyond it they bend away. */
export const FACE_EDGE = 2.47;

/** Returns where the membrane of the bulb and that of the next neuron lie at a distance from the middle. */
export const senderFace = (y: number) => -HALF_GAP - CURVE * y * y;
export const receiverFace = (y: number) => HALF_GAP - CURVE * y * y;

/** Heights of the parts along the two membranes. */
export const RELEASE_SITES = [-1.5, 0, 1.5] as const;
export const CALCIUM_CHANNELS = [-0.75, 0.75] as const;
export const TRANSPORTERS = [-2.2, 2.2] as const;
export const RECEPTORS = [-1.5, 0, 1.5] as const;
/** Half the width that a protein takes up in the membrane. */
const PROTEIN_ROOM = 0.3;

/** Radius of a vesicle. */
export const VESICLE = 0.38;

/** An outline as places [x, distance from the axis], from the middle of the face outwards. */
type Outline = readonly (readonly [x: number, radius: number])[];

/** Returns places on a face, for the start of an outline. The first one mirrors the third, so that the tip is smooth. */
const facePlaces = (face: (y: number) => number): Outline => [-0.6, 0, 0.6, 1.2, 1.8, 2.3, 2.5].map((y) => [face(y), y] as const);

const SENDER: Outline = [...facePlaces(senderFace), [-1.28, 2.84], [-2.1, 3.06], [-3.2, 2.92], [-4.4, 2.34], [-5.6, 1.46], [-6.9, 0.86], [-8.4, 0.62], [-11, 0.55], [-14, 0.57], [-19, 0.55]];
const RECEIVER: Outline = [...facePlaces(receiverFace), [0.86, 2.72], [1.6, 2.86], [2.6, 2.5], [3.6, 1.72], [4.6, 1.04], [5.6, 0.78], [6.5, 0.86], [7.2, 1.35], [7.6, 2.3], [7.72, 3.8], [7.75, 6], [7.75, 9], [7.75, 12]];

/** The outline as a smooth line with evenly spaced points, starting in the middle of the face. */
function sampleOutline(outline: Outline, count: number): Vector2[] {
  const line = new CatmullRomCurve3(outline.map(([x, radius]) => new Vector3(x, radius, 0)), false, 'centripetal');
  const points = line.getSpacedPoints(count).filter(({ y }) => y > 0.01).map(({ x, y }) => new Vector2(x, y));
  return [new Vector2(outline[1]![0], 0.0005), ...points];
}

/** Returns the point of a row of points at a position between two indices. */
function pointBetween(points: readonly Vector2[], position: number): { x: number; radius: number } {
  const first = Math.min(points.length - 2, Math.max(0, Math.floor(position)));
  const [from, to] = [points[first]!, points[first + 1]!];
  return { x: mix(from.x, to.x, position - first), radius: mix(from.y, to.y, position - first) };
}

/** How far the axon has bent upwards at a place. */
const bend = (x: number) => 0.03 * Math.max(0, -5.4 - x) ** 2;

/** Radius of the dendrite that the spine grows from. */
const DENDRITE = 1.3;

/** A living surface is never perfectly round. The faces stay smooth, because other things sit on them. */
const uneven = (x: number, radius: number, around: number) =>
  radius * (1 + ease(clamp01((radius - 2.5) / 0.4)) * 0.028 * Math.sin(around * 3 + x * 1.4) + 0.018 * ease(clamp01((Math.abs(x) - 3) / 2)) * Math.sin(around * 2 - x * 1.9));

/** Parts of the two cells that shine on their own: the face at the cleft, the rest, and the front half that can clear away. */
export const ZONES = { face: 0, back: 1, front: 2 } as const;

/** Returns the zone of a point. `share` tells how much of the front can clear away here. */
const zoneAt = (z: number, radius: number, share: number) => ease(clamp01((radius - 2.1) / 0.6)) * (1 + ease(clamp01((z + 0.12) / 0.4)) * share);

/** Returns a point on the axon and its bulb. */
function senderPoint(x: number, radius: number, around: number): SurfacePoint {
  const wide = uneven(x, radius, around);
  const z = wide * Math.sin(around);
  return { at: new Vector3(x, wide * Math.cos(around) + bend(x), z - bend(x) * 0.35), zone: zoneAt(z, x < -1.2 ? 9 : radius, ease(clamp01((x + 7) / 2.4))), along: x };
}

/**
 * Returns a point on the spine and on the dendrite it grows from, which runs upwards and downwards. This outline leads
 * to the right, so its angle runs the other way round: the surface then faces outwards, like that of the bulb.
 */
function receiverPoint(x: number, radius: number, angleBack: number): SurfacePoint {
  const around = -angleBack;
  const wide = uneven(x, radius, around);
  const [y, side] = [wide * Math.cos(around), wide * Math.sin(around)];
  // Beyond the neck the surface wraps around the dendrite.
  const wrapped = x < 5 ? 0 : ease(clamp01((radius - 0.8) / 2));
  const limit = DENDRITE * 2.7;
  const way = limit * Math.tanh(side / limit);
  const angle = way / DENDRITE;
  return {
    // The dendrite sways a little on its way.
    at: new Vector3(x + wrapped * (DENDRITE * (1 - Math.cos(angle)) + 0.035 * y * y - 0.12 * y), y, mix(side, DENDRITE * Math.sin(angle), wrapped)),
    zone: zoneAt(side, x > 0.86 ? 9 : radius, 1 - ease(clamp01((x - 3.8) / 2))),
    along: x + Math.max(0, radius - 1.2) * wrapped,
  };
}

/** How fine the shapes are. */
const DETAIL = {
  full: { rings: 96, sides: 72, star: { sides: 14, step: 0.13, ball: [40, 28] }, protein: [14, 16], vesicle: [20, 14], reserve: 20 },
  light: { rings: 60, sides: 44, star: { sides: 9, step: 0.22, ball: [26, 18] }, protein: [9, 11], vesicle: [14, 10], reserve: 16 },
} as const;
export type Detail = keyof typeof DETAIL;

/** Centre and radius of the astrocyte's body, and the end of its foot at the cleft. */
export const ASTROCYTE = { at: [3.7, 4.75, -1.9], radius: 0.82, foot: [0.05, 3.2, -0.05] } as const;

/** Creates an arm of the astrocyte that starts inside its body. */
const arm = (places: readonly Spot[], from: number, to: number, foot?: number): Arm => ({ places, from, to, foot });
const { at: BODY } = ASTROCYTE;
const ASTROCYTE_ARMS: readonly Arm[] = [
  arm([BODY, [2.5, 4.62, -1.4], [1.2, 4.25, -0.6], [0.35, 3.75, -0.12], ASTROCYTE.foot], 0.3, 0.085, 0.09),
  arm([[1.2, 4.25, -0.6], [0.5, 4.6, -1.1], [-0.6, 4.65, -1.6], [-1.6, 5.05, -2]], 0.12, 0.03),
  arm([[1.9, 4.5, -1], [1.3, 5.1, -1.5], [0.4, 5.6, -2]], 0.1, 0.03),
  arm([[-0.6, 4.65, -1.6], [-1.1, 4.45, -1.5], [-1.7, 4.3, -1.6]], 0.06, 0.025),
  arm([BODY, [2.9, 5.7, -2.3], [2.3, 6.6, -2.6], [1.2, 7.5, -3]], 0.28, 0.05),
  arm([[2.3, 6.6, -2.6], [2.5, 7.4, -2.9], [2.9, 8.4, -3.4]], 0.15, 0.04),
  arm([BODY, [4.3, 5.8, -2.4], [4.6, 6.8, -2.7], [5.3, 8, -3]], 0.28, 0.05),
  arm([BODY, [4.8, 4.9, -2.3], [5.9, 5.3, -2.9], [7, 6.2, -3.4]], 0.28, 0.05),
  arm([[5.9, 5.3, -2.9], [6.7, 5, -3.1], [7.6, 5, -3.6]], 0.15, 0.04),
  arm([BODY, [4.2, 3.9, -2.3], [4.9, 3.1, -2.8], [5.3, 2, -3.1]], 0.26, 0.04),
  arm([[4.9, 3.1, -2.8], [5.7, 2.9, -3.2], [6.4, 2.2, -3.6]], 0.13, 0.04),
  arm([BODY, [3.2, 3.9, -2.6], [2.9, 3.1, -3.2], [2.2, 2.4, -3.6]], 0.24, 0.04),
];

/** Outline of a protein's subunit along its axis: a large head on the side of the cleft and a smaller one inside. */
const SUBUNIT = [[-0.5, 0], [-0.485, 0.05], [-0.43, 0.105], [-0.33, 0.138], [-0.22, 0.128], [-0.1, 0.098], [0.04, 0.094], [0.18, 0.112], [0.3, 0.12], [0.4, 0.1], [0.47, 0.052], [0.5, 0]] as const;

export interface SynapseShapes {
  sender: BufferGeometry;
  receiver: BufferGeometry;
  astrocyte: BufferGeometry;
  /** One subunit, lying along the x axis with its head towards negative x. */
  subunit: BufferGeometry;
  /** Outlines where the membranes are cut, from the edge of the face outwards, above and below the middle. */
  senderCut: CutPoint[][];
  receiverCut: CutPoint[][];
  /** Places of the vesicles that wait inside the bulb. */
  reserve: Spot[];
  vesicle: readonly [number, number];
}

/** Returns the cut edge of a shape beyond its face, above and below. */
function outerCut(points: readonly Vector2[], place: typeof senderPoint): CutPoint[][] {
  const outer = points.filter(({ y }, index) => index > 5 && (y > FACE_EDGE || index > points.length / 4));
  return [0, Math.PI].map((around) => {
    let reach = FACE_EDGE;
    let before: Vector3 | undefined;
    return outer.map(({ x, y }) => {
      const { at, along } = place(x, y, around);
      if (before) reach += before.distanceTo(at);
      before = at;
      return { x: at.x, y: at.y, z: at.z, reach, along };
    });
  });
}

/** Waiting vesicles leave this part of the bulb free: the way of the Ca²⁺ behind each channel, and the docked vesicles. */
const isKeptFree = (x: number, y: number) => (x > -3.15 && CALCIUM_CHANNELS.some((channel) => Math.abs(y - channel) < VESICLE + 0.4)) || x > -2.42;

/** Scatters vesicles in the bulb. They lie at different depths, but in the picture they hardly cover one another. */
function scatterVesicles(count: number, points: readonly Vector2[]): Spot[] {
  const random = createRandom(4);
  const places: Spot[] = [];
  for (let attempt = 0; attempt < 6000 && places.length < count; attempt += 1) {
    const x = random.between(-5.3, -2.4);
    const room = points.find((point) => point.x < x && point.y > 0.5 && point.x < -2)!.y - VESICLE - 0.22;
    const [y, z] = [random.between(-room, room), random.between(-0.7, 0.55)];
    if (Math.hypot(y, z) > room || isKeptFree(x, y)) continue;
    if (places.some((other) => Math.hypot(other[0] - x, other[1] - y) < VESICLE * 1.95)) continue;
    places.push([x, y, z]);
  }
  return places;
}

const built = new Map<Detail, SynapseShapes>();

/** Returns the shapes of this scene, built on the first call. */
export function synapseShapes(detail: Detail): SynapseShapes {
  const known = built.get(detail);
  if (known) return known;
  const { rings, sides, star, protein, vesicle, reserve } = DETAIL[detail];
  /** Builds the surface of one of the two cells from its outline. */
  const surface = (outline: Outline, place: typeof senderPoint) => {
    const points = sampleOutline(outline, rings);
    return createSurface(points.map((_, index) => index), sides, (position, around) => {
      const { x, radius } = pointBetween(points, position);
      return place(x, radius, around);
    });
  };
  const [senderLine, receiverLine] = [sampleOutline(SENDER, 220), sampleOutline(RECEIVER, 220)];
  const [around, down] = protein;
  const line = new CatmullRomCurve3(SUBUNIT.map(([x, radius]) => new Vector3(radius, x, 0)));
  const subunit = new LatheGeometry(line.getPoints(down).map(({ x, y }) => new Vector2(Math.max(0, x), y)), around).rotateZ(-Math.PI / 2);
  const shapes: SynapseShapes = {
    sender: surface(SENDER, senderPoint),
    receiver: surface(RECEIVER, receiverPoint),
    astrocyte: growStar(ASTROCYTE, ASTROCYTE_ARMS, star),
    subunit,
    senderCut: outerCut(senderLine, senderPoint),
    receiverCut: outerCut(receiverLine, receiverPoint),
    reserve: scatterVesicles(reserve, senderLine),
    vesicle,
  };
  built.set(detail, shapes);
  return shapes;
}

/** Returns the stretches of a face between things that interrupt it, from bottom to top. */
export function between(gaps: readonly (readonly [centre: number, half: number])[]): [from: number, to: number][] {
  const sorted = [...gaps].sort((a, b) => a[0] - b[0]);
  const edges = [-FACE_EDGE, ...sorted.flatMap(([centre, half]) => [centre - half, centre + half]), FACE_EDGE];
  return Array.from({ length: edges.length / 2 }, (_, index) => [edges[index * 2]!, Math.max(edges[index * 2]!, edges[index * 2 + 1]!)]);
}

/** Room that the proteins of each membrane need. */
export const SENDER_GAPS = [...CALCIUM_CHANNELS, ...TRANSPORTERS].map((y) => [y, y === 2.2 || y === -2.2 ? 0.24 : PROTEIN_ROOM] as const);
export const RECEIVER_GAPS = RECEPTORS.map((y) => [y, PROTEIN_ROOM] as const);
