/**
 * The chart of the dopamine scene on frosted glass: the spikes of eight trials, the firing rate below, and at the end
 * the three outcomes one above the other. The drawing itself never changes; windows that open with the scene time
 * uncover it, so nothing is built anew from picture to picture.
 */
import { memo, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { dopaminePredictionError } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import type { Clock } from '../clock/clock.ts';
import styles from './DopaminePanel.module.css';
import { BASELINE, BLOCKS, HIGHEST_RATE, JUICE, LIGHT, rate, ROWS, TRIAL_END, TRIAL_START, type Trial } from './dopamineModel.ts';
import { chartAt, FRESH, OUTCOME_SPAN, OUTCOMES, PANEL, rowSpikes, shareOf, signsAt, traceStrength } from './dopamineStage.ts';

/** Places of everything in the chart, in pixels. */
interface Plan {
  width: number;
  height: number;
  /** Size of the letters and of the two pictures. */
  letters: number;
  icon: number;
  iconY: number;
  wordY: number;
  rasterTitle: number;
  raster: { y: number; row: number };
  rateTitle: number;
  rate: { y: number; height: number };
  outcomes: { y: number; top: number; floor: number }[];
}

/** Fits the chart into a box. Words keep their size; the two diagrams share what is left. */
function createPlan(width: number, height: number, compact: boolean): Plan {
  const letters = compact ? 12 : 13;
  const icon = compact ? 0.62 : 0.86;
  const gap = compact ? 5 : 10;
  const rasterTitle = letters - 1;
  const iconY = rasterTitle + gap + 19 * icon;
  const wordY = iconY + 17 * icon + letters + 2;
  const free = height - wordY - 8 - (gap + letters + 6) - (letters + 7);
  const row = Math.max(4, (free * 0.54) / ROWS);
  const rasterY = wordY + 8;
  const rateTitle = rasterY + row * ROWS + gap + letters;
  const rateY = rateTitle + 6;
  const box = (height + gap) / OUTCOMES.length;
  return {
    width, height, letters, icon, iconY, wordY, rasterTitle,
    raster: { y: rasterY, row },
    rateTitle,
    rate: { y: rateY, height: Math.max(10, height - letters - 7 - rateY) },
    outcomes: OUTCOMES.map((_, index) => {
      const y = index * box;
      return { y, top: y + letters + 6, floor: y + box - gap - 21 * icon };
    }),
  };
}

/** Returns the rate during a stretch of a trial as a line in a box, from the left edge to the right one. */
function rateLine(trial: Trial, [from, to]: readonly [number, number], width: number, top: number, floor: number): string {
  const points = 140;
  return Array.from({ length: points + 1 }, (_, index) => {
    const share = index / points;
    const value = rate(trial, from + (to - from) * share) / HIGHEST_RATE;
    return `${index === 0 ? 'M' : 'L'}${(share * width).toFixed(1)} ${(floor - value * (floor - top)).toFixed(1)}`;
  }).join('');
}

/** A light bulb that `data-lit` marks for lighting up. */
function Bulb({ x, y, size }: { x: number; y: number; size: number }) {
  const outline = 'M-6 9C-6 4-12 1-12-6A12 12 0 0 1 12-6C12 1 6 4 6 9Z';
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path className={styles.icon} d={`${outline}M-5 13H5M-3.5 17H3.5`} />
      <path className={styles.lamp} data-lit="shining" d={outline} />
    </g>
  );
}

/** A drop of juice. A missing one is only a dashed outline; `lit` fills it for good. */
function Drop({ x, y, size, missing = false, lit = false }: { x: number; y: number; size: number; missing?: boolean; lit?: boolean }) {
  const outline = 'M0-17C5-8 11-2 11 5A11 11 0 0 1-11 5C-11-2-5-8 0-17Z';
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path className={missing ? styles.missing : styles.icon} d={outline} />
      {!missing && <path className={styles.juice} data-lit={lit ? undefined : 'fill'} d={outline} />}
    </g>
  );
}

