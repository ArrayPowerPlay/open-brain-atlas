/**
 * Curve helpers for drawing organic shapes: smooth lines through points, and limbs that taper.
 */

export interface Point {
  x: number;
  y: number;
}

/** Rounds a coordinate, so that paths stay short and tests are exact. */
const round = (value: number) => Math.round(value * 100) / 100 + 0;

/** Moves from one point towards another by a share of the distance. */
export const between = (from: Point, to: Point, share: number): Point => ({
  x: from.x + (to.x - from.x) * share,
  y: from.y + (to.y - from.y) * share,
});

/**
 * Returns a spot on the wall of a channel protein, where a label can point to it. The pore in the middle opens and lets
 * ions through; the wall is always there. `side` is -1 for the left and 1 for the right half, `level` goes from -1 (upper
 * end) to 1 (lower end).
 */
export const channelWall = ({ x, y }: Point, size: { width: number; height: number }, side: -1 | 1, level: number): Point => ({
  x: x + side * size.width * 0.74,
  y: y + (level * size.height) / 2,
});

/** Samples a smooth curve (Catmull-Rom) through all points, with `steps` pieces between each pair. */
export function curve(points: readonly Point[], steps = 16): Point[] {
  const result: Point[] = [];
  for (let index = 0; index < points.length - 1; index += 1) {
    const start = points[index]!;
    const end = points[index + 1]!;
    const before = points[index - 1] ?? start;
    const after = points[index + 2] ?? end;
    /** Interpolates one coordinate. */
    const blend = (key: keyof Point, share: number) =>
      0.5 *
      (2 * start[key] +
        (end[key] - before[key]) * share +
        (2 * before[key] - 5 * start[key] + 4 * end[key] - after[key]) * share ** 2 +
        (3 * start[key] - before[key] - 3 * end[key] + after[key]) * share ** 3);
    for (let step = 0; step < steps; step += 1) {
      result.push({ x: round(blend('x', step / steps)), y: round(blend('y', step / steps)) });
    }
  }
  const last = points.at(-1);
  return last ? [...result, last] : result;
}

/** Returns the distance along a line of points up to each point. */
function lengths(points: readonly Point[]): number[] {
  let total = 0;
  return points.map((point, index) => {
    const previous = points[index - 1];
    if (previous) total += Math.hypot(point.x - previous.x, point.y - previous.y);
    return total;
  });
}

/** Returns the point that lies the given share (0–1) of the way along a line of points. */
export function pointAt(points: readonly Point[], share: number): Point {
  const distances = lengths(points);
  const target = Math.min(1, Math.max(0, share)) * distances.at(-1)!;
  const end = Math.max(1, distances.findIndex((distance) => distance >= target));
  const start = end - 1;
  const piece = distances[end]! - distances[start]!;
  return between(points[start]!, points[end]!, piece === 0 ? 0 : (target - distances[start]!) / piece);
}

/** Returns the part of a line between two shares (0–1) of its length. */
export function slice(points: readonly Point[], from: number, to: number, steps = 12): Point[] {
  return Array.from({ length: steps + 1 }, (_, step) => pointAt(points, from + ((to - from) * step) / steps));
}

/** Outlines a line as a limb whose width goes from `startWidth` to `endWidth`. Returns a closed ring of points. */
export function taper(points: readonly Point[], startWidth: number, endWidth: number): Point[] {
  const distances = lengths(points);
  const total = distances.at(-1)!;
  /** Returns the edge points on one side; `side` is 1 or -1. */
  const edge = (side: number) =>
    points.map((point, index) => {
      const before = points[index - 1] ?? point;
      const after = points[index + 1] ?? point;
      const length = Math.hypot(after.x - before.x, after.y - before.y) || 1;
      // Wide ends flare into what they grow from, which looks more natural than a straight cone.
      const share = Math.sqrt(distances[index]! / total);
      const half = ((startWidth + (endWidth - startWidth) * share) / 2) * side;
      return {
        x: round(point.x - ((after.y - before.y) / length) * half),
        y: round(point.y + ((after.x - before.x) / length) * half),
      };
    });
  return [...edge(1), ...edge(-1).reverse()];
}

/** Writes points as an SVG path. Give it sampled points: neighbours are joined by short straight lines. */
export function smoothPath(points: readonly Point[], closed = false): string {
  const line = points.map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'}${round(x)} ${round(y)}`).join('');
  return closed ? `${line}Z` : line;
}
