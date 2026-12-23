/**
 * The scene "Action potential" on a 3D stage, as plain functions of time: where every ion is, what lights up, the camera
 * of each step and the labels. The voltage, the gates and the times at which ions set off come from
 * actionPotentialModel.ts, which the flat drawing uses too. ActionPotentialStage.tsx draws it.
 */
import { CatmullRomCurve3, Matrix4, Ray, Raycaster, Vector3 } from 'three';
import { actionPotential, phaseRange } from '../../../data/lessons/index.ts';
import { clamp01, drift, ease, mix, pulse, ramp } from '../drawing/motion.ts';
import { createCameraPath, FIELD_OF_VIEW, type CameraPose, type Shot, type Spot } from '../stage3d/cameraPath.ts';
import { createRandom } from '../stage3d/random.ts';
import { SAMPLED, type Weather } from './actionPotentialGlass.ts';
import { CHANNEL, HALF, RADIUS } from './actionPotentialMembrane.ts';
import {
  CROSSING_SECONDS, POTASSIUM_CROSSINGS, potassiumGate, REST, SODIUM_CROSSINGS, sodiumGate, sodiumPlug, voltage,
} from './actionPotentialModel.ts';

export type Kind = 'sodium' | 'potassium';
export type LabelId = 'sodiumChannel' | 'potassiumChannel' | 'stimulus';

const phase = (id: (typeof actionPotential.phases)[number]['id']) => phaseRange(actionPotential, id);
const rest = phase('rest');
const stimulus = phase('stimulus');
const depolarization = phase('depolarization');
const peak = phase('peak');
const repolarization = phase('repolarization');
const hyperpolarization = phase('hyperpolarization');
const recovery = phase('recovery');

/** One ion: where it floats and, if it crosses, when and along which places. */
interface IonPlan {
  kind: Kind;
  home: Vector3;
  /** Sets every ion's wandering apart. */
  seed: number;
  crossing?: { departure: number; route: readonly Vector3[] };
}

export interface ApLayout {
  /** The front of the axon is open from `-window` to `window`. */
  window: number;
  channels: readonly { kind: Kind; x: number }[];
  ions: readonly IonPlan[];
  radius: Readonly<Record<Kind, number>>;
  /** Places of the plus and minus signs along the membrane. */
  charges: readonly number[];
  anchors: Readonly<Record<LabelId, Spot>>;
  /** Share of the picture that the voltage panel leaves free, on the left. */
  free: number;
  camera: (time: number, aspect: number) => CameraPose;
}

interface Plan {
  window: number;
  channels: readonly { kind: Kind; x: number }[];
  radius: Record<Kind, number>;
  /** How far ions may float to the left and right. */
  reach: number;
  /** Ions on each side of the kind that is plentiful there and of the kind that is rare, besides those that cross. */
  plentiful: number;
  rare: number;
  /** Ions of each kind that cross the membrane. */
  travellers: number;
  charges: readonly number[];
  /** The channel of each kind that carries the name, as an index into `channels`. */
  named: Record<Kind, number>;
  stimulusAt: number;
  free: number;
  shots: Record<ShotId, Shot>;
}

/** How far from above the camera looks in most steps, in radians. */
const TILT = 0.13;

/** The camera has two shots more than the lesson has steps: the opening, and the look back at the end. */
type ShotId = 'opening' | (typeof actionPotential.phases)[number]['id'] | 'farewell';
const OPENING = 1.2;
const FAREWELL = 4;
const SHOT_TIMES: { id: ShotId; seconds: number }[] = [
  { id: 'opening', seconds: OPENING },
  ...actionPotential.phases.map(({ id, seconds }) => ({ id, seconds: seconds - (id === 'rest' ? OPENING : id === 'recovery' ? FAREWELL : 0) })),
  { id: 'farewell', seconds: FAREWELL },
];

/** Distance from the membrane beyond which an ion has left the mouth of a channel. */
const MOUTH = CHANNEL.half + 0.5;
/** Places beside a channel, relative to it, from which ions set off and at which they arrive outside. */
const OUTSIDE_DOOR = [[1.37, 1.78, 0.25], [1.55, 4.05, -0.35]] as const;
/** The same inside. The left side below a Na⁺ channel belongs to its plug. */
const INSIDE_DOOR = [[1.15, -2, 0.2], [0.1, -3.1, -0.3]] as const;

