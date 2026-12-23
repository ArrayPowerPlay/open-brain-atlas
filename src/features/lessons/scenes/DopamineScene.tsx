/**
 * Drawing of scene 8: a dopamine neuron, its spikes in several trials (raster) and its firing rate below. Browsers with
 * 3D graphics show DopamineStage.tsx instead; this flat drawing stands in for it elsewhere.
 */
import { lazy, memo, useMemo } from 'react';
import { dopaminePredictionError, phaseRange } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { Cell } from '../drawing/Cell.tsx';
import styles from '../drawing/drawing.module.css';
import { smoothPath, type Point } from '../drawing/geometry.ts';
import { Label } from '../drawing/Label.tsx';
import { clamp01, pulse, ramp } from '../drawing/motion.ts';
import { buildNeuron, type NeuronShape } from '../drawing/neuronShape.ts';
import { Glow, Signal } from '../drawing/Signal.tsx';
import {
  BASELINE,
  blockAt,
  BLOCKS, COMPARISON,
  currentRow,
  HIGHEST_RATE,
  JUICE,
  LIGHT,
  rate,
  ROWS,
  rowTime,
  spikes,
  TRIAL_END,
  TRIAL_START,
  type Block,
  type Trial,
} from './dopamineModel.ts';
import type { SceneDrawing, SceneProps } from './types.ts';

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Layout {
  neuron: NeuronShape;
  neuronLabel: { at: Point; anchor?: 'start' | 'middle' | 'end' };
  /** Horizontal extent of the charts; time runs along it. */
  x: number;
  width: number;
  /** Middle of the two pictures for light and juice, and their size. */
  icons: number;
  iconSize: number;
  /** Baselines of the two titles. */
  rasterTitle: number;
  rateTitle: number;
  raster: { y: number; row: number };
  rate: { y: number; height: number };
  /** One box for each of the three outcomes compared at the end. */
  outcomes: Box[];
}

const WIDE: Layout = {
  neuron: buildNeuron({ body: { x: 152, y: 236 }, scale: 0.6, axon: [{ x: 246, y: 244 }, { x: 298, y: 236 }], terminals: [{ x: 330, y: 196 }, { x: 344, y: 238 }, { x: 328, y: 278 }] }),
  neuronLabel: { at: { x: 152, y: 412 }, anchor: 'middle' },
  x: 400,
  width: 540,
  icons: 44,
  iconSize: 1,
  rasterTitle: 98,
  rateTitle: 280,
  raster: { y: 112, row: 18 },
  rate: { y: 294, height: 138 },
  outcomes: [0, 1, 2].map((index) => ({ x: 400 + index * 184, y: 120, width: 172, height: 240 })),
};

const COMPACT: Layout = {
  neuron: buildNeuron({ body: { x: 62, y: 96 }, scale: 0.27, angle: 90, axon: [{ x: 62, y: 160 }, { x: 60, y: 196 }], terminals: [{ x: 36, y: 224 }, { x: 60, y: 232 }, { x: 86, y: 224 }] }),
  neuronLabel: { at: { x: 4, y: 266 } },
  x: 140,
  width: 236,
  icons: 20,
  iconSize: 0.8,
  rasterTitle: 60,
  rateTitle: 172,
  raster: { y: 70, row: 10.5 },
  rate: { y: 182, height: 96 },
  outcomes: [0, 1, 2].map((index) => ({ x: 140, y: 2 + index * 102, width: 236, height: 94 })),
};

/**
 * A vertical line at one moment, through the raster and the rate chart. It stops before each title and goes on below
 * it, so that it never runs through words. `to` cuts the line short.
 */
function MomentLine({ layout, x, from, to, className }: { layout: Layout; x: number; from: number; to: number; className?: string }) {
  const pieces = [
    [from, layout.rasterTitle - 14],
    [layout.raster.y - 6, layout.rateTitle - 14],
    [layout.rate.y - 6, layout.rate.y + layout.rate.height],
  ];
  return pieces.map(([start, end]) => {
    const [y1, y2] = [Math.max(start!, from), Math.min(end!, to)];
    return y2 > y1 && <line key={start} className={className} x1={x} x2={x} y1={y1} y2={y2} />;
  });
}

