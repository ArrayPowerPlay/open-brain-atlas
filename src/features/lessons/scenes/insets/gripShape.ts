/**
 * What there is to see of the hand at the cup, as SVG paths: the part behind the glass, the thumb and the fingertips in
 * front of it, nails and creases. The pose comes from gripPose.ts, the outlines from handShape.ts. No React here.
 */
import { clamp01, mix } from '../../drawing/motion.ts';
import type { Point } from '../../drawing/geometry.ts';
import { gripAt, toScreen, VIEW, type Digit, type Vec } from './gripPose.ts';
import { blendBones, chain, layersOf, type Bone, type Layers } from './handShape.ts';

/** Paths of a line that runs across a digit, such as a crease, or of a nail, with how clearly it can be seen. */
interface Mark {
  id: string;
  d: string;
  strength: number;
}

export interface GripShape {
  /** Arm, palm and all four fingers. */
  behind: Layers;
  thumb: Layers;
  /** Where the thumb melts into the palm: its own drawing fades away around this place. */
  thumbRoot: Point;
  /** The ends of the fingers, which come round to our side of the cup. */
  tips: readonly { name: string; layers: Layers; strength: number }[];
  nails: readonly Mark[];
  creases: readonly Mark[];
  /** Lines from the tips of thumb and middle finger to the arm, for the signals that run back. */
  ways: readonly (readonly Point[])[];
  touching: readonly Point[];
}

