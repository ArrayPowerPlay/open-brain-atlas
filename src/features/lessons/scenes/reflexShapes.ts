/**
 * The bodies of the reflex-arc scene: an arm with a hand, two muscles, a slice of spinal cord with its grey matter, a
 * small brain, a hot plate, and the neurons that join them. All of them lie in one shared space, with the arm at rest;
 * the elbow bends on the graphics card (see bend.ts), and so do the nerves and muscles inside the arm.
 */
import { BufferAttribute, BufferGeometry, TorusGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { clamp01, ease, mix } from '../drawing/motion.ts';
import type { Joint } from '../stage3d/bend.ts';
import type { Spot } from '../stage3d/cameraPath.ts';
import { growStar, type Arm } from '../stage3d/glassShapes.ts';
import { distances, Mesh, smoothLine, tangentAt } from '../stage3d/neuronModel.ts';
import { blend, egg, limb, sculpt, slab, tagged, taper, type Field } from '../stage3d/sculpt.ts';
import { createTurned } from '../stage3d/turnedGlass.ts';

/** Fineness of the shapes: `light` is for phones. */
export type Detail = 'full' | 'light';

/** Returns a unit vector in the picture plane from an angle in degrees. */
const heading = (degrees: number) => [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)] as const;

// ---- Arm ----

export const ELBOW: Spot = [-2.75, -0.75, 0];
/** Directions of the upper arm (to the shoulder), the forearm (to the wrist) and the hand, with the arm at rest. */
const [UPPER, FOREARM, HAND] = [heading(26), heading(186), heading(191)];
const FOREARM_LENGTH = 2;

/** Returns a place next to the upper arm's middle line: how far from the elbow, how far to the upper side, how far to the front. */
const onUpperArm = (way: number, side = 0, front = 0): Spot => [ELBOW[0] + UPPER[0] * way - UPPER[1] * side, ELBOW[1] + UPPER[1] * way + UPPER[0] * side, front];
/** The same for the forearm; `way` runs towards the wrist. */
const onForearm = (way: number, side = 0, front = 0): Spot => [ELBOW[0] + FOREARM[0] * way + FOREARM[1] * side, ELBOW[1] + FOREARM[1] * way - FOREARM[0] * side, front];
const WRIST = onForearm(FOREARM_LENGTH);

const JOINT_TOWARDS = new Vector3(FOREARM[0] - UPPER[0], FOREARM[1] - UPPER[1], 0).normalize();
/** The elbow. */
export const JOINT: Joint = { at: ELBOW, towards: [JOINT_TOWARDS.x, JOINT_TOWARDS.y], soft: 0.6 };

/** How far the hand is rolled towards the viewer, so that all five fingers can be told apart. */
const ROLL = 0.62;
/** Turns a place on the hand (from the wrist: towards the fingers, towards the thumb, towards the back of the hand) into a place in the scene. */
function onHand(forward: number, aside: number, up: number): Spot {
  const [back, front] = [up * Math.cos(ROLL) - aside * Math.sin(ROLL), up * Math.sin(ROLL) + aside * Math.cos(ROLL)];
  return [WRIST[0] + HAND[0] * forward + HAND[1] * back, WRIST[1] + HAND[1] * forward - HAND[0] * back, front];
}

/** Where a finger leaves the palm, its direction towards the thumb in degrees, its length, thickness, and how much it is bent. */
interface Finger {
  base: readonly [forward: number, aside: number];
  fan: number;
  length: number;
  radius: number;
  curl: number;
}
/** Index, middle, ring and little finger. */
const FINGERS: readonly Finger[] = [
  { base: [0.8, 0.29], fan: 9, length: 0.74, radius: 0.1, curl: 1.25 },
  { base: [0.85, 0.095], fan: 0, length: 0.84, radius: 0.104, curl: 0.62 },
  { base: [0.8, -0.1], fan: -9, length: 0.77, radius: 0.099, curl: 0.55 },
  { base: [0.69, -0.28], fan: -20, length: 0.6, radius: 0.086, curl: 0.5 },
];

/** Returns the joints of a finger as places on the hand, with a radius each. */
function fingerPlaces({ base: [forward, aside], fan, length, radius, curl }: Finger): [number, number, number, number][] {
  const places: [number, number, number, number][] = [[forward - 0.2, aside * 0.92, 0.0, radius * 0.95], [forward, aside, 0.02, radius * 1.04]];
  const spread = (fan * Math.PI) / 180;
  let [x, y, z] = [forward, aside, 0.02];
  [0.44, 0.31, 0.25].forEach((share, bone) => {
    const down = curl * [0.16, 0.5, 0.86][bone]!;
    x += Math.cos(spread) * Math.cos(down) * length * share;
    y += Math.sin(spread) * Math.cos(down) * length * share;
    z -= Math.sin(down) * length * share;
    places.push([x, y, z, radius * [0.96, 0.88, 0.76][bone]!]);
  });
  return places;
}
const THUMB: readonly (readonly [number, number, number, number])[] = [
  [0.1, 0.16, -0.05, 0.15], [0.38, 0.44, -0.1, 0.15], [0.66, 0.63, -0.12, 0.115], [0.9, 0.7, -0.11, 0.092],
];

