/**
 * Decides where labels go around the brain: in two columns beside it, or on narrow screens in two rows above and
 * below. Labels never overlap, stay inside the frame, and their lines do not cross. Pure geometry in CSS pixels.
 */
import type { Inset, Size } from './cameraMath.ts';

/** A rectangle by its edges. */
export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** A label with its size and the point on the brain that it names. */
export interface LabelBox {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** `start` is the left column or the top row, `end` the right column or the bottom row. */
export type Side = 'start' | 'end';

/** Where a label goes, and where its line begins. The line ends at the point on the brain. */
export interface PlacedLabel {
  id: string;
  side: Side;
  centerX: number;
  centerY: number;
  lineX: number;
  lineY: number;
}

/** Narrower pictures have no room for labels beside the brain. */
const COLUMNS_FROM = 640;
/** Room between neighbouring labels, and between the labels and the brain. */
const GAP = { columns: { between: 12, brain: 28 }, rows: { between: 6, brain: 14 } };
/** Room to keep free of the brain, so that labels rarely cover it. Below it, pages may fade out the picture. */
const RESERVED = {
  columns: { top: 0, right: 150, bottom: 32, left: 150 },
  rows: { top: 40, right: 0, bottom: 40, left: 0 },
};
/** Costs in pixels of line length, to compare arrangements: a crossing, a line close to another point, a new side. */
const COST = { crossing: 10_000, touching: 300, switching: 200 };
/** Two points this close can be mistaken for each other. */
const TOUCHING = 14;

/** How far pins stand apart, half of it to each side, and how far above their points, in pixels. */
const PIN = { across: 20, up: 30 };

/** Tells how labels are arranged at a width. */
export function arrangementFor(width: number): 'columns' | 'rows' {
  return width >= COLUMNS_FROM ? 'columns' : 'rows';
}

/** Adds the room that labels need to the edges that are covered anyway. */
export function reserveForLabels(size: Size, inset: Inset): Inset {
  const extra = RESERVED[arrangementFor(size.width)];
  return {
    top: inset.top + extra.top,
    right: inset.right + extra.right,
    bottom: inset.bottom + extra.bottom,
    left: inset.left + extra.left,
  };
}

/** Returns a value inside a range, or the middle of a range that is too small. */
const within = (value: number, from: number, to: number) => (from > to ? (from + to) / 2 : Math.min(Math.max(value, from), to));

/**
 * Places small labels right at their points instead of beside the brain, like pins on a map: a little above, or below
 * at the upper edge. Neighbours lean away from each other, so two points close together keep separate pins.
 */
export function placePins(labels: readonly LabelBox[], frame: Rect): PlacedLabel[] {
  const pins = [...labels].sort((a, b) => a.x - b.x || a.id.localeCompare(b.id));
  const spacing = 2 * PIN.across;
  let edge = -Infinity;
  return pins.map(({ id, x, y, width, height }, index) => {
    // Every pin to the right of this one still needs its place.
    const last = frame.right - width / 2 - (pins.length - 1 - index) * spacing;
    const wanted = x + (index - (pins.length - 1) / 2) * spacing;
    const centerX = Math.max(within(wanted, frame.left + width / 2, last), edge);
    edge = centerX + spacing;
    const above = y - PIN.up;
    const beside = above - height / 2 >= frame.top ? above : y + PIN.up;
    const centerY = within(beside, frame.top + height / 2, frame.bottom - height / 2);
    return { id, side: 'start', centerX, centerY, lineX: centerX, lineY: centerY };
  });
}

/** A label in directions that suit both arrangements: `along` the column or row, and `across` from side to side. */
interface Item {
  id: string;
  along: number;
  across: number;
  length: number;
  depth: number;
}

/** An item with the middle of its label and the start of its line. */
interface Placed extends Item {
  side: Side;
  middle: number;
  edge: number;
}

/**
 * Returns the middles of labels in a line, each as near to its wish as the others allow. Wishes that collide move
 * apart evenly around their common middle.
 */
function spread(items: readonly Item[], from: number, to: number, gap: number): number[] {
  let used = 0;
  const offsets = items.map(({ length }) => {
    const offset = used + length / 2;
    used += length + gap;
    return offset;
  });
  const spare = Math.max(to - from - (used - gap), 0);
  // Without their lengths, the labels are points that must stay in order: average every group that is not.
  const groups: { sum: number; count: number }[] = [];
  items.forEach(({ along }, index) => {
    let group = { sum: along - from - (offsets[index] ?? 0), count: 1 };
    for (let last = groups.at(-1); last && last.sum / last.count > group.sum / group.count; last = groups.at(-1)) {
      group = { sum: group.sum + last.sum, count: group.count + last.count };
      groups.pop();
    }
    groups.push(group);
  });
  const shifts = groups.flatMap(({ sum, count }) => Array<number>(count).fill(Math.min(Math.max(sum / count, 0), spare)));
  return offsets.map((offset, index) => from + offset + (shifts[index] ?? 0));
}

/** Tells on which side of the line through `a` a point lies. */
const sideOf = (a: Placed, along: number, across: number) =>
  Math.sign((a.middle - a.along) * (across - a.across) - (a.edge - a.across) * (along - a.along));

/** Tells whether the lines of two labels cross. */
const isCrossing = (a: Placed, b: Placed) =>
  sideOf(a, b.along, b.across) !== sideOf(a, b.middle, b.edge) && sideOf(b, a.along, a.across) !== sideOf(b, a.middle, a.edge);

/** Returns the distance from a point to the line of a label. */
function distanceToLine(line: Placed, { along, across }: Item): number {
  const dx = line.middle - line.along;
  const dy = line.edge - line.across;
  const share = ((along - line.along) * dx + (across - line.across) * dy) / (dx * dx + dy * dy || 1);
  const nearest = Math.min(Math.max(share, 0), 1);
  return Math.hypot(line.along + nearest * dx - along, line.across + nearest * dy - across);
}

/** Bounds of the labels in the turned directions. */
interface Room {
  from: number;
  to: number;
  /** Outer edges, and the lines beside the brain where labels end. */
  outer: { start: number; end: number };
  inner: { start: number; end: number };
  gap: number;
}

/** Places the labels of one side, and swaps neighbours until their lines no longer cross. */
function placeSide(items: readonly Item[], side: Side, room: Room): Placed[] {
  const order = [...items].sort((a, b) => a.along - b.along);
  const depth = Math.max(0, ...order.map((item) => item.depth));
  const edge =
    side === 'start' ? Math.max(room.inner.start, room.outer.start + depth) : Math.min(room.inner.end, room.outer.end - depth);
  for (let attempt = 0; ; attempt += 1) {
    const middles = spread(order, room.from, room.to, room.gap);
    const placed = order.map((item, index) => ({ ...item, side, edge, middle: middles[index] ?? 0 }));
    const index = placed.findIndex((item, at) => {
      const next = placed[at + 1];
      return next !== undefined && isCrossing(item, next);
    });
    if (index < 0 || attempt === order.length * 2) return placed;
    order.splice(index, 2, ...order.slice(index, index + 2).reverse());
  }
}

/** Returns how bad an arrangement is. Lower is better. */
function costOf(placed: readonly Placed[], room: Room, before: ReadonlyMap<string, Side>): number {
  let cost = 0;
  for (const side of ['start', 'end'] as const) {
    const own = placed.filter((item) => item.side === side);
    const used = own.reduce((sum, item) => sum + item.length + room.gap, -room.gap);
    // Too many labels for one side would overlap.
    cost += Math.max(used - (room.to - room.from), 0) * COST.crossing;
  }
  placed.forEach((item, index) => {
    cost += Math.hypot(item.middle - item.along, item.edge - item.across);
    if (before.has(item.id) && before.get(item.id) !== item.side) cost += COST.switching;
    placed.forEach((other, at) => {
      if (at > index && isCrossing(item, other)) cost += COST.crossing;
      if (at !== index && distanceToLine(item, other) < TOUCHING) cost += COST.touching;
    });
  });
  return cost;
}

/**
 * Places every label around `content`, the part of the frame that the brain takes up. It compares all ways to divide
 * the labels between the two sides, which is quick for the handful of labels a picture can hold. Pass the last result
 * as `previous` so that labels do not hop between the sides while the brain turns.
 */
export function placeLabels(
  labels: readonly LabelBox[],
  frame: Rect,
  content: Rect,
  previous: readonly PlacedLabel[] = [],
): PlacedLabel[] {
  const isRows = arrangementFor(frame.right - frame.left) === 'rows';
  const gap = isRows ? GAP.rows : GAP.columns;
  const items = labels.map(({ id, x, y, width, height }): Item =>
    isRows ? { id, along: x, across: y, length: width, depth: height } : { id, along: y, across: x, length: height, depth: width },
  );
  const room: Room = isRows
    ? {
        from: frame.left,
        to: frame.right,
        outer: { start: frame.top, end: frame.bottom },
        inner: { start: content.top - gap.brain, end: content.bottom + gap.brain },
        gap: gap.between,
      }
    : {
        from: frame.top,
        to: frame.bottom,
        outer: { start: frame.left, end: frame.right },
        inner: { start: content.left - gap.brain, end: content.right + gap.brain },
        gap: gap.between,
      };
  const before = new Map(previous.map(({ id, side }) => [id, side]));

  let best: Placed[] = [];
  let lowest = Infinity;
  for (let division = 0; division < 2 ** items.length; division += 1) {
    const isStart = (_: Item, index: number) => Math.floor(division / 2 ** index) % 2 === 0;
    const placed = [
      ...placeSide(items.filter(isStart), 'start', room),
      ...placeSide(items.filter((item, index) => !isStart(item, index)), 'end', room),
    ];
    const cost = costOf(placed, room, before);
    if (cost < lowest) {
      best = placed;
      lowest = cost;
    }
  }

  return best.map(({ id, side, middle, edge, depth }) => {
    const across = edge + (side === 'start' ? -depth / 2 : depth / 2);
    return isRows
      ? { id, side, centerX: middle, centerY: across, lineX: middle, lineY: edge }
      : { id, side, centerX: across, centerY: middle, lineX: edge, lineY: middle };
  });
}