const units = (radii: readonly number[]) => radii.map((radius) => radius * VIEW.scale);
const flat = (joints: readonly Vec[]) => joints.map(toScreen);
const between = (a: Vec, b: Vec, share: number): Vec => [mix(a[0], b[0], share), mix(a[1], b[1], share), mix(a[2], b[2], share)];
const text = ({ x, y }: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** Returns the box around some joints, with room for skin and glow. */
function boxAround(points: readonly Point[], room: number) {
  const [xs, ys] = [points.map(({ x }) => x), points.map(({ y }) => y)];
  // Whole steps, so that the grid does not shimmer while the finger moves.
  const snap = (value: number) => Math.round(value / 5) * 5;
  return { left: snap(Math.min(...xs) - room), top: snap(Math.min(...ys) - room), right: snap(Math.max(...xs) + room), bottom: snap(Math.max(...ys) + room) };
}

/** Returns the directions of the last bone: along it, across it (upwards), and out of the back of the finger. */
function lastBone({ name, joints }: Digit) {
  const [from, to] = [joints.at(-2)!, joints.at(-1)!];
  const length = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const along: Vec = [(to[0] - from[0]) / length, (to[1] - from[1]) / length, (to[2] - from[2]) / length];
  const level = Math.hypot(along[0], along[1]);
  // The thumb goes round the cup the other way, so the back of it lies on the other side of the bone.
  const side = name === 'thumb' ? -1 : 1;
  const out: Vec = [(side * along[1]) / level, (-side * along[0]) / level, 0];
  return { from, to, along, out };
}

/** Returns the nail of a digit as it looks from here: a rounded plate on the back of the last bone. */
function nailOf(digit: Digit): Mark {
  const { from, to, along, out } = lastBone(digit);
  const radius = digit.radii.at(-1)!;
  const middle = between(from, to, digit.name === 'thumb' ? 0.92 : 0.95);
  const outline = Array.from({ length: 25 }, (_, step) => {
    const angle = (step / 24) * Math.PI * 2;
    // A shape between ellipse and box, as nails are.
    const [forward, across] = [Math.cos(angle), Math.sin(angle)].map((value) => Math.sign(value) * Math.abs(value) ** 0.72) as [number, number];
    const bulge = Math.sqrt(1 - (across * 0.62) ** 2) * radius * 1.02;
    return toScreen([0, 1, 2].map((axis) => middle[axis]! + along[axis]! * forward * radius * 0.95 + (axis === 2 ? across * radius * 0.62 : 0) + out[axis]! * bulge) as unknown as Vec);
  });
  return { id: digit.name, d: `M${outline.map(text).join('L')}Z`, strength: clamp01((0.25 - out[1]) * 2) * digit.front };
}

/** Returns a bow across a digit at a joint, on the side that we see. */
function creaseAt({ name, joints, radii, front }: Digit, joint: number): Mark {
  const [before, here, after] = flat([joints[joint - 1]!, joints[joint]!, joints[joint + 1]!]) as [Point, Point, Point];
  const length = Math.hypot(after.x - before.x, after.y - before.y) || 1;
  const [x, y] = [(after.x - before.x) / length, (after.y - before.y) / length];
  const half = radii[joint]! * VIEW.scale * 0.6;
  const place = (forward: number, across: number) => text({ x: here.x + x * forward - y * across, y: here.y + y * forward + x * across });
  return { id: `${name}-${joint}`, d: `M${place(0, -half)}Q${place(2.4, 0)} ${place(0, half)}`, strength: front };
}

/** Returns the drawing of the hand at a moment of the lesson. */
export function gripShape(time: number): GripShape {
  const { fingers, thumb, wrist } = gripAt(time);
  const beside = (dx: number, dz: number, dy = 0): Point => toScreen([wrist[0] + dx, wrist[1] + dy, wrist[2] + dz]);
  const size = VIEW.scale;
  const bone = (from: Point, to: Point, start: number, end: number): Bone => ({ from, to, start: start * size, end: end * size });
  const knuckles = fingers.map(({ joints }) => toScreen(joints[0]!));
  const palm: Bone[] = [
    ...knuckles.map((knuckle, finger) => bone(beside(-0.4, [1, 0.5, -0.2, -0.9][finger]!), knuckle, 1.3, [1, 1.1, 1.05, 1][finger]!)),
    // The ball of the little finger, wrist and arm. The arm reaches beyond the picture, where a mask lets it fade.
    bone(beside(-1.2, -1.3), beside(-5, -1.9), 1.3, 1.15),
    bone(beside(-0.6, 0.7), beside(1, 0.85), 1.6, 1.5),
    bone(beside(-0.6, -0.9), beside(1, -0.85), 1.6, 1.5),
    bone(beside(1, 0.85), beside(9, -0.1), 1.5, 2.2),
    bone(beside(1, -0.85), beside(9, -2.9), 1.5, 2.2),
  ];
  const all = [...fingers.flatMap(({ joints }) => flat(joints)), beside(9, 1), beside(9, -4)];
  const root = toScreen(thumb.joints[0]!);
  const thumbBones = [bone(beside(0.4, 0.6), root, 1.2, 1.45), ...chain(flat(thumb.joints), units(thumb.radii))];
  const arm = [beside(2, -0.1), beside(4.9, -0.7)];
  return {
    behind: layersOf(blendBones([palm, ...fingers.map(({ joints, radii }) => chain(flat(joints), units(radii)))], 3.5), boxAround(all, 26)),
    thumb: layersOf(blendBones([thumbBones], 4, 3), boxAround([...flat(thumb.joints), beside(0.4, 0.6)], 20)),
    thumbRoot: root,
    tips: fingers.map(({ name, joints, radii, front }) => ({ name, strength: front, layers: front > 0 ? layersOf(blendBones([chain(flat(joints.slice(1)), units(radii.slice(1)))], 1), boxAround(flat(joints.slice(1)), 13), 2) : { outline: '', inner: [] } })),
    nails: [...fingers, thumb].map(nailOf),
    creases: [creaseAt(thumb, 2)],
    ways: [
      [...flat(thumb.joints).reverse(), ...arm],
      [...flat(fingers[1]!.joints).reverse(), beside(-0.5, 0.2), ...arm],
    ],
    touching: [...fingers, thumb].map(({ joints }) => toScreen(joints.at(-1)!)),
  };
}
