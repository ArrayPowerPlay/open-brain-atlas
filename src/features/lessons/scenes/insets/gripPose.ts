/**
 * The right hand of "Moving your hand" and the cup it closes around, in three dimensions and in centimetres. We look at it
 * the way its owner does: the arm comes from the right, the palm faces us, the thumb is on top. The palm and the fingers
 * are behind the cup, the thumb is in front. x goes to the right, y away from us, z up; the cup stands around the z axis.
 *
 * Only the joints turn, so no finger ever gets longer. How far each joint is bent at the end is not typed in but worked
 * out: every bone turns until it touches the cup.
 */
import { handMovement, phaseRange } from '../../../../data/lessons/index.ts';
import { clamp01, mix, ramp } from '../../drawing/motion.ts';
import type { Point } from '../../drawing/geometry.ts';
import { RELEASE } from './timing.ts';

export type Vec = readonly [x: number, y: number, z: number];

/** After the messenger has crossed over, the muscle shortens and the hand closes. */
export const CLOSE = { start: RELEASE + 0.7, end: RELEASE + 2.7 };
/** A moment at which the hand is still open. */
export const BEFORE = phaseRange(handMovement, 'muscle').start;

/** The cup: heights of floor and rim, and the outer radius at both. */
export const CUP = { bottom: -4.9, top: 4.9, narrow: 2.85, wide: 3.25 };
/** Returns the outer radius of the cup at a height. */
export const cupRadius = (z: number) => mix(CUP.narrow, CUP.wide, clamp01((z - CUP.bottom) / (CUP.top - CUP.bottom)));

/** Angle from which we look down on the cup, and how centimetres become units of the picture. */
const TILT = (13 * Math.PI) / 180;
export const VIEW = { x: 68, y: 65, scale: 9.6 };
/** Returns where a place appears in the picture. */
export const toScreen = ([x, y, z]: Vec): Point => ({ x: VIEW.x + x * VIEW.scale, y: VIEW.y - (z * Math.cos(TILT) + y * Math.sin(TILT)) * VIEW.scale });

export interface Digit {
  name: 'index' | 'middle' | 'ring' | 'little' | 'thumb';
  joints: readonly Vec[];
  /** Thickness (radius) at each joint. */
  radii: readonly number[];
  /** How far each joint is bent, in degrees. */
  bends: readonly number[];
  /** How far the end of the digit has come round to our side of the cup, from 0 to 1. */
  front: number;
}

const rad = (degrees: number) => (degrees * Math.PI) / 180;
/** Direction of the palm behind the cup, in degrees against the clock as seen from above: 180 points to the left. */
const PALM_HEADING = 176;

/** Knuckle in the closed hand, lengths of the three bones, thickness, bends of the open hand, how much
 * the finger slants upwards in degrees, and how much more it does in the open hand, where the fingers are spread. */
const FINGERS = [
  { name: 'index', knuckle: [-1.75, 4.45, 2.95], bones: [4, 2.3, 1.75], radii: [0.95, 0.86, 0.78, 0.66], open: [12, 34, 22], slant: 2, spread: 5 },
  { name: 'middle', knuckle: [-2.1, 4.4, 1], bones: [4.45, 2.65, 1.85], radii: [0.98, 0.88, 0.8, 0.68], open: [18, 38, 24], slant: 0, spread: 1 },
  { name: 'ring', knuckle: [-1.8, 4.4, -0.95], bones: [4.15, 2.6, 1.85], radii: [0.93, 0.85, 0.77, 0.65], open: [18, 38, 24], slant: -1, spread: -3 },
  { name: 'little', knuckle: [-1.1, 4.35, -2.8], bones: [3.35, 2, 1.65], radii: [0.85, 0.74, 0.67, 0.56], open: [14, 34, 22], slant: -2, spread: -6 },
] as const;

/** Returns the joints of a finger whose bones head in the given directions, seen from above. */
function layOut(knuckle: Vec, bones: readonly number[], headings: readonly number[], slant: number): Vec[] {
  const joints: Vec[] = [knuckle];
  bones.forEach((length, index) => {
    const [x, y, z] = joints.at(-1)!;
    const flat = length * Math.cos(rad(slant));
    joints.push([x + Math.cos(rad(headings[index]!)) * flat, y + Math.sin(rad(headings[index]!)) * flat, z + Math.sin(rad(slant)) * length]);
  });
  return joints;
}

