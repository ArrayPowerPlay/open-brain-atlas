/**
 * Turns a skeleton into the outline of a body, for the hands in the extra pictures. Every bone is a stick with a thickness
 * at each end; where bones meet they melt into each other, so that a hand is one closed line with soft webs between the
 * fingers. The same measurement also tells how deep a place lies under the skin, which gives the shading. No React here.
 */
import { mix } from '../../drawing/motion.ts';
import type { Point } from '../../drawing/geometry.ts';

/** A stick with round ends, and its thickness (radius) at both ends. */
export interface Bone {
  from: Point;
  to: Point;
  start: number;
  end: number;
}

/** Distance from a place to the skin: negative inside the body, positive outside. */
export type Skin = (x: number, y: number) => number;

export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Distances to the skin on a square grid. */
interface Field {
  box: Box;
  step: number;
  columns: number;
  rows: number;
  values: Float32Array;
}

/** Joins places into bones, one radius per place. */
export const chain = (joints: readonly Point[], radii: readonly number[]): Bone[] =>
  joints.slice(1).map((to, index) => ({ from: joints[index]!, to, start: radii[index]!, end: radii[index + 1]! }));

/** Returns the distance from a place to the surface of one bone. */
function boneDistance(x: number, y: number, { from, to, start, end }: Bone): number {
  const [alongX, alongY] = [to.x - from.x, to.y - from.y];
  const length = alongX * alongX + alongY * alongY;
  const share = length === 0 ? 0 : Math.min(1, Math.max(0, ((x - from.x) * alongX + (y - from.y) * alongY) / length));
  const [awayX, awayY] = [x - from.x - alongX * share, y - from.y - alongY * share];
  // Not Math.hypot: this runs some hundred thousand times for each picture, and the plain root is several times faster.
  return Math.sqrt(awayX * awayX + awayY * awayY) - mix(start, end, share);
}

/** Returns the smaller of two distances, rounded off where they are less than `blend` apart. */
function softMin(a: number, b: number, blend: number): number {
  const near = Math.max(0, blend - Math.abs(a - b)) / blend;
  return Math.min(a, b) - (near * near * blend) / 4;
}

/** Further away from a group of bones than this, nothing is drawn, and its distance need not be known. */
const REACH = 10;

/** Returns the box around a group of bones, outside of which a place is further than `REACH` from their skin. */
function reachOf(bones: readonly Bone[]): Box {
  const edge = (pick: (place: Point, radius: number) => number) => bones.flatMap(({ from, to, start, end }) => [pick(from, start), pick(to, end)]);
  return {
    left: Math.min(...edge(({ x }, radius) => x - radius)) - REACH,
    top: Math.min(...edge(({ y }, radius) => y - radius)) - REACH,
    right: Math.max(...edge(({ x }, radius) => x + radius)) + REACH,
    bottom: Math.max(...edge(({ y }, radius) => y + radius)) + REACH,
  };
}

/**
 * Melts groups of bones, such as fingers and palm, into one body. `blend` is how wide the soft transition between two
 * groups is. Bones of the same group blend less, so that a joint stays only a little thicker than the bones.
 * Places far from every bone count as endlessly far away: that keeps a moving hand quick to draw.
 */
export function blendBones(groups: readonly (readonly Bone[])[], blend: number, joint = 2): Skin {
  const near = groups.map((bones) => ({ bones, reach: reachOf(bones) }));
  return (x, y) => {
    let body = Infinity;
    for (const { bones, reach } of near) {
      if (x < reach.left || x > reach.right || y < reach.top || y > reach.bottom) continue;
      let group = Infinity;
      for (const bone of bones) group = softMin(group, boneDistance(x, y, bone), joint);
      body = softMin(body, group, blend);
    }
    return body;
  };
}

/** Measures the distance to the skin all over a box. */
export function sampleField(skin: Skin, box: Box, step: number): Field {
  const columns = Math.ceil((box.right - box.left) / step) + 1;
  const rows = Math.ceil((box.bottom - box.top) / step) + 1;
  const values = new Float32Array(columns * rows);
  for (let row = 0; row < rows; row += 1) for (let column = 0; column < columns; column += 1) values[row * columns + column] = skin(box.left + column * step, box.top + row * step);
  return { box, step, columns, rows, values };
}