const inScene = (places: readonly (readonly [number, number, number, number])[]) =>
  places.map(([forward, aside, up, radius]) => [...onHand(forward, aside, up), radius] as const);

/** The pad of the index finger, which touches the plate. */
const INDEX = fingerPlaces(FINGERS[0]!).at(-1)!;
export const FINGERTIP: Spot = onHand(INDEX[0], INDEX[1], INDEX[2]);
/** Height of the upper side of the plate: just below the fingertip. */
const PLATE_TOP = FINGERTIP[1] - INDEX[3] - 0.015;

/** Puts more places on a limb, on a smooth curve through the given ones and their radii, so that no ring shows on it. */
function rounded(places: readonly (readonly [...Spot, number])[]): (readonly [...Spot, number])[] {
  const last = places.length - 1;
  const steps = last * 6;
  return Array.from({ length: steps + 1 }, (_, step) => {
    const place = (step / steps) * last;
    const index = Math.min(last - 1, Math.floor(place));
    const share = place - index;
    const around = [index - 1, index, index + 1, index + 2].map((item) => places[Math.min(last, Math.max(0, item))]!);
    return [0, 1, 2, 3].map((axis) => {
      const [a, b, c, d] = around.map((spot) => spot[axis]!) as [number, number, number, number];
      return b + 0.5 * share * (c - a + share * (2 * a - 5 * b + 4 * c - d + share * (3 * (b - c) + d - a)));
    }) as unknown as readonly [...Spot, number];
  });
}

/** Distance to the skin of the whole arm. */
function armField(): Field {
  const fingers = FINGERS.map((finger) => limb(inScene(fingerPlaces(finger))));
  const thumb = limb(inScene(THUMB));
  // The palm is a flat pad of bones that fan out from the wrist, melted into one.
  const palm = [
    limb(inScene([[0.02, 0.1, 0, 0.15], [0.72, 0.28, 0.01, 0.125]])),
    limb(inScene([[0.02, 0.03, 0, 0.15], [0.76, 0.09, 0.02, 0.13]])),
    limb(inScene([[0.02, -0.03, 0, 0.15], [0.72, -0.1, 0.02, 0.125]])),
    limb(inScene([[0.02, -0.1, 0, 0.14], [0.62, -0.27, 0, 0.115]])),
  ];
  const forearm = taper(ELBOW, WRIST, [[0, 0.4], [0.27, 0.44], [0.62, 0.33], [0.9, 0.22], [1, 0.2]]);
  const upperArm = taper(ELBOW, onUpperArm(3.1), [[0, 0.41], [0.22, 0.47], [0.5, 0.54], [0.8, 0.52], [1, 0.46]]);
  return (x, y, z) => {
    const distance = blend(upperArm(x, y, z), forearm(x, y, z), 0.3);
    if (x > WRIST[0] + 0.6) return distance;
    let hand = Infinity;
    for (const bone of palm) hand = hand === Infinity ? bone(x, y, z) : blend(hand, bone(x, y, z), 0.12);
    let digits = Infinity;
    for (const finger of fingers) digits = digits === Infinity ? finger(x, y, z) : blend(digits, finger(x, y, z), 0.03);
    hand = blend(hand, digits, 0.07);
    hand = blend(hand, thumb(x, y, z), 0.13);
    return blend(distance, hand, 0.22);
  };
}

/** Sculpts the arm. Its zone rises from 0 to 1 towards the shoulder, where the arm fades out. */
export const makeArm = (detail: Detail): BufferGeometry =>
  sculpt(armField(), {
    from: [-6.85, -2.3, -1.1],
    to: [0.7, 1.35, 1.1],
    cell: detail === 'full' ? 0.046 : 0.066,
    tag: (x, y) => ({ zone: ease(clamp01(((x - ELBOW[0]) * UPPER[0] + (y - ELBOW[1]) * UPPER[1] - 1.7) / 1.3)) }),
  });

// ---- Muscles ----

/**
 * The muscles that bend and stretch the elbow lie in the upper arm: biceps and brachialis in front, triceps at the back
 * (named so, and measured there, in PMC13148194). A muscle: the way from its origin at the shoulder to where it pulls, where its belly is, and how thick that is. */
