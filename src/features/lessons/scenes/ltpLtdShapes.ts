/**
 * The solid things of the scene "Stronger or weaker synapses" in 3D: the bulb of the sending neuron on the left, the
 * spine on the right, the cleft between them around x = 0. It looks like the synapse of the scene before, but its faces
 * are taller, so that eight receptors find room one above the other and can be counted.
 */
import { CatmullRomCurve3, LatheGeometry, Vector2, Vector3, type BufferGeometry } from 'three';
import { clamp01, ease, mix } from '../drawing/motion.ts';
import type { Spot } from '../stage3d/cameraPath.ts';
import { createSurface, type SurfacePoint } from '../stage3d/glassShapes.ts';
import type { CutPoint } from '../stage3d/membraneCut.ts';
import { createRandom } from '../stage3d/random.ts';

/** Half the distance between the middles of the two membranes, and how strongly both curve. */
const HALF_GAP = 0.8;
const CURVE = 0.02;
/** Up to this distance from the middle the membranes face each other. Beyond it they bend away. */
export const FACE_EDGE = 3.2;

/** Returns where the membrane of the bulb and that of the spine lie at a distance from the middle. */
export const senderFace = (y: number) => -HALF_GAP - CURVE * y * y;
export const spineFace = (y: number) => HALF_GAP - CURVE * y * y;

/** Heights of the AMPA receptors, in the order of `AMPA_ROLES`: two that stay, two that LTD removes, two that LTP adds. */
export const AMPA_AT = [0.39, -0.39, 1.95, -1.17, 2.73, -2.73] as const;
export const NMDA_AT = [1.17, -1.95] as const;
/** Half the room that a receptor takes up in the membrane. */
export const AMPA_ROOM = 0.27;
export const NMDA_ROOM = 0.33;

/** Heights at which vesicles are docked in the bulb. Two at a time release glutamate: a pair with the same distance. */
export const DOCKS = [0.5, -0.5, 1.5, -1.5, 2.5, -2.5] as const;
/** Radius of a vesicle with glutamate, and of the bubble that carries a receptor. */
export const VESICLE = 0.38;
export const CARRIER = 0.46;

/** An outline as places [x, distance from the axis], from the middle of the face outwards. */
type Outline = readonly (readonly [x: number, radius: number])[];

/** Returns places on a face, for the start of an outline. The first one mirrors the third, so that the tip is smooth. */
const facePlaces = (face: (y: number) => number): Outline => [-0.8, 0, 0.8, 1.6, 2.4, 3, 3.24].map((y) => [face(y), y] as const);

const SENDER: Outline = [...facePlaces(senderFace), [-1.38, 3.56], [-2.2, 3.8], [-3.4, 3.62], [-4.8, 2.86], [-6.2, 1.76], [-7.6, 1.02], [-9.2, 0.7], [-11.5, 0.6], [-15, 0.6], [-20, 0.58]];
const SPINE: Outline = [...facePlaces(spineFace), [0.98, 3.5], [1.8, 3.64], [2.9, 3.2], [4.1, 2.2], [5.2, 1.32], [6.2, 0.98], [7.1, 1.06], [7.8, 1.6], [8.2, 2.6], [8.32, 4.1], [8.35, 6.4], [8.35, 9.5], [8.35, 13]];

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
const bend = (x: number) => 0.025 * Math.max(0, -6 - x) ** 2;

/** Radius of the dendrite that the spine grows from. */
const DENDRITE = 1.5;

/** A living surface is never perfectly round. The faces stay smooth, because other things sit on them. */
const uneven = (x: number, radius: number, around: number) =>
  radius * (1 + ease(clamp01((radius - 3.2) / 0.4)) * 0.026 * Math.sin(around * 3 + x * 1.2) + 0.018 * ease(clamp01((Math.abs(x) - 3.4) / 2)) * Math.sin(around * 2 - x * 1.7));

/** Returns the zone of a point: 0 is the face, 1 the rest, 2 the front half that can clear away. `share` tells how much of the front can. */
const zoneAt = (z: number, radius: number, share: number) => ease(clamp01((radius - 2.8) / 0.6)) * (1 + ease(clamp01((z + 0.12) / 0.4)) * share);

/** Returns a point on the axon and its bulb. */
function senderPoint(x: number, radius: number, around: number): SurfacePoint {
  const wide = uneven(x, radius, around);
  const z = wide * Math.sin(around);
  return { at: new Vector3(x, wide * Math.cos(around) + bend(x), z - bend(x) * 0.35), zone: zoneAt(z, x < -1.3 ? 9 : radius, ease(clamp01((x + 7.6) / 2.6))), along: x };
}

