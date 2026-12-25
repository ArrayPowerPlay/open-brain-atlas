/**
 * The left hand of "Touch and pain", seen from its back: skeleton, outline, nerve, nails, creases and receptors. The
 * lengths of the bones have the proportions of an adult hand. The hand never moves, so everything is worked out once.
 */
import { curve, type Point } from '../../drawing/geometry.ts';
import { blendBones, chain, contours, layersOf, sampleField, type Bone, type Box } from './handShape.ts';

interface Finger {
  name: 'little' | 'ring' | 'middle' | 'index' | 'thumb';
  /** Knuckle, the joints, and the middle of the fingertip. */
  joints: readonly Point[];
  radii: readonly number[];
}

/** Returns the joints of a finger from its knuckle. Angles are in degrees from straight up, to the right; one per bone. */
function finger(name: Finger['name'], knuckle: Point, bones: readonly (readonly [length: number, angle: number])[], radii: readonly number[]): Finger {
  const joints = [knuckle];
  for (const [length, angle] of bones) {
    const { x, y } = joints.at(-1)!;
    const turn = (angle * Math.PI) / 180;
    joints.push({ x: x + Math.sin(turn) * length, y: y - Math.cos(turn) * length });
  }
  return { name, joints, radii };
}

/** From the little finger on the left to the thumb on the right. */
export const FINGERS: readonly Finger[] = [
  finger('little', { x: 67.5, y: 103 }, [[23, -21], [13.5, -18], [10, -15]], [7, 6, 5.3, 4.4]),
  finger('ring', { x: 82, y: 95 }, [[29, -8], [18.5, -6], [12, -4]], [7.6, 6.9, 6.1, 5]),
  finger('middle', { x: 99, y: 91.5 }, [[31, 0.5], [19.5, 1], [12.5, 1.5]], [8, 7.1, 6.3, 5.2]),
  finger('index', { x: 116, y: 95.5 }, [[28, 9], [17.5, 8], [12, 6]], [7.8, 7, 6.2, 5.1]),
  finger('thumb', { x: 134, y: 121 }, [[22, 34], [15, 27]], [8.8, 7.6, 5.8]),
];

const bone = (from: Point, to: Point, start: number, end: number): Bone => ({ from, to, start, end });
/** Wrist, back of the hand and arm. The thumb grows out of the wrist, with its muscle beside it. */
const PALM: readonly Bone[] = [
  bone({ x: 86, y: 148 }, FINGERS[0]!.joints[0]!, 11, 8),
  bone({ x: 92, y: 148 }, FINGERS[1]!.joints[0]!, 11, 8.6),
  bone({ x: 98, y: 148 }, FINGERS[2]!.joints[0]!, 11, 9),
  bone({ x: 104, y: 148 }, FINGERS[3]!.joints[0]!, 11, 8.8),
  bone({ x: 80.5, y: 140 }, { x: 71.5, y: 112 }, 10, 9),
  bone({ x: 86, y: 146 }, { x: 87, y: 160 }, 11, 9.5),
  bone({ x: 105, y: 146 }, { x: 104, y: 160 }, 11, 9.5),
  bone({ x: 95.5, y: 146 }, { x: 95.5, y: 232 }, 13, 16),
  bone({ x: 87, y: 160 }, { x: 83, y: 232 }, 9.5, 12),
  bone({ x: 104, y: 160 }, { x: 108, y: 232 }, 9.5, 12),
];
const THUMB_ROOT: readonly Bone[] = [bone({ x: 109, y: 144 }, FINGERS[4]!.joints[0]!, 10.5, 7.8), bone({ x: 113, y: 126 }, { x: 123, y: 119 }, 10, 7.5)];

const SKIN = blendBones([PALM, ...FINGERS.map(({ joints, radii }, index) => (index === 4 ? [...THUMB_ROOT, ...chain(joints, radii)] : chain(joints, radii)))], 6, 2.2);
const BOX: Box = { left: 30, top: 5, right: 175, bottom: 255 };

/** Returns how deep a place lies under the skin. It is negative outside the hand. */
export const depthAt = ({ x, y }: Point) => -SKIN(x, y);

export const OUTLINE = contours(sampleField(SKIN, BOX, 1.5), 0);
export const LAYERS = layersOf(SKIN, BOX, 1.5);