/**
 * Returns the closed lines at one distance from the skin: 0 is the outline, -3 lies 3 units inside it. The body must not
 * reach the edge of the box. (This is "marching squares": each cell of the grid holds a short piece, the pieces are joined.)
 */
export function contours({ box, step, columns, rows, values }: Field, level: number): Point[][] {
  /** Place where the line crosses an edge of the grid, by the number of that edge. */
  const places = new Map<number, Point>();
  const following = new Map<number, number>();
  const at = (column: number, row: number) => values[row * columns + column]! - level;
  /** Notes the crossing of the edge that starts at a grid point and goes right (`down` = 0) or down (1). Returns its number. */
  const cross = (column: number, row: number, down: 0 | 1) => {
    const id = (row * columns + column) * 2 + down;
    if (!places.has(id)) {
      const [a, b] = [at(column, row), at(column + 1 - down, row + down)];
      const share = a / (a - b);
      places.set(id, { x: box.left + (column + (down ? 0 : share)) * step, y: box.top + (row + (down ? share : 0)) * step });
    }
    return id;
  };
  for (let row = 0; row < rows - 1; row += 1) {
    for (let column = 0; column < columns - 1; column += 1) {
      const [a, b, c, d] = [at(column, row), at(column + 1, row), at(column + 1, row + 1), at(column, row + 1)];
      const corners = [a < 0, b < 0, c < 0, d < 0];
      if (corners.every((inside) => inside === corners[0])) continue;
      const edges = [() => cross(column, row, 0), () => cross(column + 1, row, 1), () => cross(column, row + 1, 0), () => cross(column, row, 1)];
      // Going round the cell, the line enters where it gets inside the body and leaves where it gets out again.
      const enters = [0, 1, 2, 3].filter((side) => !corners[side] && corners[(side + 1) % 4]);
      const leaves = [0, 1, 2, 3].filter((side) => corners[side] && !corners[(side + 1) % 4]);
      // Two opposite corners inside: the middle of the cell decides whether they belong together.
      const joined = enters.length === 2 && a + b + c + d < 0;
      enters.forEach((side) => {
        const partner = leaves.length === 1 ? leaves[0]! : joined ? (side + 3) % 4 : (side + 1) % 4;
        following.set(edges[side]!(), edges[partner]!());
      });
    }
  }
  const loops: Point[][] = [];
  while (following.size > 0) {
    const loop: Point[] = [];
    let id = following.keys().next().value;
    while (id !== undefined && following.has(id)) {
      loop.push(places.get(id)!);
      const next = following.get(id);
      following.delete(id);
      id = next;
    }
    loops.push(loop);
  }
  return loops;
}

/** Rounds a coordinate, so that paths stay short. */
const round = (value: number) => Math.round(value * 100) / 100;

/** Writes closed lines as one SVG path of soft curves that pass between neighbouring points. */
export function toPath(loops: readonly (readonly Point[])[]): string {
  return loops
    .map((loop) => {
      const middle = (index: number) => {
        const [a, b] = [loop[index % loop.length]!, loop[(index + 1) % loop.length]!];
        return `${round((a.x + b.x) / 2)} ${round((a.y + b.y) / 2)}`;
      };
      return `M${middle(0)}${loop.map((_, index) => { const { x, y } = loop[(index + 1) % loop.length]!; return `Q${round(x)} ${round(y)} ${middle(index + 1)}`; }).join('')}Z`;
    })
    .join('');
}

/** How deep the layers of a glass body lie under its skin. The outline comes first. */
const DEPTHS = [0, -0.6, -1.2, -1.9, -2.6, -3.4, -4.3, -5.3];

/** The outline of a body and the lines of equal depth inside it, as SVG paths. */
export interface Layers {
  outline: string;
  inner: readonly string[];
}

/** Returns everything that `GlassBody` needs to draw a body. */
export function layersOf(skin: Skin, box: Box, step = 2.5): Layers {
  const field = sampleField(skin, box, step);
  const [outline, ...inner] = DEPTHS.map((depth) => toPath(contours(field, depth)));
  return { outline: outline!, inner };
}
