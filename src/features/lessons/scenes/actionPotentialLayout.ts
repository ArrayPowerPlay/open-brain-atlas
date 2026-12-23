/**
 * Places everything in the action potential scene: membrane, channels, and above all the ions. There is much more
 * Na⁺ outside and much more K⁺ inside, and an action potential hardly changes that. So many ions stay where they are,
 * only a few cross, and the difference between both sides stays plain to see at every moment.
 */
import { channelWall, curve, pointAt, type Point } from '../drawing/geometry.ts';
import { ION_RADIUS, type IonKind } from '../drawing/Ion.tsx';
import { clamp01, drift, ease, pulse, scatter } from '../drawing/motion.ts';
import { CROSSING_SECONDS, POTASSIUM_CROSSINGS, SODIUM_CROSSINGS } from './actionPotentialModel.ts';

/** One ion: where it floats and, if it crosses, when and by which way. */
export interface IonPlan {
  kind: IonKind;
  home: Point;
  departure?: number;
  route?: readonly Point[];
}

/** Distance from the middle of a channel to its outer edge. */
export const CHANNEL_WIDTH = 28;

/** Height of a channel in a membrane whose half thickness is given. It reaches a little past both sides. */
export const channelHeight = (half: number) => half * 2 + 34;

/** Size and place of a label. */
interface LabelPlace {
  at: Point;
  target?: Point;
  anchor?: 'start' | 'middle' | 'end';
}

export interface Layout {
  /** Width of the piece of membrane. */
  width: number;
  membraneY: number;
  /** Half the thickness of the membrane. */
  half: number;
  channels: { kind: 'sodium' | 'potassium'; x: number }[];
  ions: IonPlan[];
  /** How far ions wander around their place. */
  wander: number;
  /** Lipids of each piece of membrane between two channels. */
  lipids: Point[][];
  /** Horizontal places of the plus and minus signs along the membrane. */
  charges: number[];
  labels: Record<'sodium' | 'potassium', LabelPlace>;
  /** Baselines of the names of both sides, and of the stimulus. */
  outsideLabel: number;
  insideLabel: number;
  stimulusLabel: Point;
  graph: { x: number; y: number; width: number; height: number };
}

/** Height of the gently curved membrane at a horizontal position. */
export const membraneAt = (layout: Pick<Layout, 'membraneY' | 'width'>, x: number) =>
  layout.membraneY + Math.sin((x / layout.width) * Math.PI) * -8;

/** An area where ions float, divided into places. */
interface Area {
  y: number;
  height: number;
}

interface LayoutOptions extends Omit<Layout, 'ions' | 'lipids' | 'labels'> {
  labels: Record<'sodium' | 'potassium', LabelPlace & { pointsAt?: { channel: number; side: -1 | 1 } }>;
  outside: Area;
  inside: Area;
  columns: number;
  rows: number;
  /** Ions of each kind that cross the membrane. */
  crossing: number;
  /** Ions on each side of the kind that is rare there. */
  rare: number;
}

/** Spreads places over an area without obvious rows; the same input always gives the same places. */
function spread(columns: number, rows: number, width: number, { y, height }: Area, wander: number, seed: number): Point[] {
  const cell = { width: width / columns, height: height / rows };
  // Neighbours keep enough distance for two ions side by side, also while both wander.
  const room = ION_RADIUS.sodium * 2 + wander * 2;
  const slack = { x: Math.max(0, cell.width - room), y: Math.max(0, cell.height - room) };
  return Array.from({ length: columns * rows }, (_, index) => ({
    x: ((index % columns) + 0.5) * cell.width + (scatter(seed + index) - 0.5) * slack.x,
    y: y + (Math.floor(index / columns) + 0.5) * cell.height + (scatter(seed + index + 50) - 0.5) * slack.y,
  }));
}

/** Removes the place nearest to a point from the list and returns it. */
function takeNearest(places: Point[], { x, y }: Point): Point {
  const distance = (place: Point) => Math.hypot(place.x - x, place.y - y);
  const nearest = places.reduce((best, place) => (distance(place) < distance(best) ? place : best));
  places.splice(places.indexOf(nearest), 1);
  return nearest;
}

/** Fills the membrane with evenly spaced lipids that touch the channels on both sides. */
function fillWithLipids(layout: Pick<Layout, 'membraneY' | 'width' | 'channels'>): Point[][] {
  const room = CHANNEL_WIDTH + 7;
  const starts = [0, ...layout.channels.map(({ x }) => x + room)];
  const ends = [...layout.channels.map(({ x }) => x - room), layout.width];
  return starts.map((start, index) => {
    const end = ends[index]!;
    const count = Math.max(1, Math.round((end - start) / 12.5));
    return Array.from({ length: count + 1 }, (_, step) => {
      const x = start + ((end - start) * step) / count;
      return { x, y: membraneAt(layout, x) };
    });
  });
}