/**
 * Returns a point on the spine and on the dendrite it grows from, which runs upwards and downwards. This outline leads
 * to the right, so its angle runs the other way round: the surface then faces outwards, like that of the bulb.
 */
function spinePoint(x: number, radius: number, angleBack: number): SurfacePoint {
  const around = -angleBack;
  const wide = uneven(x, radius, around);
  const [y, side] = [wide * Math.cos(around), wide * Math.sin(around)];
  // Beyond the neck the surface wraps around the dendrite.
  const wrapped = x < 5.6 ? 0 : ease(clamp01((radius - 1) / 2));
  const limit = DENDRITE * 2.7;
  const angle = (limit * Math.tanh(side / limit)) / DENDRITE;
  return {
    // The dendrite sways a little on its way.
    at: new Vector3(x + wrapped * (DENDRITE * (1 - Math.cos(angle)) + 0.03 * y * y - 0.1 * y), y, mix(side, DENDRITE * Math.sin(angle), wrapped)),
    zone: zoneAt(side, x > 0.98 ? 9 : radius, 1 - ease(clamp01((x - 4.4) / 2))),
    along: x + Math.max(0, radius - 1.4) * wrapped,
  };
}

/** How fine the shapes are. */
const DETAIL = {
  full: { rings: 96, sides: 72, protein: [14, 16], vesicle: [20, 14], reserve: 18 },
  light: { rings: 60, sides: 44, protein: [9, 11], vesicle: [14, 10], reserve: 14 },
} as const;
export type Detail = keyof typeof DETAIL;

/** Outline of a receptor's subunit along its axis: a large head on the side of the cleft and a smaller one inside. */
const SUBUNIT = [[-0.5, 0], [-0.485, 0.05], [-0.43, 0.105], [-0.33, 0.138], [-0.22, 0.128], [-0.1, 0.098], [0.04, 0.094], [0.18, 0.112], [0.3, 0.12], [0.4, 0.1], [0.47, 0.052], [0.5, 0]] as const;

export interface LtpLtdShapes {
  sender: BufferGeometry;
  spine: BufferGeometry;
  /** One subunit, lying along the x axis with its head towards negative x. */
  subunit: BufferGeometry;
  /** Outlines where the membranes are cut, from the edge of the face outwards, above and below the middle. */
  senderCut: CutPoint[][];
  spineCut: CutPoint[][];
  /** Places of the vesicles that wait inside the bulb. */
  reserve: Spot[];
  /** Corners around and rings of a vesicle. */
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

/** Scatters vesicles in the bulb, behind the docked ones. In the picture they hardly cover one another. */
function scatterVesicles(count: number, points: readonly Vector2[]): Spot[] {
  const random = createRandom(9);
  const places: Spot[] = [];
  for (let attempt = 0; attempt < 6000 && places.length < count; attempt += 1) {
    const x = random.between(-6, -3.15);
    const room = points.find((point) => point.x < x && point.y > 0.5 && point.x < -2)!.y - VESICLE - 0.24;
    const [y, z] = [random.between(-room, room), random.between(-0.8, 0.55)];
    if (Math.hypot(y, z) > room) continue;
    if (places.some((other) => Math.hypot(other[0] - x, other[1] - y) < VESICLE * 2)) continue;
    places.push([x, y, z]);
  }
  return places;
}

const built = new Map<Detail, LtpLtdShapes>();

/** Returns the shapes of this scene, built on the first call. */
export function ltpLtdShapes(detail: Detail): LtpLtdShapes {
  const known = built.get(detail);
  if (known) return known;
  const { rings, sides, protein, vesicle, reserve } = DETAIL[detail];
  /** Builds the surface of one of the two cells from its outline. */
  const surface = (outline: Outline, place: typeof senderPoint) => {
    const points = sampleOutline(outline, rings);
    return createSurface(points.map((_, index) => index), sides, (position, around) => {
      const { x, radius } = pointBetween(points, position);
      return place(x, radius, around);
    });
  };
  const [senderLine, spineLine] = [sampleOutline(SENDER, 220), sampleOutline(SPINE, 220)];
  const [around, down] = protein;
  const line = new CatmullRomCurve3(SUBUNIT.map(([x, radius]) => new Vector3(radius, x, 0)));
  const shapes: LtpLtdShapes = {
    sender: surface(SENDER, senderPoint),
    spine: surface(SPINE, spinePoint),
    subunit: new LatheGeometry(line.getPoints(down).map(({ x, y }) => new Vector2(Math.max(0, x), y)), around).rotateZ(-Math.PI / 2),
    senderCut: outerCut(senderLine, senderPoint),
    spineCut: outerCut(spineLine, spinePoint),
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