/** How the neuron answers the juice, or its absence, in the sets of trials that show one clear answer. */
const ANSWERS = new Map([[1, { sign: '↑', word: 'more' }], [3, { sign: '=', word: 'unchanged' }], [4, { sign: '↓', word: 'less' }]] as const);
/** Narrower charts have room for fewer words. */
const ROOMY = 280;

/** Tells whether the answer stands in the corner of the rate chart, where lines must make room for it. Otherwise it
    stands left of the moment of the juice, a place that the running line has already passed. */
const inCorner = (index: number, width: number) => ANSWERS.has(index as 1) && width < ROOMY && BLOCKS[index]!.trials[0]!.light;

/** The marks, the rate and the two signs of one set of trials. */
const Trials = memo(function Trials({ plan, index }: { plan: Plan; index: number }) {
  const { pick } = useI18n();
  const { labels } = dopaminePredictionError;
  const { width, raster, rate: chart, icon, iconY, wordY, letters } = plan;
  const { trials, oneByOne } = BLOCKS[index]!;
  const { light, juice } = trials[0]!;
  const floor = chart.height;
  const events = [
    ...(light ? [{ at: LIGHT, word: labels.light }] : []),
    ...(light || juice ? [{ at: JUICE, word: juice ? labels.juice : labels.noJuice }] : []),
  ];
  const answer = ANSWERS.get(index as 1);
  const corner = inCorner(index, width);
  const answerX = corner ? width - 4 : shareOf(JUICE) * width - 6;
  const lines = useMemo(
    () => trials.map((_, row) => rowSpikes(index, row).map((spike) => `M${(shareOf(spike) * width).toFixed(1)} ${((row + 0.14) * raster.row).toFixed(1)}v${(raster.row * 0.72).toFixed(1)}`).join('')),
    [trials, index, width, raster],
  );
  const curves = useMemo(
    () => trials.slice(0, oneByOne ? ROWS : 1).map((trial) => rateLine(trial, [TRIAL_START, TRIAL_END], width, 4, floor)),
    [trials, oneByOne, width, floor],
  );
  return (
    <g data-block={index} style={{ opacity: 0 }}>
      {events.length === 0 && <text className={styles.word} x={0} y={iconY + letters / 2}>{pick(labels.nothing)}</text>}
      {events.map(({ at, word }) => {
        const x = shareOf(at) * width;
        return (
          <g key={at}>
            {at === LIGHT ? <Bulb x={x} y={iconY} size={icon} /> : <Drop x={x} y={iconY} size={icon} missing={!juice} />}
            <text className={styles.word} x={x} y={wordY} textAnchor="middle">{pick(word)}</text>
            <path className={styles.guide} d={`M${x} ${raster.y}v${raster.row * ROWS}M${x} ${floor + chart.y}V${chart.y + (at === JUICE && corner ? letters + 8 : 0)}`} />
          </g>
        );
      })}
      {lines.map((line, row) => (
        <svg key={row} data-row={row} x={0} y={raster.y} width={0} height={raster.row * ROWS} overflow="hidden">
          <path className={styles.mark} d={line} />
        </svg>
      ))}
      <svg data-fresh="" y={raster.y} width={0} height={raster.row * ROWS} overflow="hidden">
        {lines.map((line, row) => <path key={row} className={`${styles.mark} ${styles.new}`} d={line} />)}
      </svg>
      {curves.map((curve, row) => (
        <svg key={row} data-trace={row} x={0} y={chart.y} width={0} height={chart.height} overflow="hidden">
          <path className={styles.area} d={`${curve}V${floor}H0Z`} />
          <path className={styles.trace} d={curve} />
        </svg>
      ))}
      {answer && (
        <text data-part="answer" className={styles.answer} x={answerX} y={chart.y + letters + 3} textAnchor="end">
          {answer.sign} {pick(labels[answer.word])}
        </text>
      )}
    </g>
  );
});