/** Places lipids and ions, and plans every crossing. */
function createLayout({ outside, inside, columns, rows, crossing, rare, ...base }: LayoutOptions): Layout {
  const above = spread(columns, rows, base.width, outside, base.wander, 1);
  const below = spread(columns, rows, base.width, inside, base.wander, 200);
  const doors = (kind: 'sodium' | 'potassium') =>
    base.channels.filter((channel) => channel.kind === kind).map(({ x }) => ({ x, y: membraneAt(base, x) }));
  /** Returns the channel that a crossing uses: all of one kind take turns. */
  const door = (kind: 'sodium' | 'potassium', order: number) => doors(kind)[order % doors(kind).length]!;
  /** Takes evenly spread places out of a list for the rare ions. */
  const takeRare = (places: Point[]) =>
    Array.from({ length: rare }, (_, index) => places[Math.floor(((index + 0.5) / rare) * places.length)]!).map((place) =>
      takeNearest(places, place),
    );

  // Some places inside stay empty until Na⁺ arrives. K⁺ later takes the places that Na⁺ has left outside.
  const landings = Array.from({ length: crossing }, (_, order) => takeNearest(below, door('sodium', order)));
  const rareAbove = takeRare(above);
  const rareBelow = takeRare(below);

  /** Plans the crossings of one kind: ions near a channel go through it to the given places. */
  function plan(homes: Point[], kind: 'sodium' | 'potassium', departures: readonly number[], places: Point[]): IonPlan[] {
    const direction = kind === 'sodium' ? 1 : -1;
    const reach = base.half + 16;
    const free = [...places];
    const travellers = Array.from({ length: crossing }, (_, order): IonPlan => {
      const { x, y } = door(kind, order);
      const home = takeNearest(homes, { x, y });
      const route = curve([home, { x, y: y - direction * reach }, { x, y: y + direction * reach }, takeNearest(free, { x, y })]);
      return { kind, home, departure: departures[Math.floor((order * departures.length) / crossing)]!, route };
    });
    return [...travellers, ...homes.map((home) => ({ kind, home }))];
  }

  const sodium = plan(above, 'sodium', SODIUM_CROSSINGS, landings);
  /** Adds the spot on a channel that a label points at. */
  const aim = ({ pointsAt, ...label }: LayoutOptions['labels']['sodium']): LabelPlace => {
    if (!pointsAt) return label;
    const { x } = base.channels[pointsAt.channel]!;
    const size = { width: CHANNEL_WIDTH, height: channelHeight(base.half) };
    return { ...label, target: channelWall({ x, y: membraneAt(base, x) }, size, pointsAt.side, -0.78) };
  };
  const vacated = sodium.filter(({ departure }) => departure !== undefined).map(({ home }) => home);
  return {
    ...base,
    labels: { sodium: aim(base.labels.sodium), potassium: aim(base.labels.potassium) },
    ions: [
      ...sodium,
      ...plan(below, 'potassium', POTASSIUM_CROSSINGS, vacated),
      ...rareAbove.map((home): IonPlan => ({ kind: 'potassium', home })),
      ...rareBelow.map((home): IonPlan => ({ kind: 'sodium', home })),
    ],
    lipids: fillWithLipids(base),
  };
}

export const WIDE = createLayout({
  width: 580,
  membraneY: 238,
  half: 27,
  channels: [
    { kind: 'sodium', x: 110 },
    { kind: 'potassium', x: 232 },
    { kind: 'sodium', x: 354 },
    { kind: 'potassium', x: 476 },
  ],
  charges: [22, 44, 160, 182, 282, 304, 404, 426, 536, 558],
  outside: { y: 30, height: 116 },
  inside: { y: 338, height: 114 },
  columns: 9,
  rows: 3,
  crossing: 4,
  rare: 3,
  wander: 3,
  graph: { x: 626, y: 60, width: 318, height: 350 },
  labels: {
    sodium: { at: { x: 134, y: 172 }, pointsAt: { channel: 0, side: 1 } },
    potassium: { at: { x: 452, y: 172 }, anchor: 'end', pointsAt: { channel: 3, side: -1 } },
  },
  outsideLabel: 20,
  insideLabel: 472,
  stimulusLabel: { x: 12, y: 326 },
});

export const COMPACT = createLayout({
  width: 216,
  membraneY: 151,
  half: 19,
  channels: [
    { kind: 'sodium', x: 58 },
    { kind: 'potassium', x: 156 },
  ],
  charges: [9, 108, 204],
  outside: { y: 16, height: 68 },
  inside: { y: 215, height: 70 },
  columns: 6,
  rows: 2,
  crossing: 2,
  rare: 1,
  wander: 1.6,
  graph: { x: 230, y: 4, width: 146, height: 294 },
  labels: {
    sodium: { at: { x: 59, y: 97 }, anchor: 'middle' },
    potassium: { at: { x: 157, y: 97 }, anchor: 'middle' },
  },
  outsideLabel: 13,
  insideLabel: 299,
  stimulusLabel: { x: 4, y: 206 },
});

/** Returns where an ion is: floating at home, on its way, or floating where it arrived. */
export function ionPosition({ home, departure, route }: IonPlan, seed: number, time: number, reach: number): Point {
  const wander = drift(seed, time, reach);
  const share = departure === undefined ? 0 : clamp01((time - departure) / CROSSING_SECONDS);
  const base = route && share > 0 ? pointAt(route, ease(share)) : home;
  // No wandering inside the narrow pore.
  const freedom = 1 - pulse(share, 0.15, 0.85, 0.2);
  return { x: base.x + wander.x * freedom, y: base.y + wander.y * freedom };
}