const INDEX = FINGERS[3]!;
const INDEX_TIP = INDEX.joints.at(-1)!;
/** The nerve from the tip of the index finger to the arm, as a line of points close together. */
export const NERVE: readonly Point[] = curve([INDEX_TIP, ...INDEX.joints.slice(0, 3).reverse(), { x: 107, y: 120 }, { x: 99, y: 146 }, { x: 97, y: 172 }, { x: 97, y: 206 }], 8);

/** A place of a finger, in its own directions: `along` from the fingertip towards the end, `across` to the right. */
function besideTip({ joints }: Finger, along: number, across: number): Point {
  const [before, tip] = [joints.at(-2)!, joints.at(-1)!];
  const length = Math.hypot(tip.x - before.x, tip.y - before.y);
  const [x, y] = [(tip.x - before.x) / length, (tip.y - before.y) / length];
  return { x: tip.x + x * along - y * across, y: tip.y + y * along + x * across };
}

/** Where the thorn goes in: the right side of the index fingertip. */
export const PRICK_AT = besideTip(INDEX, 1, 3.4);
/** Where the soft ball touches the index finger, from the end of its stroke to the start, and how far out its middle stays. */
export const strokePlace = (share: number, distance: number) => besideTip(INDEX, 5 - 18 * share, 5.2 + distance);

/** Receptors under the skin of the fingertips. `order` is their turn to light up. */
export const RECEPTORS = FINGERS.flatMap((own, index) =>
  Array.from({ length: 9 }, (_, number) => {
    const angle = number * 2.4 + index;
    const reach = (own.radii.at(-1)! - 1.1) * Math.sqrt(number / 8);
    return { ...besideTip(own, Math.cos(angle) * reach * 1.15 - 0.6, Math.sin(angle) * reach), finger: index, order: number };
  }),
);

/** Nails: the middle, the turn in degrees, and half of the width and length. The thumb shows its nail from the side. */
export const NAILS = FINGERS.map((own) => {
  const [before, tip] = [own.joints.at(-2)!, own.joints.at(-1)!];
  const radius = own.radii.at(-1)!;
  const isThumb = own.name === 'thumb';
  return {
    name: own.name,
    at: besideTip(own, 0.2, isThumb ? 1.1 : 0),
    turn: (Math.atan2(tip.x - before.x, before.y - tip.y) * 180) / Math.PI,
    width: radius * (isThumb ? 0.55 : 0.64),
    length: radius * (isThumb ? 0.95 : 0.88),
  };
});

/** Creases over the joints: short curved lines across the finger, two over each middle joint and one over the last. */
export const CREASES = FINGERS.flatMap(({ name, joints, radii }) =>
  joints.slice(1, -1).flatMap((joint, index) => {
    const [before, after] = [joints[index]!, joints[index + 2]!];
    const length = Math.hypot(after.x - before.x, after.y - before.y);
    const [x, y] = [(after.x - before.x) / length, (after.y - before.y) / length];
    const half = radii[index + 1]! * 0.52;
    const isMiddleJoint = index === 0 && name !== 'thumb';
    return (isMiddleJoint ? [-1.5, 1.5] : [0]).map((along) => {
      const place = (forward: number, across: number) => `${(joint.x + x * forward - y * across).toFixed(1)} ${(joint.y + y * forward + x * across).toFixed(1)}`;
      return `M${place(along, -half)}Q${place(along * 2.1 + (isMiddleJoint ? 0 : 1), 0)} ${place(along, half)}`;
    });
  }),
);

/** Knuckles of the four long fingers: a short bow over each, open towards the wrist. */
export const KNUCKLES = FINGERS.slice(0, 4).map(({ joints: [knuckle], radii: [radius] }) => {
  const [{ x, y }, half] = [knuckle!, radius! * 0.55];
  return `M${x - half} ${y + 2.4}Q${x} ${y - 3} ${x + half} ${y + 2.4}`;
});

/** Tendons of the four long fingers: soft ridges from the wrist to the knuckles. */
export const TENDONS = FINGERS.slice(0, 4).map(({ joints: [knuckle] }, index) => {
  const from = { x: 91 + index * 3.4, y: 143 };
  return { from, to: { x: knuckle!.x, y: knuckle!.y + 4 } };
});