/** The three outcomes, one above the other on the same scales, so that they are easy to compare. */
const Outcomes = memo(function Outcomes({ plan }: { plan: Plan }) {
  const { pick } = useI18n();
  const { width, outcomes, letters, icon } = plan;
  const x = ((JUICE - OUTCOME_SPAN.from) / (OUTCOME_SPAN.to - OUTCOME_SPAN.from)) * width;
  return (
    <g data-part="outcomes" style={{ opacity: 0 }}>
      {OUTCOMES.map(({ name, event, sign, trial }, index) => {
        const { y, top, floor } = outcomes[index]!;
        const curve = rateLine(trial, [OUTCOME_SPAN.from, OUTCOME_SPAN.to], width, 4, floor - top);
        const level = floor - (BASELINE / HIGHEST_RATE) * (floor - top - 4);
        return (
          <g key={name}>
            <text className={styles.sign} x={0} y={y + letters}>{sign}</text>
            <text className={styles.name} x={letters + 4} y={y + letters}>{pick(dopaminePredictionError.labels[event])}</text>
            {width >= ROOMY && <text className={styles.word} x={width} y={y + letters} textAnchor="end">{pick(dopaminePredictionError.labels[name])}</text>}
            <rect className={styles.plate} x={0} y={top} width={width} height={floor - top} rx={4} />
            <path className={styles.guide} d={`M${x} ${top}V${floor}`} />
            <path className={styles.level} d={`M0 ${level}H${width}`} />
            <svg data-curve={index} x={0} y={top} width={0} height={floor - top} overflow="hidden">
              <path className={styles.area} d={`${curve}V${floor - top}H0Z`} />
              <path className={styles.trace} d={curve} />
            </svg>
            <Drop x={x} y={floor + 11.5 * icon + 1} size={icon * 0.62} missing={!trial.juice} lit />
          </g>
        );
      })}
    </g>
  );
});

/** Returns a function that shows a moment in a finished drawing. It looks up the moving parts once. */
function createShow(root: SVGSVGElement, plan: Plan): (time: number) => void {
  const { width, raster, rate: chart, letters } = plan;
  /** Finds all parts that match, in the order of the page. */
  const all = (selector: string, within: Element = root) => [...within.querySelectorAll<SVGElement>(selector)];
  const blocks = all('[data-block]').map((block) => ({ block, rows: all('[data-row]', block), traces: all('[data-trace]', block), lit: all('[data-lit]', block), fresh: all('[data-fresh]', block)[0]!, answer: all('[data-part=answer]', block)[0] }));
  const [axes, outcomes, head, tick] = ['axes', 'outcomes', 'head', 'tick'].map((part) => root.querySelector<SVGElement>(`[data-part=${part}]`)!);
  const curves = all('[data-curve]');
  const open = (window: SVGElement, share: number) => window.setAttribute('width', (share * width).toFixed(1));
  return (time) => {
    const state = chartAt(time);
    const signs = signsAt(time);
    const { oneByOne } = BLOCKS[state.block]!;
    blocks.forEach(({ block, rows, traces, lit, fresh, answer }, index) => {
      block.style.opacity = index === state.block ? state.shown.toFixed(3) : '0';
      if (index !== state.block) return;
      /** Returns how much of a row is uncovered. Those before the running one are complete. */
      const uncovered = (row: number) => (!oneByOne || row === state.row ? state.share : row < state.row ? 1 : 0);
      rows.forEach((row, item) => open(row, uncovered(item)));
      traces.forEach((trace, item) => {
        open(trace, uncovered(item));
        trace.style.opacity = traceStrength(index, item, time).toFixed(3);
      });
      lit.forEach((light) => (light.style.opacity = signs[light.dataset.lit as 'shining' | 'fill'].toFixed(3)));
      // The newest marks once more, brighter: these are the signals now on the axon.
      const from = Math.max(0, state.share - FRESH) * width;
      const span = state.share * width - from;
      const [top, rowsHigh] = oneByOne ? [state.row * raster.row, raster.row] : [0, raster.row * ROWS];
      fresh.setAttribute('x', from.toFixed(1));
      fresh.setAttribute('y', (raster.y + top).toFixed(1));
      fresh.setAttribute('width', span.toFixed(1));
      fresh.setAttribute('height', rowsHigh.toFixed(1));
      fresh.setAttribute('viewBox', `${from.toFixed(1)} ${top.toFixed(1)} ${Math.max(span, 0.1).toFixed(1)} ${rowsHigh.toFixed(1)}`);
      fresh.style.opacity = state.playhead.toFixed(3);
      if (answer) answer.style.opacity = state.answer.toFixed(3);
    });
    const [rasterTop, rasterHeight] = oneByOne ? [raster.y + state.row * raster.row, raster.row] : [raster.y, raster.row * ROWS];
    const x = (state.share * width).toFixed(1);
    head!.style.opacity = (state.playhead * state.shown).toFixed(3);
    head!.setAttribute('d', `M${x} ${rasterTop.toFixed(1)}v${rasterHeight.toFixed(1)}M${x} ${(chart.y + chart.height).toFixed(1)}V${(chart.y + (inCorner(state.block, width) ? letters + 8 : 0)).toFixed(1)}`);
    // A band marks the row that the neuron on stage plays.
    tick!.style.opacity = (0.2 * state.playhead * state.shown).toFixed(3);
    tick!.setAttribute('y', rasterTop.toFixed(1));
    axes!.style.opacity = state.axes.toFixed(3);
    outcomes!.style.opacity = state.summary.toFixed(3);
    curves.forEach((curve, index) => open(curve, state.curves[index]!));
  };
}

