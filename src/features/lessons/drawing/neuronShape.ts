/**
 * Builds the outlines and signal paths of a whole neuron: cell body, dendrites, axon and terminals.
 * Shared by every scene that shows complete neurons.
 */
import { curve, smoothPath, taper, type Point } from './geometry.ts';

/** A dendrite: its main line from the cell body outwards, a side branch, and a small twig. */
interface Dendrite {
  stem: readonly Point[];
  /** Index of the stem point where the side branch starts, then the rest of the branch. */
  fork: number;
  branch: readonly Point[];
  /** A short offshoot, for looks only: it carries no signal of its own. */
  twig: readonly Point[];
}

/** Writes points compactly. */
const at = (...pairs: [number, number][]): Point[] => pairs.map(([x, y]) => ({ x, y }));

/** Dendrites around a cell body at the origin whose axon leaves to the right. */
const DENDRITES: readonly Dendrite[] = [
  { stem: at([-18, -16], [-62, -48], [-108, -92], [-138, -148], [-186, -182]), fork: 2, branch: at([-160, -100], [-214, -122]), twig: at([-136, -140], [-122, -172], [-132, -204]) },
  { stem: at([-20, 0], [-78, 2], [-132, -16], [-186, -22], [-244, -52]), fork: 1, branch: at([-128, 28], [-184, 28], [-238, 52]), twig: at([-184, -22], [-214, -14], [-250, -16]) },
  { stem: at([-16, 18], [-58, 62], [-96, 112], [-150, 146], [-172, 196]), fork: 2, branch: at([-92, 160], [-112, 208]), twig: at([-148, 145], [-184, 140], [-216, 156]) },
  { stem: at([0, -20], [8, -72], [-14, -122], [-8, -168], [-38, -208]), fork: 1, branch: at([46, -112], [54, -156], [88, -188]), twig: at([-10, -164], [10, -188], [12, -214]) },
  { stem: at([2, 20], [14, 74], [2, 118], [22, 162], [12, 206]), fork: 1, branch: at([54, 108], [70, 150], [108, 178]), twig: at([21, 158], [44, 184], [46, 212]) },
];

/** Outline points of the cell body around the origin. */
const BODY = at([44, 0], [36, 28], [12, 45], [-18, 46], [-42, 28], [-50, 0], [-40, -30], [-16, -47], [14, -44], [37, -27]);

interface NeuronShapeOptions {
  /** Centre of the cell body. */
  body: Point;
  scale: number;
  /** Direction in which the axon leaves, in degrees clockwise from "right". */
  angle?: number;
  /** Points the axon passes through after leaving the cell body, in drawing coordinates. */
  axon: readonly Point[];
  /** Where each terminal branch ends, in drawing coordinates. */
  terminals?: readonly Point[];
}

/** Outlines are closed paths to fill; lines run in the direction a signal travels. */
export interface NeuronShape {
  body: Point;
  scale: number;
  outlines: string[];
  /** Which part each outline belongs to. */
  outlineParts: string[];
  /** Outlines of single parts, used to highlight them. */
  parts: { dendrites: string[]; body: string; hillock: string; axon: string; terminals: string[] };
  /** From each dendrite tip to the cell body, as points and as paths. */
  dendritePoints: Point[][];
  dendriteLines: string[];
  /** Tips of all dendrites, in the order of `dendriteLines`. */
  dendriteTips: Point[];
  axonPoints: Point[];
  /** Centres of the bulbs at the ends of the terminals. */
  terminalTips: readonly Point[];
  /** From the axon hillock, where a neuron's own signal starts, to the end of the axon. */
  axonLine: string;
  /** From the end of the axon to each terminal. */
  terminalLines: string[];
}

/** Returns a round outline. */
export function disc(centre: Point, radius: number): string {
  const { x, y } = centre;
  return `M${x - radius} ${y}a${radius} ${radius} 0 1 0 ${radius * 2} 0a${radius} ${radius} 0 1 0 ${-radius * 2} 0Z`;
}

