/**
 * Drawing of scene 9: twenty connected neurons, beside a chart of all their spikes and their sum. Browsers with 3D
 * graphics show NetworkStage.tsx instead; this flat drawing stands in for it elsewhere.
 */
import { lazy, memo } from 'react';
import { networkFiring, sceneDuration } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { Cell } from '../drawing/Cell.tsx';
import styles from '../drawing/drawing.module.css';
import { between, curve, pointAt, slice, smoothPath, taper, type Point } from '../drawing/geometry.ts';
import { clamp01, ease, pulse, scatter } from '../drawing/motion.ts';
import { disc } from '../drawing/neuronShape.ts';
import { TextLines, wrapText } from '../drawing/TextLines.tsx';
import { Glow } from '../drawing/Signal.tsx';
import { activity, brightness, CELL_COUNT, gridPlace, inhibition, INHIBITORY, isInhibitory, LINKS, SPIKES, TRAVEL } from './networkModel.ts';
import type { SceneDrawing, SceneProps } from './types.ts';

interface Chart {
  x: number;
  width: number;
  /** Baseline of the title, top of the first row and height of a row. */
  title: number;
  top: number;
  row: number;
  /** Baseline of the title of the sum, and the area of its curve. */
  sumTitle: number;
  sumTop: number;
  floor: number;
}

interface Layout {
  radius: number;
  cells: { centre: Point; outlines: string[] }[];
  /** Curved lines of all connections from sender to receiver, in the order of `LINKS`. */
  links: { points: Point[]; path: string }[];
  chart: Chart;
  /** Curve of the whole network's activity. */
  sum: string;
  /** Start of the legend, and the distance between its two entries. */
  legend: Point & { step: number };
}

const duration = sceneDuration(networkFiring);

/** Rows of the chart: excitatory neurons first, then the inhibitory ones. */
const ROW_OF = new Map(
  [...Array.from({ length: CELL_COUNT }, (_, cell) => cell).filter((cell) => !isInhibitory(cell)), ...INHIBITORY].map((cell, row) => [cell, row]),
);
const EXCITATORY_COUNT = CELL_COUNT - INHIBITORY.length;

/** Extra space between the two groups of rows. */
const GROUP_GAP = 6;

/** Returns the top of a neuron's row. */
function rowTop({ top, row }: Chart, cell: number): number {
  const index = ROW_OF.get(cell)!;
  return top + index * row + (index >= EXCITATORY_COUNT ? GROUP_GAP : 0);
}

/** Returns the horizontal place of a moment. */
const along = ({ x, width }: Chart, time: number) => x + (time / duration) * width;

interface LayoutOptions extends Pick<Layout, 'radius' | 'chart' | 'legend'> {
  origin: Point;
  step: Point;
  /** Turns the grid on its side: its rows become columns. */
  upright?: boolean;
}

/** Places neurons, connections and the curve of the sum for one screen shape. */
function createLayout({ origin, step, upright = false, ...base }: LayoutOptions): Layout {
  const { radius, chart } = base;
  const centres = Array.from({ length: CELL_COUNT }, (_, cell): Point => {
    const { x, y } = gridPlace(cell);
    const [across, down] = upright ? [y, x] : [x, y];
    return { x: origin.x + across * step.x, y: origin.y + down * step.y };
  });
  const links = LINKS.map(({ from, to }) => {
    // Both directions of a pair share one line, drawn from the lower to the higher number.
    const [start, end] = [centres[Math.min(from, to)]!, centres[Math.max(from, to)]!];
    const middle = between(start, end, 0.5);
    const side = scatter(from + to + from * to) < 0.5 ? 0.09 : -0.09;
    const bend = { x: middle.x - (end.y - start.y) * side, y: middle.y + (end.x - start.x) * side };
    const line = curve([start, bend, end], 8);
    return { points: from < to ? line : line.toReversed(), path: smoothPath(line) };
  });
  const cells = centres.map((centre, cell) => {
    // Every connection leaves or enters through a small limb, so the cell seems to grow into its network.
    const limbs = LINKS.flatMap(({ from, to }, index) => {
      if (from !== cell && (to !== cell || LINKS.some((link) => link.from === to && link.to === from))) return [];
      const line = from === cell ? links[index]!.points : links[index]!.points.toReversed();
      const limb = slice(line, 0.05, 0.42, 8);
      return [smoothPath(taper(limb, radius * 0.8, radius * 0.12), true)];
    });
    return { centre, outlines: [...limbs, disc(centre, radius)] };
  });
  const highest = chart.floor - chart.sumTop;
  const sum = smoothPath(
    Array.from({ length: 501 }, (_, index) => {
      const time = (index / 500) * duration;
      return { x: along(chart, time), y: chart.floor - Math.min(1, activity(time) * 1.15) * highest };
    }),
  );
  return { ...base, cells, links, sum };
}

const WIDE = createLayout({
  origin: { x: 74, y: 72 },
  step: { x: 111, y: 112 },
  radius: 17,
  legend: { x: 24, y: 466, step: 140 },
  chart: { x: 640, width: 300, title: 40, top: 54, row: 13.5, sumTitle: 364, sumTop: 374, floor: 440 },
});

const COMPACT = createLayout({
  origin: { x: 34, y: 24 },
  step: { x: 51, y: 54 },
  upright: true,
  radius: 10.5,
  legend: { x: 0, y: 299, step: 121 },
  chart: { x: 230, width: 146, title: 14, top: 40, row: 8.6, sumTitle: 240, sumTop: 248, floor: 298 },
});