/** Number of points on a route. They lie so close that no corner shows. */
const ROUTE_POINTS = 160;

/** Returns evenly spaced points on a smooth way through the channel at `x`. `down` leads into the cell. */
function routeThrough(x: number, from: Vector3, to: Vector3, down: boolean): Vector3[] {
  const side = down ? 1 : -1;
  const curve = new CatmullRomCurve3(
    [from, new Vector3(x, side * MOUTH, 0), new Vector3(x, 0, 0), new Vector3(x, -side * MOUTH, 0), to], false, 'centripetal',
  );
  curve.arcLengthDivisions = 400;
  return curve.getSpacedPoints(ROUTE_POINTS);
}

/** Tells whether a place is free for an ion that never crosses. */
type Allowed = (place: Vector3) => boolean;

/** Height at which a place appears next to others: the camera looks from slightly above, so near things appear lower. */
const seenHeight = ({ y, z }: Vector3) => y - z * TILT;

/**
 * Spreads ions over one side of the membrane: every new place is the one of many that is farthest from all others. Of
 * several such attempts the roomiest one counts.
 */
function scatterPlaces(count: number, reach: number, [low, high]: readonly [number, number], taken: readonly Vector3[], allowed: Allowed): Vector3[] {
  let roomiest: Vector3[] = [];
  let most = -1;
  for (let seed = 1; seed <= 10; seed += 1) {
    const random = createRandom(seed);
    const all = [...taken];
    let least = Infinity;
    for (let ion = 0; ion < count; ion += 1) {
      let best = new Vector3();
      let bestRoom = -1;
      for (let attempt = 0; attempt < 240; attempt += 1) {
        const place = new Vector3(random.between(-reach, reach), random.between(low, high), random.between(-0.6, 0.4));
        if (!allowed(place)) continue;
        // Seen from the front, depth hardly keeps two ions apart.
        const height = seenHeight(place);
        let room = Infinity;
        for (const other of all) room = Math.min(room, Math.hypot(place.x - other.x, height - seenHeight(other)));
        if (room > bestRoom) [best, bestRoom] = [place, room];
      }
      all.push(best);
      least = Math.min(least, bestRoom);
    }
    if (least > most) [roomiest, most] = [all.slice(taken.length), least];
  }
  return roomiest;
}