interface MusclePlan {
  places: readonly Spot[];
  belly: readonly [middle: number, half: number];
  radius: number;
}
export const MUSCLES = {
  flexor: { places: [onUpperArm(2.75, 0.16), onUpperArm(1.9, 0.23), onUpperArm(1.1, 0.23), onUpperArm(0.42, 0.24), onForearm(0.3, 0.2), onForearm(0.68, 0.14)], belly: [0.4, 0.37], radius: 0.235 },
  extensor: { places: [onUpperArm(2.7, -0.18), onUpperArm(1.9, -0.27), onUpperArm(1.1, -0.25), onUpperArm(0.4, -0.27), onForearm(0.02, -0.29), onForearm(0.3, -0.27)], belly: [0.44, 0.38], radius: 0.185 },
} as const satisfies Record<string, MusclePlan>;
export type MuscleId = keyof typeof MUSCLES;

/** A muscle whose shape can change: `shape(-1..1)` relaxes or contracts it. */
export interface Muscle {
  geometry: BufferGeometry;
  /** Length of the way that a signal takes along it. */
  length: number;
  shape: (contraction: number) => void;
}

/** Builds a muscle. A contracted belly is shorter and thicker, about as much as keeps its volume. */
export function makeMuscle(id: MuscleId, detail: Detail): Muscle {
  const { places, belly: [middle, half], radius } = MUSCLES[id];
  const [rings, sides] = detail === 'full' ? [44, 24] : [30, 16];
  const line = smoothLine(places.map((place) => new Vector3(...place)), 0.03);
  const ways = distances(line, 0);
  const length = ways.at(-1)!;
  /** Middle line and direction at each ring. */
  const spine = Array.from({ length: rings + 1 }, (_, ring) => {
    const item = Math.round((ring / rings) * (line.length - 1));
    return { at: line[item]!, along: tangentAt(line, item), share: ways[item]! / length };
  });
  const mesh = new Mesh();
  const blank = new Vector3();
  spine.forEach(({ share }, ring) => {
    for (let side = 0; side < sides; side += 1) mesh.add(blank, blank, 0, share * length, 0.5);
    if (ring > 0) mesh.bridge((ring - 1) * sides, ring * sides, sides);
  });
  const geometry = mesh.build();
  geometry.setAttribute('aura', geometry.getAttribute('normal'));
  const [position, normal] = [geometry.getAttribute('position') as BufferAttribute, geometry.getAttribute('normal') as BufferAttribute];
  let current = NaN;

  const shape = (contraction: number) => {
    if (contraction === current) return;
    current = contraction;
    const [reach, thick] = [half * (1 - 0.24 * contraction), radius * (1 + 0.3 * contraction)];
    // It shortens towards the shoulder, so the belly moves up a little.
    const centre = middle - 0.035 * contraction;
    /** Radius of the muscle at a share of its length. */
    const radiusAt = (share: number) => {
      const place = clamp01(1 - ((share - centre) / reach) ** 2);
      return (0.045 + thick * place ** 1.5) * Math.sqrt(clamp01(Math.min(share, 1 - share) / 0.02));
    };
    spine.forEach(({ at, along, share }, ring) => {
      const size = radiusAt(share);
      const inner = Math.min(0.97, Math.max(0.03, share));
      const slope = (radiusAt(inner + 0.004) - radiusAt(inner - 0.004)) / (0.008 * length);
      const fibres = 0.055 * clamp01((size - 0.05) / 0.1);
      for (let side = 0; side < sides; side += 1) {
        const angle = (side / sides) * Math.PI * 2;
        const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
        // Shallow furrows along the muscle, like bundles of fibres.
        const ridge = 1 + fibres * Math.cos(angle * 8);
        const turn = (fibres * 8 * Math.sin(angle * 8)) / ridge;
        // The line lies in the picture plane, so across it are one direction in that plane and the z axis.
        const [ox, oy] = [-along.y, along.x];
        position.setXYZ(ring * sides + side, at.x + ox * cos * size * ridge, at.y + oy * cos * size * ridge, at.z + sin * size * ridge);
        const [across, front] = [cos - sin * turn, sin + cos * turn];
        const [nx, ny, nz] = [ox * across - along.x * slope, oy * across - along.y * slope, front];
        const total = Math.hypot(nx, ny, nz);
        normal.setXYZ(ring * sides + side, nx / total, ny / total, nz / total);
      }
    });
    position.needsUpdate = true;
    normal.needsUpdate = true;
  };
  shape(0);
  geometry.boundingSphere = null;
  geometry.computeBoundingSphere();
  return { geometry, length, shape };
}

// ---- Spinal cord ----

export const CORD: Spot = [4.1, -0.1, 0];
/** Front side of the slice and of its grey matter. */
const [CORD_FRONT, GREY_FRONT] = [0.42, 0.52];
/** Returns a place on the front of the slice, measured from its centre. */
const onCord = (x: number, y: number, before = 0.13): Spot => [CORD[0] + x, CORD[1] + y, GREY_FRONT + before];