/** Returns the distance between the middle axis of the cup and a bone, as seen from above. */
function axisDistance([ax, ay]: Vec, [bx, by]: Vec): number {
  const [dx, dy] = [bx - ax, by - ay];
  const share = clamp01(-(ax * dx + ay * dy) / (dx * dx + dy * dy));
  return Math.hypot(ax + dx * share, ay + dy * share);
}

/** Bends of the closed hand: joint by joint, each bone turns towards the cup until its skin touches the glass. */
const CLOSED = FINGERS.map(({ knuckle, bones, radii, slant }) => {
  const bends: number[] = [];
  let from: Vec = knuckle;
  let heading = PALM_HEADING;
  bones.forEach((length, index) => {
    let [least, most] = [0, 90];
    for (let round = 0; round < 24; round += 1) {
      const bend = (least + most) / 2;
      const to = layOut(from, [length], [heading + bend], slant)[1]!;
      const room = axisDistance(from, to) - cupRadius((from[2] + to[2]) / 2) - (radii[index]! + radii[index + 1]!) / 2;
      if (room > 0.04) least = bend;
      else most = bend;
    }
    heading += least;
    bends.push(least);
    from = layOut(from, [length], [heading], slant)[1]!;
  });
  return bends;
});

/** The thumb: directions of its three bones, open and closed. `heading` as for the fingers, `rise` in degrees upwards. */
const THUMB = {
  root: [6.2, -0.15, 1.5],
  bones: [4.4, 3.1, 2.3],
  radii: [1.35, 1.08, 0.95, 0.74],
  open: [{ heading: 236, rise: 26 }, { heading: 222, rise: 30 }, { heading: 212, rise: 26 }],
  closed: [{ heading: 236, rise: 17 }, { heading: 189, rise: 9 }, { heading: 171, rise: 2 }],
} as const;

/** How far the open hand is away from where it holds the cup. */
const AWAY: Vec = [2.8, 1.2, 0.2];
const WRIST: Vec = [7.6, 2.2, -0.5];

/** Returns the pose of the hand at a moment of the lesson. */
export function gripAt(time: number) {
  // The hand arrives a little before the last joint is bent, as real hands do.
  const reach = 1 - ramp(time, CLOSE.start, CLOSE.end - 0.35);
  const place = ([x, y, z]: Vec): Vec => [x + AWAY[0] * reach, y + AWAY[1] * reach, z + AWAY[2] * reach];
  const fingers = FINGERS.map(({ name, knuckle, bones, radii, open, slant, spread }, finger): Digit => {
    // The index finger leads, the others follow within a fraction of a second.
    const close = ramp(time, CLOSE.start + 0.15 + finger * 0.07, CLOSE.end - 0.21 + finger * 0.07);
    const bends = open.map((bend, joint) => mix(bend, CLOSED[finger]![joint]!, close));
    let heading = PALM_HEADING;
    const headings = bends.map((bend) => (heading += bend));
    return { name, joints: layOut(place(knuckle), bones, headings, slant + spread * (1 - close)), radii, bends, front: ramp(headings[2]!, 260, 284) };
  });
  const close = ramp(time, CLOSE.start + 0.1, CLOSE.end);
  const joints: Vec[] = [place(THUMB.root)];
  THUMB.bones.forEach((length, index) => {
    const [from, to] = [THUMB.open[index]!, THUMB.closed[index]!];
    const [heading, rise] = [rad(mix(from.heading, to.heading, close)), rad(mix(from.rise, to.rise, close))];
    const [x, y, z] = joints.at(-1)!;
    joints.push([x + Math.cos(heading) * Math.cos(rise) * length, y + Math.sin(heading) * Math.cos(rise) * length, z + Math.sin(rise) * length]);
  });
  const thumb: Digit = { name: 'thumb', joints, radii: THUMB.radii, bends: [], front: 1 };
  return { fingers, thumb, wrist: place(WRIST) };
}