/** Places everything for one size of picture. */
function createLayout({ window, channels, radius, reach, plentiful, rare, travellers, charges, named, stimulusAt, free, shots }: Plan): ApLayout {
  const doors = (kind: Kind) => channels.filter((channel) => channel.kind === kind).map(({ x }) => x);
  /** Returns the channel that a crossing uses: all of one kind take turns. */
  const doorOf = (kind: Kind, order: number) => doors(kind)[order % doors(kind).length]!;
  /** Returns the place beside its channel from which a crossing sets off or at which it ends. */
  const beside = (kind: Kind, order: number, places: typeof OUTSIDE_DOOR | typeof INSIDE_DOOR) => {
    const [x, y, z] = places[Math.floor(order / doors(kind).length) % places.length]!;
    return new Vector3(doorOf(kind, order) + x, y, z);
  };
  let seed = 0;
  /** Plans the ions of one kind that cross. */
  const crossing = (kind: Kind, departures: readonly number[]): IonPlan[] =>
    Array.from({ length: travellers }, (_, order) => {
      const down = kind === 'sodium';
      const home = beside(kind, order, down ? OUTSIDE_DOOR : INSIDE_DOOR);
      const end = beside(kind, order, down ? INSIDE_DOOR : OUTSIDE_DOOR);
      const departure = departures[Math.floor((order * departures.length) / travellers)]!;
      return { kind, home, seed: (seed += 1), crossing: { departure, route: routeThrough(doorOf(kind, order), home, end, down) } };
    });
  const moving = [...crossing('sodium', SODIUM_CROSSINGS), ...crossing('potassium', POTASSIUM_CROSSINGS)];

  const anchors: Record<LabelId, Spot> = {
    sodiumChannel: [channels[named.sodium]!.x - 0.84, 0.72, 0.36],
    potassiumChannel: [channels[named.potassium]!.x - 0.84, 0.72, 0.36],
    stimulus: [stimulusAt, -HALF * 0.55, 0],
  };
  /** Keeps the way of the crossing ions free, and the space that the labels and the names of both sides need. */
  const outside: Allowed = ({ x, y }) =>
    !(x < 2.4 - reach && y > 3.7) &&
    !(y < 2.7 && channels.some((channel) => Math.abs(x - channel.x) < 0.8)) &&
    ![anchors.sodiumChannel, anchors.potassiumChannel].some(([at]) => Math.abs(x - at - 0.15) < 2.05 && y > 1.7 && y < 3.8);
  const inside: Allowed = ({ x, y, z }) =>
    // Clear of the round wall behind and below, with room to wander.
    Math.hypot(y + RADIUS, z) < RADIUS - HALF - Math.max(radius.sodium, radius.potassium) - 0.27 &&
    !(x < 3.4 - reach && y < -3.6) &&
    !(y > -2.5 && channels.some((channel) => Math.abs(x - channel.x + 0.3) < 1.15)) && !(Math.abs(x - stimulusAt) < 1.75 && y > -3.7);

  const ends = (index: 0 | 1, high: boolean) =>
    moving.map(({ home, crossing: way }) => (index === 0 ? home : way!.route.at(-1)!).clone()).filter(({ y }) => y > 0 === high);
  const outsidePlaces = scatterPlaces(plentiful + rare, reach, [1.7, 5.35], [...ends(0, true), ...ends(1, true)], outside);
  const insidePlaces = scatterPlaces(plentiful + rare, reach, [-4.6, -1.6], [...ends(0, false), ...ends(1, false)], inside);
  /** Turns places into ions: a few spread among them are of the rare kind. */
  const settle = (places: Vector3[], many: Kind, few: Kind) =>
    places.map((home, index): IonPlan => {
      const isRare = Array.from({ length: rare }, (_, order) => Math.floor(((order + 0.5) / rare) * places.length)).includes(index);
      return { kind: isRare ? few : many, home, seed: (seed += 1) };
    });

  const path = createCameraPath(SHOT_TIMES, shots);
  return {
    window,
    channels,
    radius,
    charges,
    anchors,
    free,
    ions: [...moving, ...settle(outsidePlaces, 'sodium', 'potassium'), ...settle(insidePlaces, 'potassium', 'sodium')],
    camera: (time, aspect) => {
      // The shots fill the part of the picture beside the panel; the whole picture then reaches farther to the right.
      const pose = path(time, aspect * free);
      const seen = 2 * Math.tan((FIELD_OF_VIEW * Math.PI) / 360) * pose.distance * aspect;
      const aside = ((1 - free) / 2) * seen;
      const [x, y, z] = pose.look;
      return { ...pose, look: [x + Math.cos(pose.azimuth) * aside, y, z - Math.sin(pose.azimuth) * aside] };
    },
  };
}

export const WIDE = createLayout({
  window: 9.4,
  channels: [
    { kind: 'sodium', x: -5.1 },
    { kind: 'potassium', x: -1.7 },
    { kind: 'sodium', x: 1.7 },
    { kind: 'potassium', x: 5.1 },
  ],
  radius: { sodium: 0.43, potassium: 0.41 },
  reach: 7.9,
  plentiful: 15,
  rare: 3,
  travellers: 4,
  charges: [-7.3, -6.7, -3.7, -3.1, -0.3, 0.3, 3.1, 3.7, 6.7, 7.3],
  named: { sodium: 2, potassium: 3 },
  stimulusAt: -7.45,
  free: 0.67,
  shots: {
    opening: { look: [0, -1.6, 0], azimuth: -0.5, elevation: 0.2, width: 21, height: 15, drift: 0.05 },
    rest: { look: [0, -0.7, 0], azimuth: -0.14, elevation: TILT, width: 15.4, height: 11.6, drift: 0.02 },
    stimulus: { look: [-1.6, -0.6, 0], azimuth: -0.24, elevation: TILT, width: 13.4, height: 10.4, drift: 0.02 },
    depolarization: { look: [-1.6, -0.3, 0], azimuth: -0.06, elevation: TILT, width: 12, height: 9.2, drift: 0.022 },
    peak: { look: [3.1, -0.3, 0], azimuth: 0.02, elevation: TILT, width: 9.6, height: 7.6, drift: 0.022 },
    repolarization: { look: [2, -0.3, 0], azimuth: 0.1, elevation: TILT, width: 11.6, height: 9.2, drift: 0.02 },
    hyperpolarization: { look: [2, -0.4, 0], azimuth: 0.16, elevation: TILT, width: 12, height: 9.4, drift: -0.02 },
    recovery: { look: [0, -0.7, 0], azimuth: 0, elevation: TILT, width: 15.4, height: 11.6, drift: -0.02 },
    farewell: { look: [0, -1, 0], azimuth: -0.16, elevation: 0.17, width: 17.4, height: 12.6, drift: -0.02 },
  },
});