/** Outline of the slice: an oval with a cleft in front (below) and a shallow furrow at the back (above). */
const cordOutline = (() => {
  const cleft = limb([[0, -1.95, 0, 0.17], [0, -1.35, 0, 0.075], [0, -0.85, 0, 0.05]]);
  const furrow = limb([[0, 1.95, 0, 0.16], [0, 1.42, 0, 0.04]]);
  const oval = egg([0, 0, 0], [2.28, 1.72, 9]);
  return (x: number, y: number) => -blend(blend(-oval(x, y, 0), cleft(x, y, 0), 0.16), furrow(x, y, 0), 0.2);
})();

/** Outline of the grey matter: a butterfly with narrow wings at the back (above) and wide ones in front (below). */
const greyOutline = (() => {
  const back = limb(rounded([[0.5, 0.02, 0, 0.38], [0.94, 0.62, 0, 0.31], [1.27, 1.16, 0, 0.15]]));
  const front = limb([[0.5, -0.1, 0, 0.42], [1.04, -0.62, 0, 0.6]]);
  const bridge = limb([[0, 0, 0, 0.2], [0.5, 0, 0, 0.24]]);
  return (x: number, y: number) => {
    const side = Math.abs(x);
    return blend(blend(back(side, y, 0), front(side, y, 0), 0.3), bridge(side, y, 0), 0.25);
  };
})();

export const makeCord = (detail: Detail): BufferGeometry =>
  sculpt((x, y, z) => slab(cordOutline(x - CORD[0], y - CORD[1]), z, CORD_FRONT, 0.24), {
    from: [CORD[0] - 2.45, CORD[1] - 1.9, -0.6], to: [CORD[0] + 2.45, CORD[1] + 1.9, 0.6], cell: detail === 'full' ? 0.095 : 0.12,
  });

export const makeGrey = (detail: Detail): BufferGeometry =>
  sculpt((x, y, z) => slab(greyOutline(x - CORD[0], y - CORD[1]), z - 0.27, 0.25, 0.2), {
    from: [CORD[0] - 1.8, CORD[1] - 1.45, -0.1], to: [CORD[0] + 1.8, CORD[1] + 1.5, 0.65], cell: detail === 'full' ? 0.08 : 0.1,
  });

// ---- Brain ----

export const BRAIN: Spot = [4.75, 3.95, -0.2];
/** Size of the brain, and how it is turned: its front towards the left and the viewer, its top tilted towards the viewer. */
const BRAIN_LOOK = { size: 1.2, turn: -1.08, tilt: 0.42 };
/** Turns a place in the scene into one on the brain: x across, y up, z to its front. */
function inBrain(x: number, y: number, z: number): Spot {
  const { size, turn, tilt } = BRAIN_LOOK;
  const [dx, dy, dz] = [(x - BRAIN[0]) / size, (y - BRAIN[1]) / size, (z - BRAIN[2]) / size];
  const [up, near] = [dy * Math.cos(tilt) + dz * Math.sin(tilt), dz * Math.cos(tilt) - dy * Math.sin(tilt)];
  return [dx * Math.cos(turn) - near * Math.sin(turn), up, dx * Math.sin(turn) + near * Math.cos(turn)];
}
/** Lower end of the brain stem in the scene, where the pathways enter. */
export const STEM: Spot = [BRAIN[0] + 0.03, BRAIN[1] - 0.98, -0.15];

/** A wave with bends in it; the furrows of the brain run where it passes 0. */
const wave = (side: number, up: number, front: number) =>
  Math.sin(front * 8.2 + 1.5 * Math.sin(up * 5.8 + side * 2.6) + Math.sin(side * 6.6 + front * 2.4)) * Math.cos(up * 5.2 + 1.3 * Math.sin(front * 4.7 + 0.6));

/** Returns how deep a furrow of the given width is at a place of the brain. All furrows are equally wide, however fast the wave changes. */
function furrow(side: number, up: number, front: number, width: number): number {
  const step = 0.02;
  const here = wave(side, up, front);
  const [x, y, z] = [wave(side + step, up, front) - here, wave(side, up + step, front) - here, wave(side, up, front + step) - here];
  // Where furrows meet the wave is flat; there they become shallow and do not widen into pits.
  const slope = Math.sqrt(x * x + y * y + z * z) / step + 1.4;
  return 0.07 * Math.exp(-((here / slope / width) ** 2)) * Math.min(1, slope / 5);
}

/** Distance to the brain: two halves with winding folds, the small brain below at the back, and a short stem. Furrows must be wider when the net is coarser. */
function brainField(width: number): Field {
  const half = egg([0.31, 0.04, 0], [0.4, 0.5, 0.8]);
  const temple = egg([0.46, -0.24, 0.1], [0.22, 0.2, 0.44]);
  const small = egg([0.2, -0.42, -0.46], [0.31, 0.21, 0.28]);
  const stem = limb([[...BRAIN.map((place, axis) => place - [0, 0.2, 0][axis]!) as unknown as Spot, 0.17], [...STEM, 0.13]]);
  return (x, y, z) => {
    const [across, up, front] = inBrain(x, y, z);
    // The halves mirror each other; the soft root keeps the cleft between them free of a crease.
    const side = Math.sqrt(across * across + 0.004);
    const smooth = blend(half(side, up, front), temple(side, up, front), 0.07);
    const cortex = smooth + (Math.abs(smooth) < 0.2 ? furrow(side, up, front, width) : 0);
    const ripples = 0.016 * Math.cos(up * 34 + front * 6);
    const body = blend(cortex, small(side, up, front) + ripples, 0.04);
    return blend(body * BRAIN_LOOK.size, stem(x, y, z), 0.09) * 0.8;
  };
}

