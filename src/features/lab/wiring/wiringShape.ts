/**
 * The glass network of the experiment "Wire a network", grown from the parts of the lesson "Neurons firing together".
 * Everything that the visitor could ask for is grown once: each neuron as both kinds in the same place, and every
 * connection between all of them. Only the parts in use are drawn, so nothing has to be built while the picture moves.
 */
import { Vector3 } from 'three';
import { NETWORK_CELLS } from '../../../data/lab/index.ts';
import { allLinks } from '../../../data/lab/links.ts';
import { growNetwork, type Detail, type GrownNetwork } from '../../lessons/scenes/networkShape.ts';
import type { Shot, Spot } from '../../lessons/stage3d/cameraPath.ts';

/** From the start on the left over two pairs to the goal on the right. Neurons stand at different depths. */
const LAYOUT = {
  full: { places: [[-5.35, -0.25, 0.4], [-2.05, 1.75, -0.6], [-1.85, -2.05, 0.6], [1.8, 1.55, 0.6], [2.1, -2.0, -0.6], [5.35, -0.15, 0.2]], scale: 0.76, reach: 0.62, signSize: 0.38 },
  light: { places: [[-3.6, -0.1, 0.3], [-1.5, 2.45, -0.5], [-1.2, -2.35, 0.5], [1.25, 2.4, 0.5], [1.5, -2.4, -0.5], [3.6, 0.1, 0.1]], scale: 0.62, reach: 0.58, signSize: 0.5 },
} as const;

const DETAIL: Record<'full' | 'light', Detail> = {
  full: { body: [32, 22], tipSides: 5, sides: 7, stemSides: 16, step: 0.2, strandSides: 8, strandStep: 0.26, spines: 0.5, strandSize: 1.4 },
  light: { body: [24, 16], tipSides: 4, sides: 6, stemSides: 12, step: 0.3, strandSides: 6, strandStep: 0.4, spines: 0.3, strandSize: 1.4 },
};

/** The whole network from the front. */
export const SHOTS: Record<'wide' | 'compact', Shot> = {
  wide: { look: [0, 0, 0], azimuth: -0.06, elevation: 0.08, width: 14.6, height: 9 },
  compact: { look: [0, 0.3, 0], azimuth: -0.04, elevation: 0.06, width: 10.3, height: 9.1 },
};

/** Number of the cell that stands for a neuron as one kind: 0 excitatory, 1 inhibitory. */
export const variantOf = (cell: number, kind: 0 | 1) => cell * 2 + kind;
/** Number of the strand for a connection, given the kinds of its two neurons. */
export const strandOf = (link: number, from: 0 | 1, to: 0 | 1) => link * 4 + from * 2 + to;

export interface WiringShape extends GrownNetwork {
  /** Centre of each neuron. */
  places: readonly Spot[];
  /** The way of a signal along each connection, to an excitatory and to an inhibitory neuron. They end at different surfaces. */
  lines: readonly (readonly [readonly Vector3[], readonly Vector3[]])[];
  /** Share of each connection that lies inside the body of its sender. */
  roots: readonly number[];
  /** Size of the plus and minus signs, given the radius of a body as 1. */
  signSize: number;
}

/** Grows the network. */
function grow(detail: 'full' | 'light'): WiringShape {
  const { places, scale, reach, signSize } = LAYOUT[detail];
  const kinds = [0, 1] as const;
  const network = growNetwork({
    cells: places.flatMap((place, cell) => kinds.map((kind) => ({ seed: cell + 3, inhibitory: kind === 1, close: false, centre: new Vector3(...place), reach }))),
    links: allLinks(NETWORK_CELLS).flatMap(({ from, to }) => kinds.flatMap((start) => kinds.map((end) => ({ from: variantOf(from, start), to: variantOf(to, end) })))),
    scale,
    detail: DETAIL[detail],
    exchangeable: true,
  });
  const lines = allLinks(NETWORK_CELLS).map((_, link) => [network.strands[strandOf(link, 0, 0)]!.points, network.strands[strandOf(link, 0, 1)]!.points] as const);
  return {
    ...network,
    places: places.map((place) => [...place]),
    lines,
    signSize,
    roots: lines.map(([line]) => line.findIndex((point) => point.distanceTo(line[0]!) > network.radius * 1.15) / (line.length - 1)),
  };
}

const shapes = new Map<string, WiringShape>();

/** Returns the network, grown on the first call: the full one, or a light one for small screens. */
export function wiringShape(detail: 'full' | 'light'): WiringShape {
  const shape = shapes.get(detail) ?? grow(detail);
  shapes.set(detail, shape);
  return shape;
}
