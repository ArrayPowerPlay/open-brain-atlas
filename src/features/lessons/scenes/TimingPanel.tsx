/**
 * The graph of the scene about Hebb and STDP on frosted glass beside the 3D picture: when A and B fire, and below on the
 * same axis how the synapse changes. The spike of B always stands above the point on the curve that belongs to it. The
 * picture and the panel read the same clock, so both always agree.
 */
import { memo, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { hebbianStdp, phaseRange } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import type { Clock } from '../clock/clock.ts';
import { pulse, ramp } from '../drawing/motion.ts';
import { wrapText } from '../drawing/TextLines.tsx';
import { firingAt } from './hebbianStage.ts';
import { change, interval, LONGEST, SWEEP } from './stdpModel.ts';
import styles from './TimingPanel.module.css';

const hebb = phaseRange(hebbianStdp, 'hebb');
const variety = phaseRange(hebbianStdp, 'variety');

/** Places of everything in the graph, in pixels. */
interface Plan {
  width: number;
  /** Room at both ends of the axis, so that the first spike stays clear of the letter of its row. */
  margin: number;
  title: string[];
  reading: number;
  /** Base lines of the two rows of spikes, and how high a spike is. */
  rows: { sender: number; receiver: number; height: number };
  curveTitle: number;
  /** Top and bottom of the curve's field, the line "no change", and how far a change of 1 reaches from it. */
  top: number;
  bottom: number;
  zero: number;
  unit: number;
  numbers: number;
  directions: number;
}

/**
 * Fits the graph into a box. Words keep their size; the curve takes what is left. There is as much room below the line
 * "no change" as above, because the opposite rule needs it.
 */
function createPlan(width: number, height: number, compact: boolean, title: string): Plan {
  const lines = wrapText(title, width);
  const line = compact ? 14 : 16;
  const reading = 11 + (lines.length - 1) * line + (compact ? 19 : 29);
  const spike = compact ? 15 : 24;
  const sender = reading + spike + (compact ? 9 : 16);
  const receiver = sender + spike + (compact ? 6 : 10);
  const curveTitle = receiver + (compact ? 18 : 28);
  const top = curveTitle + (compact ? 6 : 9);
  const directions = height - 4;
  const numbers = directions - (compact ? 15 : 19);
  const bottom = numbers - (compact ? 14 : 20);
  const unit = Math.max(1, (bottom - top) / 1.76);
  return { width, margin: compact ? 16 : 22, title: lines, reading, rows: { sender, receiver, height: spike }, curveTitle, top, bottom, zero: top + unit * 0.88, unit, numbers, directions };
}

/** Returns the horizontal place of an interval. */
const along = ({ width, margin }: Pick<Plan, 'width' | 'margin'>, gap: number) => width / 2 + (gap / LONGEST) * (width / 2 - margin);

/** Returns a curve over a stretch of intervals as a path. */
const line = (plan: Plan, from: number, to: number, value: (gap: number) => number) =>
  Array.from({ length: 121 }, (_, step) => {
    const gap = from + ((to - from) * step) / 120;
    return `${step === 0 ? 'M' : 'L'}${along(plan, gap).toFixed(1)} ${(plan.zero - value(gap) * plan.unit).toFixed(1)}`;
  }).join('');

/** Returns the shape of one impulse whose peak is at 0. */
const spikeShape = (height: number) => {
  const wide = height * 0.16;
  return `M${-wide * 2.2} 0H${-wide}L0 ${-height}L${wide * 0.8} ${height * 0.12}L${wide * 1.7} 0H${wide * 2.4}`;
};

/** Writes an interval with a real minus sign. */
const signed = (gap: number) => `${gap === 0 ? '' : gap < 0 ? '−' : '+'}${Math.abs(gap)}`;

type Texts = Record<'spikes' | 'change' | 'senderFirst' | 'receiverFirst' | 'stronger' | 'weaker' | 'opposite', string>;

/** Draws everything that never moves, and the moving parts at rest. They are found by their `data-moves`. */
const Drawing = memo(function Drawing({ plan, compact, texts, id }: { plan: Plan; compact: boolean; texts: Texts; id: string }) {
  const { width, title, reading, rows, curveTitle, top, bottom, zero, numbers, directions } = plan;
  /** Closes a piece of the curve along the line "no change". */
  const area = (from: number, to: number) => `${line(plan, from, to, change)}V${zero}H${along(plan, from)}Z`;
  const marks = compact ? [-LONGEST, 0, LONGEST] : [-50, -20, 0, 20, 50];
  const middle = along(plan, 0);
  const oppositeLines = wrapText(texts.opposite, middle - 6);
  const oppositeStep = compact ? 13 : 15;
  // Right above the curve it names, but never on the words above the graph.
  const oppositeTop = Math.max(zero - plan.unit * 0.56 - (oppositeLines.length - 1) * oppositeStep, curveTitle + oppositeStep);
  return (
    <>
      <text className={styles.text}>
        {title.map((words, index) => (
          <tspan key={words} x={0} y={11 + index * (compact ? 14 : 16)}>
            {words}
          </tspan>
        ))}
      </text>
      <g data-moves="content">
        <text className={styles.reading} x={0} y={reading} data-moves="reading" />
        {(['sender', 'receiver'] as const).map((side) => (
          <g key={side} data-row={side}>
            <line className={styles.grid} x1={compact ? 13 : 18} x2={width} y1={rows[side]} y2={rows[side]} />
            <text className={styles.letter} x={0} y={rows[side] + 1}>
              {side === 'sender' ? 'A' : 'B'}
            </text>
            <g data-moves={side} transform={`translate(${middle} ${rows[side]})`}>
              <path className={styles.spike} d={spikeShape(rows.height)} />
              <path className={styles.lit} d={spikeShape(rows.height)} />
            </g>
          </g>
        ))}
        <text className={styles.text} x={0} y={curveTitle}>
          {texts.change}
        </text>
        <path className={styles.gain} d={area(0, LONGEST)} />
        <path className={styles.loss} d={area(-LONGEST, 0)} />
        <line className={styles.grid} x1={middle} x2={middle} y1={top} y2={bottom} />
        <line className={styles.axis} x1={0} x2={width} y1={zero} y2={zero} />
        <path className={styles.curve} d={line(plan, -LONGEST, LONGEST, change)} />
        <clipPath id={`${id}-past`}>
          <rect x={0} y={0} height={directions} width={0} data-moves="clip" />
        </clipPath>
        <g clipPath={`url(#${id}-past)`} data-moves="trace">
          <path className={styles.traceLoss} d={line(plan, -LONGEST, 0, change)} />
          <path className={styles.traceGain} d={line(plan, 0, LONGEST, change)} />
        </g>
        <text className={styles.text} x={width} y={top + (compact ? 10 : 12)} textAnchor="end">
          {texts.stronger}
        </text>
        <text className={styles.text} x={0} y={bottom} data-part="weaker">
          {texts.weaker}
        </text>
        <g data-moves="opposite" style={{ opacity: 0 }}>
          <path className={styles.opposite} d={line(plan, -LONGEST, LONGEST, (gap) => -change(gap))} />
          <text className={styles.text}>
            {oppositeLines.map((words, index) => (
              <tspan key={words} x={0} y={oppositeTop + index * oppositeStep}>
                {words}
              </tspan>
            ))}
          </text>
        </g>
        {marks.map((gap, index) => {
          const last = index === marks.length - 1;
          const [x, anchor] = !compact || gap === 0 ? [along(plan, gap), 'middle' as const] : last ? [width, 'end' as const] : [0, 'start' as const];
          return (
            <g key={gap}>
              <line className={styles.axis} x1={along(plan, gap)} x2={along(plan, gap)} y1={zero - 3} y2={zero + 3} />
              <text className={styles.text} x={x} y={numbers} textAnchor={anchor}>
                {signed(gap)}
                {last && ' ms'}
              </text>
            </g>
          );
        })}
        <text className={styles.text} x={0} y={directions}>
          ← {texts.receiverFirst}
        </text>
        <text className={styles.text} x={width} y={directions} textAnchor="end">
          {texts.senderFirst} →
        </text>
        <line className={styles.guide} data-moves="guide" />
        <line className={styles.guide} data-moves="drop" />
        <circle className={styles.halo} r={compact ? 8 : 11} data-moves="halo" />
        <circle className={styles.dot} r={compact ? 4 : 5} data-moves="dot" />
      </g>
    </>
  );
});

/** Renders the panel. Whatever changes with time is written straight to the page. */
export function TimingPanel({ clock, compact }: { clock: Clock; compact: boolean }) {
  const { pick } = useI18n();
  const id = useId();
  const chart = useRef<SVGSVGElement>(null);
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const element = chart.current!;
    /** Reads the size, so that letters keep theirs whatever the panel measures. */
    const measure = () => setSize({ width: element.clientWidth, height: element.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const texts = useMemo(() => {
    const { spikes, change: changes, senderFirst, receiverFirst, stronger, weaker, opposite } = hebbianStdp.labels;
    return { spikes: pick(spikes), change: pick(changes), senderFirst: pick(senderFirst), receiverFirst: pick(receiverFirst), stronger: pick(stronger), weaker: pick(weaker), opposite: pick(opposite) };
  }, [pick]);
  const plan = useMemo(() => (width > 0 ? createPlan(width, height, compact, texts.spikes) : undefined), [width, height, compact, texts]);

  useLayoutEffect(() => {
    if (!plan) return undefined;
    /** Finds a part that moves. It stays the same element while the plan does. */
    const find = (part: string) => chart.current!.querySelector<SVGElement>(`[data-moves="${part}"]`)!;
    const [content, reading, clip, trace, opposite] = [find('content'), find('reading'), find('clip'), find('trace'), find('opposite')];
    const [guide, drop, halo, dot] = [find('guide'), find('drop'), find('halo'), find('dot')];
    const spikes = (['sender', 'receiver'] as const).map((side) => ({ side, group: find(side), lit: find(side).lastElementChild as SVGElement }));
    /** Shows the clock's moment. */
    const show = () => {
      const time = clock.getTime();
      const gap = interval(time);
      const x = along(plan, gap).toFixed(2);
      const y = plan.zero - change(gap) * plan.unit;
      content.style.opacity = String(0.4 + 0.6 * ramp(time, hebb.end - 0.2, hebb.end + 0.6));
      for (const { side, group, lit } of spikes) {
        if (side === 'receiver') group.setAttribute('transform', `translate(${x} ${plan.rows[side]})`);
        lit.style.opacity = firingAt(side, time).toFixed(3);
      }
      const rounded = Math.round(gap);
      const text = rounded === 0 ? '0\u00a0ms' : `${rounded > 0 ? texts.senderFirst : texts.receiverFirst} ${Math.abs(rounded)}\u00a0ms`;
      if (reading.textContent !== text) reading.textContent = text;
      clip.setAttribute('width', x);
      trace.style.opacity = pulse(time, SWEEP.start, variety.start + 1, 0.4).toFixed(3);
      opposite.style.opacity = ramp(time, variety.start + 1.5, variety.start + 2.5).toFixed(3);
      // From B's spike to the point on the curve, leaving out the words in between.
      for (const [part, from, to] of [
        [guide, plan.rows.receiver + 6, plan.curveTitle - (compact ? 10 : 13)],
        [drop, plan.top + (compact ? 13 : 16), y - 8],
      ] as const) {
        part.setAttribute('x1', x);
        part.setAttribute('x2', x);
        part.setAttribute('y1', from.toFixed(2));
        part.setAttribute('y2', Math.max(from, to).toFixed(2));
      }
      for (const circle of [halo, dot]) {
        circle.setAttribute('cx', x);
        circle.setAttribute('cy', y.toFixed(2));
      }
    };
    show();
    return clock.subscribe(show);
  }, [clock, plan, compact, texts]);

  return (
    <div className={`${styles.panel} ${compact ? styles.compact : ''}`} data-panel="timing" aria-hidden="true">
      <svg ref={chart} className={styles.chart}>
        {plan && <Drawing plan={plan} compact={compact} texts={texts} id={id} />}
      </svg>
    </div>
  );
}