export const COMPACT = createLayout({
  window: 6.4,
  channels: [
    { kind: 'sodium', x: -2 },
    { kind: 'potassium', x: 2 },
  ],
  radius: { sodium: 0.47, potassium: 0.45 },
  reach: 3.9,
  plentiful: 6,
  rare: 1,
  travellers: 2,
  charges: [-3.7, 0, 3.7],
  named: { sodium: 0, potassium: 1 },
  stimulusAt: -3.4,
  free: 0.63,
  shots: {
    opening: { look: [0, -1.3, 0], azimuth: -0.42, elevation: 0.18, width: 10.4, height: 13, drift: 0.05 },
    rest: { look: [0, -0.2, 0], azimuth: -0.1, elevation: TILT, width: 8.2, height: 10, drift: 0.015 },
    stimulus: { look: [-0.1, -0.2, 0], azimuth: -0.14, elevation: TILT, width: 8, height: 9.8, drift: 0.015 },
    depolarization: { look: [-0.7, -0.1, 0], azimuth: -0.06, elevation: TILT, width: 7, height: 8.6, drift: 0.02 },
    peak: { look: [0, -0.1, 0], azimuth: 0, elevation: TILT, width: 7.4, height: 8.8, drift: 0.015 },
    repolarization: { look: [0.6, -0.1, 0], azimuth: 0.06, elevation: TILT, width: 7, height: 8.6, drift: 0.015 },
    hyperpolarization: { look: [0.4, -0.1, 0], azimuth: 0.1, elevation: TILT, width: 7.4, height: 9, drift: -0.015 },
    recovery: { look: [0, -0.2, 0], azimuth: 0, elevation: TILT, width: 8.2, height: 10, drift: -0.015 },
    farewell: { look: [0, -0.4, 0], azimuth: -0.1, elevation: 0.15, width: 8.8, height: 10.6, drift: -0.015 },
  },
});

/** How far ions wander around their place. */
const WANDER = 0.1;

/** Writes where an ion is into `target`: floating at home, on its way, or floating where it arrived. */
export function placeIon({ home, seed, crossing }: IonPlan, time: number, target: Vector3): Vector3 {
  const share = crossing ? clamp01((time - crossing.departure) / CROSSING_SECONDS) : 0;
  if (crossing && share > 0) {
    const at = ease(share) * ROUTE_POINTS;
    const index = Math.min(ROUTE_POINTS - 1, Math.floor(at));
    target.lerpVectors(crossing.route[index]!, crossing.route[index + 1]!, at - index);
  } else target.copy(home);
  // No wandering inside the narrow pore.
  const freedom = 1 - pulse(share, 0.15, 0.85, 0.2);
  const sway = drift(seed, time, WANDER * freedom);
  target.x += sway.x;
  target.y += sway.y;
  target.z += Math.sin(time * 0.7 + seed * 2.4) * WANDER * freedom;
  return target;
}

/**
 * Seconds by which a place on the axon is behind the middle of the picture, where the voltage is measured. In sight of
 * the channels that is a fraction of a second, so that picture and graph agree. Farther along, the delay grows, and the
 * light can be seen travelling on.
 */
export const delayAt = (x: number) => 0.05 * x + 0.24 * Math.max(0, x - 8) ** 2 / (Math.max(0, x - 8) + 3);