/** Renders the chart over the right side of the stage. */
export function DopaminePanel({ clock, compact }: { clock: Clock; compact: boolean }) {
  const { pick } = useI18n();
  const { labels } = dopaminePredictionError;
  const frame = useRef<HTMLDivElement>(null);
  const drawing = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const { width: share, edge } = PANEL[compact ? 'compact' : 'wide'];

  useLayoutEffect(() => {
    const element = frame.current!;
    /** Measures the box, so that the words can have the size of ordinary page text. */
    const measure = () => setSize({ width: element.clientWidth, height: element.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const plan = useMemo(() => createPlan(size.width, size.height, compact), [size, compact]);

  useLayoutEffect(() => {
    if (!drawing.current) return;
    const show = createShow(drawing.current, plan);
    show(clock.getTime());
    return clock.subscribe(() => show(clock.getTime()));
  }, [clock, plan, pick]);

  const { width, height, raster, rate: chart, letters } = plan;
  const floor = chart.y + chart.height;
  const level = floor - (BASELINE / HIGHEST_RATE) * (chart.height - 4);
  return (
    <div className={`${styles.panel} ${compact ? styles.compact : ''}`} data-panel="dopamine" aria-hidden="true" style={{ width: `${share * 100}%`, right: `${edge * 100}%` }}>
      <div ref={frame} className={styles.frame}>
        {width > 0 && (
          <svg ref={drawing} className={styles.chart} width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ fontSize: letters }}>
            <g data-part="axes">
              <text className={styles.title} x={0} y={plan.rasterTitle}>{pick(labels.trials)}</text>
              <rect className={styles.plate} x={0} y={raster.y} width={width} height={raster.row * ROWS} rx={4} />
              <text className={styles.title} x={0} y={plan.rateTitle}>{pick(labels.rate)}</text>
              <rect className={styles.plate} x={0} y={chart.y} width={width} height={chart.height} rx={4} />
              <path className={styles.level} d={`M0 ${level}H${width}M0 ${floor + letters * 0.62 + 3}h14`} />
              <text className={styles.word} x={18} y={floor + letters + 3}>{pick(labels.baseline)}</text>
              <text className={styles.word} x={width} y={floor + letters + 3} textAnchor="end">{pick(labels.time)} →</text>
            </g>
            <rect data-part="tick" className={styles.tick} x={0} y={0} width={width} height={raster.row} style={{ opacity: 0 }} />
            {BLOCKS.map((_, index) => <Trials key={index} plan={plan} index={index} />)}
            <Outcomes plan={plan} />
            <path data-part="head" className={styles.head} style={{ opacity: 0 }} />
          </svg>
        )}
      </div>
    </div>
  );
}
