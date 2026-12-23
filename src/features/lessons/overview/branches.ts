/**
 * Grows the branching shapes of nerve cells for the chapter pictures. The same numbers always give the same shape.
 */

/** Lines of one width, as an SVG path. */
export interface Strand {
  d: string;
  width: number;
}

interface Growth {
  /** Where the branch starts. */
  x: number;
  y: number;
  /** Direction in degrees, clockwise from "right". */
  angle: number;
  length: number;
  /** Width at the start; the tips are much thinner. */
  width: number;
  /** How many times the branch divides. */
  forks: number;
}

/** Returns a function that gives the next number between two limits (mulberry32). */
function createNumbers(seed: number) {
  let state = seed >>> 0;
  return (least: number, most: number) => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return least + ((most - least) * ((mixed ^ (mixed >>> 14)) >>> 0)) / 4294967296;
  };
}

/** Length of the straight pieces that a branch is made of. */
const STEP = 5;

/** Over this many pieces a branch widens towards the cell body, so that the two flow into each other. */
const ROOT_STEPS = 4;

/** Grows branches that wind, divide and get thinner, with small spines on them. Call it once, outside of rendering. */
export function growBranches(seed: number, starts: readonly Growth[]): Strand[] {
  const between = createNumbers(seed);
  /** Numbers of their own, so that the spines do not change the shape of the branches. */
  const forSpines = createNumbers(seed + 1);
  const byWidth = new Map<number, string>();

  /** Adds a straight piece to the lines of its width. */
  const draw = (from: string, x: number, y: number, width: number) => {
    const rounded = Math.round(width * 2) / 2;
    byWidth.set(rounded, `${byWidth.get(rounded) ?? ''}M${from}L${x.toFixed(1)} ${y.toFixed(1)}`);
  };

  /** Draws one branch and the ones that leave from its end. */
  const grow = ({ x, y, angle, length, width, forks }: Growth, isRoot: boolean) => {
    const steps = Math.max(2, Math.round(length / STEP));
    const endWidth = forks > 0 ? width * 0.62 : Math.min(width * 0.5, 1.2);
    let turn = 0;
    for (let step = 0; step < steps; step += 1) {
      turn = turn * 0.8 + between(-5, 5);
      angle += turn;
      const from = `${x.toFixed(1)} ${y.toFixed(1)}`;
      x += Math.cos((angle * Math.PI) / 180) * STEP;
      y += Math.sin((angle * Math.PI) / 180) * STEP;
      const root = isRoot ? 1 + 1.1 * Math.max(0, 1 - step / ROOT_STEPS) ** 2 : 1;
      draw(from, x, y, (width + ((endWidth - width) * step) / steps) * root);
      if (step > ROOT_STEPS && forSpines(0, 1) < 0.34) {
        // A spine: a short stub to one side.
        const side = ((angle + (forSpines(0, 1) < 0.5 ? -80 : 80)) * Math.PI) / 180;
        const reach = width / 2 + forSpines(2, 3.2);
        draw(`${x.toFixed(1)} ${y.toFixed(1)}`, x + Math.cos(side) * reach, y + Math.sin(side) * reach, 1);
      }
    }
    if (forks === 0) return;
    const spread = between(22, 34);
    const lean = between(-8, 8);
    for (const side of [-1, 1]) {
      grow({ x, y, angle: angle + side * spread + lean, length: length * between(0.62, 0.9), width: endWidth, forks: forks - 1 }, false);
    }
  };

  starts.forEach((start) => grow(start, true));
  return [...byWidth].map(([width, d]) => ({ d, width }));
}