/** Returns the warm light on the membrane: 0 at rest, 1 at the peak, below 0 while the voltage is under its resting value. */
export function warmthAt(x: number, time: number, { window }: Pick<ApLayout, 'window'>): number {
  const value = (voltage(time - delayAt(x)) - REST) / 100;
  // The stimulus comes from the left along the inside and fades once the channels have taken over.
  const strength = pulse(time, stimulus.start + 0.6, depolarization.start + 1.6, 1.6);
  const centre = mix(-window - 4, -window + 2.3, ramp(time, stimulus.start + 0.6, stimulus.start + 4));
  const push = 0.75 * strength * Math.exp(-(((x - centre) / 2) ** 2));
  return value + (1 - clamp01(value)) * push;
}

/** Sets what the membrane looks like at a moment: its brightness and the warmth of all sampled places along the axon. */
export function setWeather({ warmth: { value: target }, level }: Weather, time: number, layout: ApLayout) {
  level.value = levelsAt(time).membrane;
  for (let index = 0; index < target.length; index += 1) {
    target[index] = warmthAt(mix(SAMPLED.from, SAMPLED.to, index / (target.length - 1)), time, layout);
  }
}

/** Returns how much a stretch of time is under way (0–1), with soft ends. */
const during = (time: number, start: number, end: number) => pulse(time, start, end + 0.8, 0.8);

/** Returns the brightness of each thing: 1 is normal, more for what the text talks about, less for the rest. */
export function levelsAt(time: number) {
  const ions = during(time, rest.start + 1.6, rest.end - 0.8);
  const membrane = during(time, stimulus.start, stimulus.end - 0.8);
  const sodium = during(time, depolarization.start, peak.start + 2.2);
  const potassium = during(time, peak.start + 2.6, hyperpolarization.end);
  // The light breathes slowly, so that the picture stays alive while the text is read.
  const breath = 0.05 * Math.sin(time * 2);
  return {
    membrane: 1 - 0.18 * ions + 0.25 * membrane - 0.2 * (sodium + potassium),
    channel: {
      sodium: 0.95 - 0.2 * ions + (0.3 + breath) * sodium - 0.25 * potassium,
      potassium: 0.95 - 0.2 * ions - 0.25 * sodium + (0.3 + breath) * potassium,
    },
    ion: {
      sodium: 1 + 0.08 * ions - 0.08 * membrane - 0.42 * potassium,
      potassium: 1 + 0.08 * ions - 0.08 * membrane - 0.42 * sodium,
    },
  };
}

/** Returns how strongly ions stream through the channels of one kind (0–1). */
export const flowAt = (kind: Kind, time: number) =>
  kind === 'sodium'
    ? sodiumGate(time) * (1 - sodiumPlug(time))
    : potassiumGate(time) * (1 - 0.4 * ramp(time, repolarization.end, repolarization.end + 1));

/** Returns how far the channels of one kind are open (0–1). */
export const openness = (kind: Kind, time: number) => (kind === 'sodium' ? sodiumGate(time) : potassiumGate(time));

/** The plug of a Na⁺ channel, relative to the channel: where it waits and where it blocks the pore. */
const PLUG = { radius: 0.34, away: [-1.2, -1.62, 0.3], blocking: [0, -0.86, 0.08], root: [-0.82, -0.94, 0.24] } as const;
export const PLUG_RADIUS = PLUG.radius;
export const CHAIN_BEADS = 7;

/** Writes the place of the plug, relative to its channel, into `target`. */
export function placePlug(time: number, target: Vector3): Vector3 {
  const share = sodiumPlug(time);
  target.set(
    mix(PLUG.away[0], PLUG.blocking[0], share), mix(PLUG.away[1], PLUG.blocking[1], share) - 0.35 * Math.sin(share * Math.PI),
    mix(PLUG.away[2], PLUG.blocking[2], share),
  );
  // It dangles a little while it waits.
  const sway = drift(77, time, 0.07 * (1 - share));
  target.x += sway.x;
  target.y += sway.y;
  return target;
}

/** Writes the place of one bead of the chain that holds the plug. `plug` is where the plug is now. */
export function placeBead(index: number, plug: Vector3, target: Vector3): Vector3 {
  const share = index / CHAIN_BEADS;
  const back = 1 - share;
  // The chain sags the more, the nearer the plug is to its root.
  const sag = Math.max(0, 1.5 - Math.hypot(plug.x - PLUG.root[0], plug.y - PLUG.root[1])) * 0.55;
  const [x, y, z] = [(plug.x + PLUG.root[0]) / 2 - 0.25, (plug.y + PLUG.root[1]) / 2 - sag - 0.15, 0.4];
  return target.set(
    back * back * PLUG.root[0] + 2 * back * share * x + share * share * plug.x,
    back * back * PLUG.root[1] + 2 * back * share * y + share * share * plug.y,
    back * back * PLUG.root[2] + 2 * back * share * z + share * share * plug.z,
  );
}