/** Sculpts the brain; `along` is the distance from the end of the stem, so that a message can spread through it. */
export const makeBrain = (detail: Detail): BufferGeometry =>
  sculpt(brainField(detail === 'full' ? 0.042 : 0.058), {
    from: [BRAIN[0] - 1.25, BRAIN[1] - 1.25, BRAIN[2] - 1.2], to: [BRAIN[0] + 1.25, BRAIN[1] + 0.95, BRAIN[2] + 1.2],
    cell: detail === 'full' ? 0.046 : 0.056,
    tag: (x, y, z) => ({ along: Math.hypot(x - STEM[0], y - STEM[1], z - STEM[2]) }),
  });

// ---- Hot plate ----

export const PLATE: Spot = [FINGERTIP[0] - 0.12, PLATE_TOP, FINGERTIP[2] - 0.1];
const PLATE_RADIUS = 1.12;

/** Makes the plate: a thin round disc with a soft edge. */
export const makePlate = (detail: Detail): BufferGeometry => {
  const disc = createTurned([[0, -0.15], [PLATE_RADIUS * 0.6, -0.15], [PLATE_RADIUS * 0.97, -0.14], [PLATE_RADIUS + 0.03, -0.085], [PLATE_RADIUS, -0.03], [PLATE_RADIUS * 0.94, -0.012], [PLATE_RADIUS * 0.5, -0.01], [0, -0.01]], detail === 'full' ? 64 : 40);
  return disc.translate(...PLATE);
};

/** Makes the glowing rings of the plate. */
export const makeRings = (detail: Detail): BufferGeometry => {
  const turns = detail === 'full' ? 64 : 40;
  const rings = [0.2, 0.46, 0.72, 0.98].map((radius) => new TorusGeometry(radius, radius > 0.9 ? 0.026 : 0.04, 6, turns).rotateX(Math.PI / 2));
  const merged = mergeGeometries(rings).translate(...PLATE);
  merged.setAttribute('aura', merged.getAttribute('normal'));
  return tagged(merged);
};

// ---- Neurons ----

/** A signal's way along each neuron starts at its own number, so that all neurons can share one set of lights. */
export const START = { sensory: 0, excite: 30, flexor: 50, ascending: 80, inhibit: 0, extensor: 30, descending: 60 } as const;
/** Brightness zones of the neurons that carry warm signals, and of those that are held back or come from the brain. */
export const WARM_ZONE = { sensory: 0, excite: 1, flexor: 2, ascending: 3 } as const;
export const COOL_ZONE = { inhibit: 0, extensor: 1, descending: 2 } as const;

/** Centres of the cell bodies. */
export const CELLS = {
  ganglion: [1.42, 1.62, 0.12] as Spot,
  excite: onCord(-1.2, 0.44),
  inhibit: onCord(-0.62, 0.26),
  flexor: onCord(-1.24, -0.46),
  extensor: onCord(-0.76, -0.88),
} as const;
/** Where the sensory fibre forks in the back wing of the grey matter. */
const FORK = onCord(-1.2, 1.12, 0.08);

/** Radius of a nerve fibre. */
const FIBRE = 0.052;