/** Connections and neurons. They never change while the scene plays. */
const Network = memo(function Network({ layout }: { layout: Layout }) {
  return (
    <>
      {[...new Set(layout.links.map(({ path }) => path))].map((path) => (
        <path key={path} className={styles.connection} d={path} />
      ))}
      {layout.cells.map(({ centre, outlines }, cell) => (
        <Cell key={cell} outlines={outlines} light={centre} lightRadius={layout.radius * 2} tone={isInhibitory(cell) ? 'inhibitoryCell' : 'excitatoryCell'} />
      ))}
    </>
  );
});

/** Signals on their way along the connections, for every recent spike. */
function Signals({ layout, time }: { layout: Layout; time: number }) {
  return SPIKES.flatMap((spike, number) => {
    const share = (time - spike.time) / TRAVEL;
    if (share <= 0 || share >= 1) return [];
    return LINKS.flatMap(({ from }, index) => {
      if (from !== spike.cell) return [];
      const at = pointAt(layout.links[index]!.points, 0.12 + ease(clamp01(share)) * 0.76);
      return [
        <circle
          key={`${number}-${index}`}
          className={isInhibitory(from) ? styles.sparkInhibiting : styles.spark}
          cx={at.x}
          cy={at.y}
          r={layout.radius * 0.27}
          opacity={pulse(share, 0, 1, 0.2)}
        />,
      ];
    });
  });
}

/** All spikes up to now, one row per neuron, with the sum below. */
function SpikeChart({ layout, time }: { layout: Layout; time: number }) {
  const { pick } = useI18n();
  const { labels: texts } = networkFiring;
  const { chart } = layout;
  const now = along(chart, time);
  /** Returns the marks of one group as a single path. */
  const marks = (inhibitory: boolean) =>
    SPIKES.filter((spike) => spike.time <= time && isInhibitory(spike.cell) === inhibitory)
      .map((spike) => `M${along(chart, spike.time).toFixed(1)} ${rowTop(chart, spike.cell).toFixed(1)}v${(chart.row * 0.72).toFixed(1)}`)
      .join('');
  const bottom = chart.top + chart.row * CELL_COUNT + GROUP_GAP;
  const divider = chart.top + chart.row * EXCITATORY_COUNT + GROUP_GAP / 2 - 1;
  return (
    <>
      <TextLines className={styles.axisText} lines={wrapText(pick(texts.spikes), chart.width)} x={chart.x} y={chart.title} />
      <line className={styles.gridLine} x1={chart.x} x2={chart.x + chart.width} y1={divider} y2={divider} />
      <path className={styles.networkSpike} d={marks(false) || 'M0 0'} />
      <path className={styles.networkSpikeInhibiting} d={marks(true) || 'M0 0'} />
      <text className={styles.axisText} x={chart.x} y={chart.sumTitle}>
        {pick(texts.activity)}
      </text>
      <line className={styles.axis} x1={chart.x} x2={chart.x + chart.width} y1={chart.floor} y2={chart.floor} />
      <clipPath id="network-sum">
        <rect x={0} y={0} width={now} height={chart.floor + 2} />
      </clipPath>
      <g clipPath="url(#network-sum)">
        <path className={styles.traceArea} d={`${layout.sum}V${chart.floor}H${chart.x}Z`} />
        <path className={styles.trace} d={layout.sum} />
      </g>
      <line className={styles.playhead} x1={now} x2={now} y1={chart.top - 4} y2={bottom} />
    </>
  );
}

/** Draws the scene at one moment. */
function Scene({ time, compact }: SceneProps) {
  const { pick } = useI18n();
  const layout = compact ? COMPACT : WIDE;
  const { radius, legend } = layout;
  const { labels: texts } = networkFiring;
  const held = inhibition(time);

  return (
    <>
      {/* Inhibition surrounds the neurons it holds back. It stays behind them, so that their own colour does not change. */}
      {layout.cells.map(
        ({ centre }, cell) =>
          !isInhibitory(cell) && <Glow key={cell} at={centre} radius={radius * 2.6} strength={held * 0.7} color="var(--scene-inhibit)" />,
      )}
      <Network layout={layout} />
      {layout.cells.map(({ centre }, cell) => {
        const inhibiting = isInhibitory(cell);
        return (
          <g key={cell}>
            <Glow at={centre} radius={radius * 2.6} strength={brightness(cell, time)} color={inhibiting ? 'var(--scene-inhibit)' : undefined} />
            <text className={styles.bodyLetter} x={centre.x} y={centre.y + 6}>
              {inhibiting ? '−' : '+'}
            </text>
          </g>
        );
      })}
      <Signals layout={layout} time={time} />
      <g className={styles.legend}>
        <circle className={styles.spark} cx={legend.x + 5} cy={legend.y - 4.5} r={5} />
        <text x={legend.x + 14} y={legend.y}>
          {pick(texts.excitatory)}
        </text>
        <circle className={styles.sparkInhibiting} cx={legend.x + legend.step + 5} cy={legend.y - 4.5} r={5} />
        <text x={legend.x + legend.step + 14} y={legend.y}>
          {pick(texts.inhibitory)}
        </text>
      </g>
      <SpikeChart layout={layout} time={time} />
    </>
  );
}

export const networkDrawing: SceneDrawing = {
  Scene,
  wideSize: { width: 960, height: 480 },
  compactSize: { width: 380, height: 304 },
  Stage3D: lazy(() => import('./NetworkStage.tsx')),
};
