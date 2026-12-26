/**
 * The voltage at the start of the axon over time, on a sheet of frosted glass beside the 3D picture, with a plus or
 * minus for every signal that comes in. The picture tells the panel which moment it shows, so both always agree.
 */
import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Clock } from '../clock/clock.ts';
import { smoothPath } from '../drawing/geometry.ts';
import { wrapText } from '../drawing/TextLines.tsx';
import styles from './SummationPanel.module.css';

/** Voltages with a line and a number. */
const MARKS = [30, 0, -55, -70] as const;
const REST = -70;
/** Points on the curve. */
const POINTS = 420;

/** Signals of one kind that come in at nearly the same time. */
export interface SignalGroup {
  time: number;
  sign: '+' | '−';
  count: number;
}

interface SummationPanelProps {
  clock: Clock;
  voltage: (time: number) => number;
  /** Returns how high a voltage stands (0–1), and the voltage at which the scale changes. Must be stable. */
  scale: { height: (value: number) => number; breaksAt: number };
  duration: number;
  signals: readonly SignalGroup[];
  /** Draw for a narrow screen: the texts stand above and below each other. */
  compact: boolean;
  labels: { title: string; threshold: string; time: string };
}

/** Writes a voltage with a real minus sign. */
const millivolts = (value: number) => `${value < 0 ? '−' : value > 0 ? '+' : ''}${Math.abs(value)}`;

/** Renders the panel. Whatever changes with time is written straight to the page. */
export function SummationPanel({ clock, voltage, scale, duration, signals, compact, labels }: SummationPanelProps) {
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

  const title = compact ? wrapText(labels.title, width) : [labels.title];
  const reading = compact ? title.length * 15 + 21 : 43;
  const plot = useMemo(() => {
    const left = compact ? 28 : 36;
    const top = reading + (compact ? 14 : 18);
    const bottom = height - (compact ? 36 : 22);
    /** Returns the vertical position of a voltage. */
    const level = (value: number) => bottom - scale.height(value) * (bottom - top);
    /** Returns the horizontal position of a moment. */
    const across = (time: number) => left + (time / duration) * (width - left - 6);
    const curve = smoothPath(
      Array.from({ length: POINTS + 1 }, (_, step) => {
        const time = (step / POINTS) * duration;
        return { x: across(time), y: level(voltage(time)) };
      }),
    );
    return { left, top, bottom, level, across, curve };
  }, [width, height, reading, compact, voltage, scale, duration]);

  useLayoutEffect(() => {
    /** Finds the parts that move. They stay the same elements while the plot does. */
    const find = (part: string) => chart.current?.querySelector(`[data-moves="${part}"]`);
    const [clip, now, halo, dot, number] = ['clip', 'now', 'halo', 'dot', 'reading'].map(find);
    const signs = [...(chart.current?.querySelectorAll<SVGElement>('[data-arrives]') ?? [])];
    /** Shows the clock's moment. */
    const show = () => {
      const time = clock.getTime();
      const value = voltage(time);
      const [x, y] = [plot.across(time).toFixed(2), plot.level(value).toFixed(2)];
      clip?.setAttribute('width', Math.max(0, Number(x) - plot.left).toFixed(2));
      now?.setAttribute('x1', x);
      now?.setAttribute('x2', x);
      for (const circle of [halo, dot]) {
        circle?.setAttribute('cx', x);
        circle?.setAttribute('cy', y);
      }
      for (const sign of signs) sign.style.opacity = String(0.35 + 0.65 * Math.min(1, Math.max(0, (time - Number(sign.dataset.arrives)) * 2)));
      const text = `${millivolts(Math.round(value))}\u00a0mV`;
      if (number && number.textContent !== text) number.textContent = text;
    };
    show();
    return clock.subscribe(show);
  }, [clock, plot, voltage]);

  const { left, top, bottom, level, across, curve } = plot;
  const paint = `url(#${id}-paint)`;
  return (
    <div className={`${styles.panel} ${compact ? styles.compact : ''}`} data-panel="voltage" aria-hidden="true">
      <svg ref={chart} className={styles.chart}>
        <text className={styles.text}>
          {title.map((line, index) => (
            <tspan key={line} x={0} y={12 + index * 15}>
              {line}
            </tspan>
          ))}
        </text>
        <text className={styles.reading} x={0} y={reading} data-moves="reading" />
        {width > left && bottom > top && (
          <>
            {/* The line changes its colour at rest. */}
            <linearGradient id={`${id}-paint`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={level(REST - 0.8)} y2={level(REST - 3)}>
              <stop offset={0} className={styles.above} />
              <stop offset={1} className={styles.below} />
            </linearGradient>
            {MARKS.map((value) => (
              <g key={value}>
                <line className={value === -55 ? styles.threshold : styles.grid} x1={left} x2={width} y1={level(value)} y2={level(value)} />
                <text className={styles.text} x={left - 6} y={level(value) + 4.5} textAnchor="end">
                  {millivolts(value)}
                </text>
              </g>
            ))}
            {/* The usual mark for a scale that changes. As a glyph it looks the same in every repaint, which slanted lines do not. */}
            <text className={styles.text} x={left - 6} y={level(scale.breaksAt) - 4} textAnchor="end">
              {'//'}
            </text>
            <clipPath id={`${id}-past`}>
              <rect x={left} y={0} height={height} width={0} data-moves="clip" />
            </clipPath>
            <path className={styles.preview} d={curve} />
            <line className={styles.now} y1={top} y2={bottom} data-moves="now" />
            <g clipPath={`url(#${id}-past)`}>
              <path className={styles.glow} stroke={paint} d={curve} />
              <path className={styles.trace} stroke={paint} d={curve} />
            </g>
            <circle className={styles.halo} fill={paint} r={compact ? 9 : 11} data-moves="halo" />
            <circle className={styles.dot} stroke={paint} r={compact ? 4 : 5} data-moves="dot" />
            {signals.map(({ time, sign, count }) => (
              // Pluses stand in one row and minuses in a row below, so that signals of one moment line up.
              <text key={sign + time} className={styles.sign} x={across(time)} y={bottom - 1 - (sign === '+' ? (compact ? 9 : 14) : 0)} textAnchor="middle" data-arrives={time} data-sign={sign}>
                {sign.repeat(count)}
              </text>
            ))}
            {compact ? (
              // No room beside the curve: the name of the dashed line moves below the graph, like a legend.
              <>
                <line className={styles.threshold} x1={0} x2={14} y1={height - 8.5} y2={height - 8.5} />
                <text className={styles.text} x={19} y={height - 4}>
                  {labels.threshold}
                </text>
              </>
            ) : (
              <text className={styles.text} x={left + 4} y={level(-55) - 7}>
                {labels.threshold}
              </text>
            )}
            <text className={styles.text} x={width} y={bottom + (compact ? 14 : 18)} textAnchor="end">
              {labels.time} →
            </text>
          </>
        )}
      </svg>
    </div>
  );
}