/** Draws a fibre as a thin tube with round ends. Returns it with its length. */
function makeFibre(places: readonly Spot[], { zone, start, from = FIBRE, to = from, detail }: { zone: number; start: number; from?: number; to?: number; detail: Detail }): { geometry: BufferGeometry; length: number } {
  const line = smoothLine(places.map((place) => new Vector3(...place)), detail === 'full' ? 0.11 : 0.18);
  const ways = distances(line, 0);
  const length = ways.at(-1)!;
  const sides = detail === 'full' ? 8 : 6;
  const mesh = new Mesh();
  const axis = new Vector3(0.31, 0.2, 0.93);
  let rings = 0;
  const ring = (at: Vector3, along: Vector3, radius: number, lean: number, way: number) => {
    axis.addScaledVector(along, -axis.dot(along)).normalize();
    const second = new Vector3().crossVectors(along, axis);
    for (let side = 0; side < sides; side += 1) {
      const angle = (side / sides) * Math.PI * 2;
      const outward = axis.clone().multiplyScalar(Math.cos(angle)).addScaledVector(second, Math.sin(angle));
      mesh.add(at.clone().addScaledVector(outward, radius), outward.multiplyScalar(Math.sqrt(1 - lean ** 2)).addScaledVector(along, lean), zone, start + way, 0.5, outward.clone().multiplyScalar(Math.min(1, radius / FIBRE) ** 1.5));
    }
    if (rings > 0) mesh.bridge((rings - 1) * sides, rings * sides, sides);
    rings += 1;
  };
  const cap = [0.99, 0.75, 0.4];
  const [first, last] = [tangentAt(line, 0), tangentAt(line, line.length - 1)];
  cap.forEach((share) => ring(line[0]!.clone().addScaledVector(first, -from * share), first, from * Math.sqrt(1 - share ** 2), -share, 0));
  line.forEach((at, item) => {
    const share = ways[item]! / length;
    ring(at, tangentAt(line, item), Math.min(FIBRE, mix(from, to, share ** 0.6)) * (1 + 0.07 * Math.sin(ways[item]! * 5.3)), 0, ways[item]!);
  });
  cap.toReversed().forEach((share) => ring(line.at(-1)!.clone().addScaledVector(last, to * share), last, to * Math.sqrt(1 - share ** 2), share, length));
  return { geometry: mesh.build(), length };
}

/** What is needed to grow one small neuron. */
interface CellPlan {
  at: Spot;
  /** Size of the cell: its body has a radius of 0.72 times this. */
  size: number;
  /** Directions of the dendrites in the picture plane in degrees, with their lengths in units of `size`. */
  dendrites: readonly (readonly [degrees: number, length: number])[];
  /** Places the axon passes, and more branches of it that start at its end. */
  axon: readonly Spot[];
  endings?: readonly (readonly Spot[])[];
  zone: number;
  start: number;
}

/** Grows a neuron with forking dendrites and an axon. Returns it with the length of its axon from the centre of the cell. */
function makeCell({ at, size, dendrites, axon, endings = [], zone, start }: CellPlan, detail: Detail): { geometry: BufferGeometry; length: number } {
  /** Turns a place in the scene into the space of the cell, in which its body has a radius of 0.72. */
  const local = (place: Spot): Spot => [(place[0] - at[0]) / size, (place[1] - at[1]) / size, (place[2] - at[2]) / size];
  const arms: Arm[] = dendrites.flatMap(([degrees, length], item): Arm[] => {
    const [x, y] = heading(degrees);
    const depth = item % 2 ? 0.22 : -0.12;
    const bend = item % 2 ? 0.16 : -0.16;
    const place = (way: number, aside: number): Spot => [x * way - y * aside, y * way + x * aside, depth * way];
    const fork = length * 0.58;
    return [
      { places: [place(0.3, 0), place(fork, bend * 0.5), place(length * 0.8, bend), place(length, bend * 2.4)], from: 0.3, to: 0.07 },
      { places: [place(fork * 0.96, bend * 0.45), place(length * 0.78, -bend * 1.2), place(length * 0.95, -bend * 3)], from: 0.15, to: 0.06 },
    ];
  });
  const [towards] = axon;
  const out = new Vector3(...local(towards!)).normalize();
  const line = [out.clone().multiplyScalar(0.3).toArray() as unknown as Spot, ...axon.map(local)];
  const thick = FIBRE / size;
  arms.push({ places: line, from: 0.34, to: thick * 0.95 }, { places: line.slice(0, 2), from: 0.38, to: thick });
  endings.forEach((places) => arms.push({ places: [axon.at(-1)!, ...places].map(local), from: thick * 0.9, to: thick * 0.7, foot: thick * 0.45 }));
  const fine = detail === 'full';
  const geometry = growStar({ at: [0, 0, 0], radius: 0.72 }, arms, { sides: fine ? 8 : 6, step: fine ? 0.36 : 0.55, ball: fine ? [22, 14] : [14, 10] });

  // Along the axon a signal's way is measured on the axon; everywhere else it counts down towards the cell body.
  const samples = smoothLine([new Vector3(), ...axon.map((place) => new Vector3(...local(place)))], 0.45);
  const ways = distances(samples, 0);
  const [spot, piece, offset] = [new Vector3(), new Vector3(), new Vector3()];
  tagged(geometry, (x, y, z) => {
    spot.set(x, y, z);
    let [nearest, way] = [Infinity, 0];
    for (let item = 1; item < samples.length; item += 1) {
      const [from, to] = [samples[item - 1]!, samples[item]!];
      const share = clamp01(piece.subVectors(to, from).dot(offset.subVectors(spot, from)) / piece.lengthSq());
      const distance = offset.addScaledVector(piece, -share).length();
      if (distance < nearest) [nearest, way] = [distance, mix(ways[item - 1]!, ways[item]!, share)];
    }
    const centre = spot.length();
    // The neck of the axon is thick; next to it the values pass over smoothly, or a signal would show an edge there.
    const isEnd = way > ways.at(-1)! - 0.1;
    const isAxon = isEnd ? 1 : 1 - ease(clamp01((nearest - 0.42) / 0.35));
    const onAxon = centre < 1 ? ease(clamp01((spot.dot(out) / Math.max(centre, 0.01) - 0.3) / 0.6)) : isAxon;
    return { zone, along: start + mix(-centre, way + (isEnd ? nearest : 0), onAxon) * size };
  });
  geometry.scale(size, size, size).translate(...at);
  return { geometry, length: ways.at(-1)! * size };
}