const error = phaseRange(dopaminePredictionError, 'error');

/** Returns the horizontal place of a moment inside a trial. */
const along = ({ x, width }: Pick<Layout, 'x' | 'width'>, moment: number) =>
  x + ((moment - TRIAL_START) / (TRIAL_END - TRIAL_START)) * width;

/** Width of one bar of the rate chart in seconds. */
const BAR = 0.07;

/** A light bulb. `on` goes from 0 (off) to 1 (shining). */
function Bulb({ x, y, size, on }: { x: number; y: number; size: number; on: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <Glow at={{ x: 0, y: -4 }} radius={34} strength={on} color="var(--scene-lamp)" />
      <path className={styles.pictogram} d="M-6 9C-6 4-12 1-12-6A12 12 0 0 1 12-6C12 1 6 4 6 9Z" />
      <path className={styles.lampLit} d="M-6 9C-6 4-12 1-12-6A12 12 0 0 1 12-6C12 1 6 4 6 9Z" opacity={on} />
      <path className={styles.pictogramLine} d="M-5 13H5M-3.5 17H3.5" />
    </g>
  );
}

/** A drop of juice; `missing` draws only its dashed outline. */
function Drop({ x, y, size, on, missing }: { x: number; y: number; size: number; on: number; missing: boolean }) {
  const outline = 'M0-17C5-8 11-2 11 5A11 11 0 0 1-11 5C-11-2-5-8 0-17Z';
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <Glow at={{ x: 0, y: 0 }} radius={34} strength={on} color="var(--scene-juice)" />
      <path className={missing ? styles.pictogramMissing : styles.pictogram} d={outline} />
      <path className={styles.juiceLit} d={outline} opacity={on} />
    </g>
  );
}

/** The spikes of one row up to the moment it has reached. */
const Row = memo(function Row({ layout, times, y, until }: { layout: Layout; times: number[]; y: number; until: number }) {
  const path = times.filter((time) => time <= until).map((time) => `M${along(layout, time).toFixed(1)} ${y}v${layout.raster.row * 0.62}`).join('');
  return path ? <path className={styles.rasterTick} d={path} /> : null;
});

/** Rate of a trial as bars up to a moment. */
function RateBars({ layout, trial, until }: { layout: Layout; trial: Trial; until: number }) {
  const { y, height } = layout.rate;
  const floor = y + height;
  const count = Math.floor((TRIAL_END - TRIAL_START) / BAR);
  const width = (BAR / (TRIAL_END - TRIAL_START)) * layout.width;
  return Array.from({ length: count }, (_, index) => {
    const moment = TRIAL_START + (index + 0.5) * BAR;
    const grown = clamp01((until - moment) / BAR + 0.5);
    const size = (rate(trial, moment) / HIGHEST_RATE) * height * grown;
    if (size <= 0) return null;
    return <rect key={index} className={styles.rateBar} x={along(layout, moment) - width / 2 + 0.75} y={floor - size} width={width - 1.5} height={size} rx={1.5} />;
  });
}