/** Builds a neuron. Call it once per layout, outside of rendering. */
export function buildNeuron({ body, scale, angle = 0, axon, terminals = [] }: NeuronShapeOptions): NeuronShape {
  const cos = Math.cos((angle * Math.PI) / 180);
  const sin = Math.sin((angle * Math.PI) / 180);
  /** Moves a point from around the origin to its place in the drawing. */
  const place = ({ x, y }: Point): Point => ({
    x: body.x + (x * cos - y * sin) * scale,
    y: body.y + (x * sin + y * cos) * scale,
  });

  const limbs = DENDRITES.flatMap(({ stem, fork, branch, twig }) => [
    { points: curve(stem.map(place)), from: 27, to: 3.5 },
    { points: curve([...stem.slice(fork, fork + 1), ...branch].map(place)), from: 12, to: 3 },
    { points: curve(twig.map(place)), from: 5, to: 2.5 },
  ]);
  const routes = DENDRITES.flatMap(({ stem, fork, branch }) => [
    curve([...stem].reverse().map(place)),
    curve([...[...branch].reverse(), ...stem.slice(0, fork + 1).reverse()].map(place)),
  ]);

  const hillockEnd = place({ x: 92, y: 0 });
  const hillock = curve([place({ x: 18, y: 0 }), place({ x: 54, y: 0 }), hillockEnd]);
  const axonPoints = curve([hillockEnd, ...axon]);
  // A neuron's own signal starts here, just outside the round cell body, and not in its middle.
  const signalStart = place({ x: 52, y: 0 });
  const end = axonPoints.at(-1)!;
  const beforeEnd = axonPoints.at(-6)!;
  const twigs = terminals.map((tip) => {
    // Leave in the direction of the axon first, then bend towards the tip.
    const reach = Math.hypot(tip.x - end.x, tip.y - end.y) * 0.4;
    const length = Math.hypot(end.x - beforeEnd.x, end.y - beforeEnd.y) || 1;
    const bend = {
      x: end.x + ((end.x - beforeEnd.x) / length) * reach + (tip.x - end.x) * 0.12,
      y: end.y + ((end.y - beforeEnd.y) / length) * reach + (tip.y - end.y) * 0.12,
    };
    return curve([end, bend, tip]);
  });

  /** Outlines a limb with a round tip. Widths are given for scale 1. */
  const limb = (points: readonly Point[], from: number, to: number) =>
    smoothPath(taper(points, from * scale, to * scale), true) + disc(points.at(-1)!, (to * scale) / 2);
  const thickness = Math.max(6, 11 * scale) / scale;
  const ring = [...BODY, BODY[0]!, BODY[1]!].map(place);
  const parts = {
    dendrites: limbs.map(({ points, from, to }) => limb(points, from, to)),
    // The curve runs once around; the extra points only make the seam smooth.
    body: smoothPath(curve(ring).slice(16), true),
    hillock: limb(hillock, 74, thickness),
    axon: limb(axonPoints, thickness, thickness),
    terminals: twigs.flatMap((points, index) => [
      limb(points, thickness * 0.8, thickness * 0.5),
      disc(terminals[index]!, 11 * Math.sqrt(scale)),
    ]),
  };
  return {
    body,
    scale,
    parts,
    outlines: [...parts.dendrites, parts.body, parts.hillock, parts.axon, ...parts.terminals],
    outlineParts: [
      ...parts.dendrites.map(() => 'dendrites'),
      'soma',
      'hillock',
      'axon',
      ...parts.terminals.map(() => 'terminals'),
    ],
    dendritePoints: routes,
    dendriteLines: routes.map((points) => smoothPath(points)),
    dendriteTips: routes.map((points) => points[0]!),
    axonPoints,
    terminalTips: terminals,
    axonLine: smoothPath([signalStart, ...axonPoints]),
    terminalLines: twigs.map((points) => smoothPath(points)),
  };
}