/** All neurons as two shapes: those with warm signals and those that are held back or come from the brain. */
export interface Nerves {
  warm: BufferGeometry;
  cool: BufferGeometry;
  /** How far a signal has to go along each neuron. */
  lengths: Record<keyof typeof START, number>;
  /** The parts by name, to find out what a label points at. */
  parts: Record<keyof typeof START, BufferGeometry>;
}

/** Joins shapes into one. */
const join = (shapes: BufferGeometry[]) => mergeGeometries(shapes.map((shape) => {
  const { position, normal, aura, zone, along, lane } = shape.attributes;
  const copy = new BufferGeometry().setIndex(shape.index);
  for (const [name, attribute] of Object.entries({ position, normal, aura, zone, along, lane })) copy.setAttribute(name, attribute!);
  return copy;
}));

/** Grows all neurons of the reflex. */
export function makeNerves(detail: Detail): Nerves {
  const sensoryLook = { zone: WARM_ZONE.sensory, detail };
  const skin = FINGERTIP;
  const base = fingerPlaces(FINGERS[0]!);
  const inFinger = base.slice(1, 4).toReversed().map(([forward, aside, up]) => onHand(forward, aside, up));
  const main = makeFibre(
    [skin, ...inFinger, onHand(0.3, 0.06, 0.02), WRIST, onForearm(1, 0.04, 0.1), onForearm(0.2, 0.05, 0.14), onUpperArm(0.6, 0.03, 0.14), onUpperArm(1.7, 0.02, 0.16), onUpperArm(2.9, 0.06, 0.14), [0.72, 1.12, 0.12], [1.42, 1.32, 0.14], onCord(-1.62, 1.3, 0.1), FORK],
    { ...sensoryLook, start: START.sensory, from: 0.016, to: 0.074 },
  );
  /** Free endings in the skin of the fingertip. */
  const endings = [[-0.05, 0.035, 0.03], [0.0, -0.05, 0.0], [0.05, 0.02, 0.05]].map(([forward, aside, up]) =>
    makeFibre([inFinger[0]!, onHand(INDEX[0] + forward!, INDEX[1] + aside!, INDEX[2] - 0.035 + up! * 0.4)], { ...sensoryLook, start: START.sensory, from: 0.022, to: 0.016 }).geometry,
  );
  const branches = [
    [FORK, onCord(-0.95, 0.9, 0.1), onCord(-0.72, 0.58, 0.12), onCord(-0.65, 0.4, 0.14)],
    [FORK, onCord(-1.23, 0.9, 0.1), onCord(-1.22, 0.7, 0.14), onCord(-1.2, 0.58, 0.15)],
  ].map((places) => makeFibre(places, { ...sensoryLook, start: START.sensory + main.length, from: 0.045, to: 0.036 }));
  // The body of this neuron sits beside its fibre, on a short stalk.
  const [gx, gy, gz] = CELLS.ganglion;
  const stalkAt = main.length * 0.735;
  const ganglion = growStar({ at: [0, 0, 0], radius: 0.8 }, [{ places: [[0, -0.4, 0], [-0.02, -1.1, 0], [0, -1.55, 0]], from: 0.34, to: 0.24 }], { sides: 12, step: 0.2, ball: detail === 'full' ? [22, 14] : [14, 10] });
  tagged(ganglion.scale(0.19, 0.19, 0.19).translate(gx, gy, gz), () => ({ zone: WARM_ZONE.sensory, along: stalkAt }));

  const excite = makeCell({ at: CELLS.excite, size: 0.14, dendrites: [[80, 1.5], [25, 1.9], [-28, 1.7], [160, 1.8], [205, 1.6]], axon: [onCord(-1.2, 0.2), onCord(-1.18, -0.02), onCord(-1.2, -0.2, 0.18)], zone: WARM_ZONE.excite, start: START.excite, endings: [[onCord(-1.1, -0.29, 0.18)], [onCord(-1.32, -0.29, 0.2)]] }, detail);
  const inhibit = makeCell({ at: CELLS.inhibit, size: 0.14, dendrites: [[95, 1.4], [35, 1.9], [-15, 1.8], [160, 1.7], [205, 1.6]], axon: [onCord(-0.6, 0), onCord(-0.68, -0.32), onCord(-0.72, -0.62, 0.18)], zone: COOL_ZONE.inhibit, start: START.inhibit, endings: [[onCord(-0.62, -0.71, 0.18)], [onCord(-0.84, -0.71, 0.2)]] }, detail);
  const flexorEnd = onUpperArm(1.75, 0.2, 0.2);
  const flexor = makeCell({
    at: CELLS.flexor, size: 0.19, zone: WARM_ZONE.flexor, start: START.flexor,
    dendrites: [[62, 1.7], [15, 1.9], [-35, 1.9], [-82, 1.8], [118, 1.8], [-130, 1.6]],
    axon: [onCord(-1.6, -0.46, 0.14), onCord(-2.05, -0.5, 0.02), [1.45, -0.55, 0.36], [0.9, -0.1, 0.16], [0.2, 0.5, 0.12], onUpperArm(2.5, 0.12, 0.18), flexorEnd],
    endings: [[onUpperArm(1.55, 0.32, 0.2), onUpperArm(1.36, 0.36, 0.2)], [onUpperArm(1.5, 0.22, 0.24), onUpperArm(1.24, 0.22, 0.27)]],
  }, detail);
  const extensorEnd = onUpperArm(1.8, -0.2, 0.17);
  const extensor = makeCell({
    at: CELLS.extensor, size: 0.175, zone: COOL_ZONE.extensor, start: START.extensor,
    dendrites: [[55, 1.7], [115, 1.7], [5, 1.8], [-48, 1.7], [-105, 1.6]],
    axon: [onCord(-1.15, -1.0, 0.14), onCord(-1.7, -1.1, 0.02), [1.75, -1.1, 0.36], [1.05, -0.62, 0.16], [0.3, 0.1, 0.1], onUpperArm(2.55, -0.16, 0.14), extensorEnd],
    endings: [[onUpperArm(1.6, -0.18, 0.2), onUpperArm(1.38, -0.2, 0.21)], [onUpperArm(1.58, -0.28, 0.18), onUpperArm(1.32, -0.33, 0.18)]],
  }, detail);

  const ascending = makeFibre([FORK, onCord(-1.1, 1.45, 0.0), [3.02, 1.95, 0.25], [3.05, 2.55, 0.1], [3.9, 2.95, -0.05], [4.55, 2.95, -0.12], [STEM[0] - 0.04, STEM[1] + 0.25, STEM[2]]], { zone: WARM_ZONE.ascending, start: START.ascending, detail });
  const descending = makeFibre([[STEM[0] + 0.04, STEM[1] + 0.25, STEM[2]], [5.05, 2.95, -0.12], [5.75, 2.9, -0.05], [6.25, 2.35, 0.1], [5.85, 1.7, 0.28], onCord(1.2, 1.35, 0.02), onCord(0.72, 0.72, 0.1), onCord(0.15, 0.4, 0.12), onCord(-0.38, 0.3, 0.13)], { zone: COOL_ZONE.descending, start: START.descending, detail });

  const parts = {
    sensory: join([main.geometry, ...endings, ...branches.map(({ geometry }) => geometry), ganglion]),
    excite: excite.geometry, inhibit: inhibit.geometry, flexor: flexor.geometry, extensor: extensor.geometry,
    ascending: ascending.geometry, descending: descending.geometry,
  };
  return {
    parts,
    warm: join([parts.sensory, parts.excite, parts.flexor, parts.ascending]),
    cool: join([parts.inhibit, parts.extensor, parts.descending]),
    lengths: {
      sensory: main.length + Math.max(...branches.map(({ length }) => length)),
      excite: excite.length, inhibit: inhibit.length, flexor: flexor.length, extensor: extensor.length, ascending: ascending.length, descending: descending.length,
    },
  };
}

/** Places that labels name, with the arm at rest. */
export const PLACES = {
  sensoryInArm: onForearm(0.95, 0.04, 0.11),
  sensoryOutside: [0.72, 1.12, 0.12] as Spot,
  flexorBelly: onUpperArm(1.62, 0.3, 0.2),
  extensorBelly: onUpperArm(1.02, -0.3, 0.12),
  whiteMatter: [CORD[0] + 1.92, CORD[1] - 0.05, CORD_FRONT] as Spot,
  ascending: [3.05, 2.55, 0.1] as Spot,
  descending: [6.25, 2.35, 0.1] as Spot,
  brain: [BRAIN[0] - 0.1, BRAIN[1] + 0.35, BRAIN[2] + 0.75] as Spot,
  hotPlate: [PLATE[0] - 0.55, PLATE_TOP - 0.02, PLATE[2] + 0.3] as Spot,
  exciteSynapse: onCord(-1.2, -0.24, 0.2),
  inhibitSynapse: onCord(-0.72, -0.66, 0.2),
} as const;

/** Makes one bubble of heat haze's resting place; see `hazeAt` in reflexStage.ts. */
export const HAZE_ROOM = { radius: PLATE_RADIUS * 0.75, height: 1.1 };