/** Raster, rate, and the pictures of light and juice for one set of trials. */
function Trials({ layout, block, time }: { layout: Layout; block: Block; time: number }) {
  const { pick } = useI18n();
  const { labels: texts } = dopaminePredictionError;
  const { raster, rate: chart, icons, iconSize } = layout;
  const rows = useMemo(() => block.trials.map((trial, row) => spikes(trial, row + 1 + BLOCKS.indexOf(block) * ROWS)), [block]);
  const row = currentRow(block, time);
  const trial = block.trials[row]!;
  const now = rowTime(block, row, time);
  const running = now > TRIAL_START && now < TRIAL_END;
  const floor = chart.y + chart.height;
  const baseline = floor - (BASELINE / HIGHEST_RATE) * chart.height;
  const bottom = raster.y + raster.row * ROWS;
  const omitted = trial.light && !trial.juice;
  /** Returns how strongly an event lights up when the trial reaches it. */
  const flash = (event: number, happens: boolean) => (happens ? pulse(now, event - 0.02, event + 0.75, 0.15) : 0);

  return (
    <>
      {trial.light && <MomentLine className={styles.guide} layout={layout} x={along(layout, LIGHT)} from={icons + 22 * iconSize} to={floor} />}
      {(trial.juice || omitted) && <MomentLine className={styles.guide} layout={layout} x={along(layout, JUICE)} from={icons + 22 * iconSize} to={floor} />}
      {trial.light && (
        <>
          <Bulb x={along(layout, LIGHT)} y={icons} size={iconSize} on={flash(LIGHT, true)} />
          <text className={styles.place} x={along(layout, LIGHT) + 22 * iconSize} y={icons + 5}>
            {pick(texts.light)}
          </text>
        </>
      )}
      {(trial.juice || omitted) && (
        <>
          <Drop x={along(layout, JUICE)} y={icons} size={iconSize} on={flash(JUICE, trial.juice)} missing={omitted} />
          <text className={styles.place} x={along(layout, JUICE) + 20 * iconSize} y={icons + 5}>
            {pick(omitted ? texts.noJuice : texts.juice)}
          </text>
        </>
      )}
      <text className={styles.chartTitle} x={layout.x} y={layout.rasterTitle}>
        {pick(texts.trials)}
      </text>
      {rows.map((times, index) => (
        <Row key={index} layout={layout} times={times} y={raster.y + index * raster.row} until={rowTime(block, index, time)} />
      ))}
      {block.oneByOne && running && (
        <rect className={styles.rowMark} x={layout.x} y={raster.y + row * raster.row - 3} width={layout.width} height={raster.row - 1} rx={3} />
      )}

      <text className={styles.chartTitle} x={layout.x} y={layout.rateTitle}>
        {pick(texts.rate)}
      </text>
      <RateBars layout={layout} trial={trial} until={now} />
      <line className={styles.axis} x1={layout.x} x2={layout.x + layout.width} y1={floor} y2={floor} />
      <line className={styles.thresholdLine} x1={layout.x} x2={layout.x + layout.width} y1={baseline} y2={baseline} />
      {/* The name of the dashed line stands below the chart, where neither bars nor moving lines run through it. */}
      <line className={styles.thresholdLine} x1={layout.x} x2={layout.x + 15} y1={floor + 13.5} y2={floor + 13.5} />
      <text className={styles.axisText} x={layout.x + 19} y={floor + 18}>
        {pick(texts.baseline)}
      </text>
      <text className={styles.axisText} x={layout.x + layout.width} y={floor + 18} textAnchor="end">
        {pick(texts.time)} →
      </text>
      {running && <MomentLine className={styles.playhead} layout={layout} x={along(layout, now)} from={raster.y - 6} to={block.oneByOne ? bottom : floor} />}
    </>
  );
}

/** The three outcomes compared at the end: their name, sign and trial. */
const OUTCOMES = [
  { name: 'better', sign: '+', trial: { learned: 0, light: false, juice: true } },
  { name: 'same', sign: '0', trial: { learned: 1, light: true, juice: true } },
  { name: 'worse', sign: '−', trial: { learned: 1, light: true, juice: false } },
] as const;