/** Returns the sign and strength of the charges on the inside. The outside carries the opposite sign. */
export function chargeAt(time: number): { inside: '+' | '−'; strength: number } {
  const value = voltage(time);
  return { inside: value < 0 ? '−' : '+', strength: clamp01(Math.abs(value) / 60) };
}

/** A rectangle on the screen, in pixels. */
export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** Returns how visible an ion at `x`, `y` on the screen is (0–1). Next to a name or the voltage panel it fades, so that no half ion peeks out behind them. */
export function clearOf({ left, right, top, bottom }: Box, x: number, y: number, radius: number): number {
  const away = Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom));
  return ramp(away, radius * 0.6, radius * 1.25);
}

/** Returns the visibility of a label (0–1). */
export function labelStrength(id: LabelId, time: number): number {
  const last = ramp(time, recovery.start + 1.4, recovery.start + 2);
  if (id === 'stimulus') return pulse(time, stimulus.start + 1.4, depolarization.start + 0.5, 0.5);
  const opening = ramp(time, rest.start + 2.6, rest.start + 3.2);
  // Each name leaves while the text is about the other channel, and before the camera passes it.
  if (id === 'sodiumChannel') return opening * (1 - ramp(time, peak.end - 0.4, peak.end + 0.2)) + last;
  return opening * (1 - ramp(time, stimulus.start - 0.3, stimulus.start + 0.3)) + ramp(time, peak.start + 1.8, peak.start + 2.4);
}

/** Returns what a ray meets first: an ion, a channel by the name of its label, the membrane, or nothing. */
export function thingAt(layout: ApLayout, ray: Raycaster, time: number): LabelId | Kind | 'membrane' | undefined {
  let nearest = Infinity;
  let found: LabelId | Kind | 'membrane' | undefined;
  const place = new Vector3();
  /** Remembers a thing if the ray meets it closer than all others so far. */
  const meet = (thing: typeof found, hit: Vector3 | null) => {
    const away = hit ? hit.distanceTo(ray.ray.origin) : Infinity;
    if (away < nearest) [nearest, found] = [away, thing];
  };
  for (const ion of layout.ions) {
    const centre = placeIon(ion, time, place).clone();
    if (ray.ray.distanceToPoint(centre) < layout.radius[ion.kind]) meet(ion.kind, centre);
  }
  // Every lobe of a channel is close to an ellipsoid.
  for (const { kind, x } of layout.channels) {
    for (const angle of [0, Math.PI / 2, Math.PI]) {
      const lobe = new Matrix4()
        .makeTranslation(x, 0, 0)
        .multiply(new Matrix4().makeRotationY(angle))
        .multiply(new Matrix4().makeTranslation(0.8, 0, 0))
        .multiply(new Matrix4().makeScale(0.3, 1.02, 0.5));
      const local = new Ray().copy(ray.ray).applyMatrix4(lobe.clone().invert());
      const hit = superellipsoid(local);
      meet(`${kind}Channel`, hit && hit.applyMatrix4(lobe));
    }
  }
  const { origin, direction } = ray.ray;
  const cut = ray.ray.at(-origin.z / direction.z, new Vector3());
  const away = Math.abs(cut.y + RADIUS);
  if (Math.abs(cut.x) < layout.window && away > RADIUS - HALF && away < RADIUS + HALF) meet('membrane', cut);
  return found;
}

/** Returns where a ray enters a rounded column of size 1: round from above, nearly straight from the side. */
function superellipsoid({ origin, direction }: Ray): Vector3 | null {
  const at = new Vector3();
  const middle = -origin.dot(direction) / direction.lengthSq();
  const half = 2 / direction.length();
  for (let step = 0; step <= 400; step += 1) {
    at.copy(origin).addScaledVector(direction, middle - half + (half * 2 * step) / 400);
    if (at.x ** 2 + at.z ** 2 < 1 - Math.min(1, Math.abs(at.y)) ** 6) return at;
  }
  return null;
}