/** One outcome: the rate around the moment of the juice, drawn as a curve above or below the usual level. */
function Outcome({ box, index, time }: { box: Box; index: number; time: number }) {
  const { pick } = useI18n();
  const { name, sign, trial } = OUTCOMES[index]!;
  const from = JUICE - 0.55;
  const to = JUICE + 0.95;
  const top = box.y + 40;
  const floor = box.y + box.height;
  /** Returns the place of a moment and its rate. */
  const point = (moment: number): Point => ({
    x: box.x + ((moment - from) / (to - from)) * box.width,
    y: floor - (rate(trial, moment) / HIGHEST_RATE) * (floor - top),
  });
  const shown = ramp(time, COMPARISON[index]!.start, COMPARISON[index]!.end);
  const level = floor - (BASELINE / HIGHEST_RATE) * (floor - top);
  const curve = Array.from({ length: 81 }, (_, step) => point(from + (step / 80) * (to - from) * shown));
  const juice = point(JUICE).x;
  // Only once the trials have faded out, so that both never lie on top of each other.
  const visible = ramp(time, error.start + 0.3, error.start + 0.9);
  if (visible <= 0) return null;
  return (
    <g opacity={visible}>
      <text className={styles.verdict} x={box.x} y={box.y + 14}>
        {sign}
      </text>
      <text className={styles.place} x={box.x + 20} y={box.y + 14}>
        {pick(dopaminePredictionError.labels[name])}
      </text>
      <line className={styles.guide} x1={juice} x2={juice} y1={top + 14} y2={floor} />
      <Drop x={juice} y={top - 2} size={0.62} on={trial.juice ? 0.9 : 0} missing={!trial.juice} />
      <line className={styles.axis} x1={box.x} x2={box.x + box.width} y1={floor} y2={floor} />
      <line className={styles.thresholdLine} x1={box.x} x2={box.x + box.width} y1={level} y2={level} />
      {shown > 0 && (
        <>
          <path className={styles.traceArea} d={`${smoothPath(curve)}V${floor}H${box.x}Z`} />
          <path className={styles.trace} d={smoothPath(curve)} />
        </>
      )}
    </g>
  );
}

/** Draws the scene at one moment. */
function Scene({ time, compact }: SceneProps) {
  const { pick } = useI18n();
  const layout = compact ? COMPACT : WIDE;
  const { neuron } = layout;
  const { labels: texts } = dopaminePredictionError;
  const block = blockAt(time);
  const row = currentRow(block, time);
  const now = rowTime(block, row, time);
  const next = BLOCKS[BLOCKS.indexOf(block) + 1];
  const summary = ramp(time, error.start - 0.2, error.start + 0.3);
  // Each set of trials fades in, and out again before the next one.
  const shown = ramp(time, block.appears, block.appears + 0.4) * (next ? 1 - ramp(time, next.appears - 0.4, next.appears) : 1) * (1 - summary);

  // The neuron fires together with the row that is playing. During the summary it only ticks over.
  const resting = time >= error.start;
  const [firing, firingRow] = resting ? [BLOCKS[0]!, 1] : [block, row];
  const perSecond = (TRIAL_END - TRIAL_START) / firing.seconds;
  const moment = resting ? TRIAL_START + ((time - error.start) % firing.seconds) * perSecond : now;
  const fired = useMemo(() => spikes(firing.trials[firingRow]!, firingRow + 1 + BLOCKS.indexOf(firing) * ROWS), [firing, firingRow]);
  const recent = fired.map((spike) => (moment - spike) / perSecond).filter((age) => age > 0 && age < 0.8 && moment < TRIAL_END);
  const glow = Math.min(1, recent.reduce((sum, age) => sum + 0.45 * (1 - ramp(age, 0, 0.4)), 0));

  return (
    <>
      <Cell outlines={neuron.outlines} light={neuron.body} lightRadius={130 * neuron.scale} />
      <Glow at={neuron.body} radius={150 * neuron.scale} strength={glow} />
      <circle className={styles.nucleus} cx={neuron.body.x} cy={neuron.body.y} r={19 * neuron.scale} />
      {recent.map((age) => (
        <Signal key={age} path={neuron.axonLine} progress={clamp01(age / 0.5)} width={6 * neuron.scale} length={0.22} />
      ))}
      {neuron.terminalLines.flatMap((path) =>
        recent.map((age) => <Signal key={`${path}${age}`} path={path} progress={clamp01((age - 0.4) / 0.35)} width={5 * neuron.scale} length={0.4} />),
      )}
      <Label {...layout.neuronLabel} text={pick(texts.neuron)} />

      {shown > 0 && (
        <g opacity={shown}>
          <Trials layout={layout} block={block} time={time} />
        </g>
      )}
      {summary > 0 && layout.outcomes.map((box, index) => <Outcome key={index} box={box} index={index} time={time} />)}
    </>
  );
}

export const dopamineDrawing: SceneDrawing = {
  Scene,
  wideSize: { width: 960, height: 480 },
  compactSize: { width: 380, height: 304 },
  Stage3D: lazy(() => import('./DopamineStage.tsx')),
};
