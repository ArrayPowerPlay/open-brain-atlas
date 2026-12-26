/**
 * The voltage across the membrane over time, on a sheet of frosted glass beside the 3D picture. The picture tells the
 * panel which moment it shows, so both always agree.
 */
import { useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type Ref } from 'react';
import { smoothPath } from '../drawing/geometry.ts';
import styles from './VoltagePanel.module.css';

/** Voltages at the bottom and top of the graph, in millivolts. */
const [LOWEST, HIGHEST] = [-88, 38];
/** Voltages with a line and a number. */
const MARKS = [30, 0, -55, -70] as const;
/** Points on the curve. */
const POINTS = 260;

export interface VoltagePanelHandle {
  /** Shows a moment of the scene. */
  show: (time: number) => void;
}

interface VoltagePanelProps {
  voltage: (time: number) => number;
  duration: number;
  /** Draw for a narrow screen: the texts stand above and below each other. */
  compact: boolean;
  labels: { title: string; threshold: string; time: string };
  /** Called when the panel has a new size and needs to be shown the moment again. */
  onResize: () => void;
  ref: Ref<VoltagePanelHandle>;
}

/** Writes a voltage with a real minus sign. */
const millivolts = (value: number) => `${value < 0 ? '−' : value > 0 ? '+' : ''}${Math.abs(value)}`;

/** Renders the panel. Whatever changes with time is written straight to the page. */
export function VoltagePanel({ voltage, duration, compact, labels, onResize, ref }: VoltagePanelProps) {
  const clip = useId();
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

  const plot = useMemo(() => {
    const left = compact ? 28 : 36;
    const top = compact ? 58 : 60;
    const bottom = height - (compact ? 38 : 24);
    /** Returns the vertical position of a voltage. */
    const level = (value: number) => top + ((HIGHEST - value) / (HIGHEST - LOWEST)) * (bottom - top);
    /** Returns the horizontal position of a moment. */
    const across = (time: number) => left + (time / duration) * (width - left - 6);
    const curve = smoothPath(
      Array.from({ length: POINTS + 1 }, (_, step) => {
        const time = (step / POINTS) * duration;
        return { x: across(time), y: level(voltage(time)) };
      }),
    );
    return { left, top, bottom, level, across, curve };
  }, [width, height, compact, voltage, duration]);

  useImperativeHandle(
    ref,
    () => ({
      show: (time) => {
        const { across, level, left } = plot;
        const value = voltage(time);
        const [x, y] = [across(time).toFixed(2), level(value).toFixed(2)];
        /** Sets attributes of one moving part. */
        const set = (part: string, attributes: Record<string, string>) => {
          const element = chart.current?.querySelector(`[data-moves="${part}"]`);
          for (const [name, setting] of Object.entries(attributes)) element?.setAttribute(name, setting);
        };
        set('clip', { width: Math.max(0, Number(x) - left).toFixed(2) });
        set('now', { x1: x, x2: x, y1: y });
        set('halo', { cx: x, cy: y });
        set('dot', { cx: x, cy: y });
        const reading = chart.current?.querySelector('[data-moves="reading"]');
        const text = `${millivolts(Math.round(value))}\u00a0mV`;
        if (reading && reading.textContent !== text) reading.textContent = text;
      },
    }),
    [plot, voltage],
  );
  useLayoutEffect(onResize, [plot, onResize]);

  const { left, top, bottom, level, curve } = plot;
  const drawn = width > left && bottom > top;
  return (
    <div className={`${styles.panel} ${compact ? styles.compact : ''}`} data-panel="voltage" aria-hidden="true">
      <svg ref={chart} className={styles.chart}>
        <text className={styles.text} x={0} y={12}>
          {labels.title}
        </text>
        <text className={styles.reading} x={0} y={compact ? 37 : 43} data-moves="reading" />
        {drawn && (
          <>
            {MARKS.map((value) => (
              <g key={value}>
                <line className={value === -55 ? styles.threshold : styles.grid} x1={left} x2={width} y1={level(value)} y2={level(value)} />
                {/* The numbers −55 and −70 are nudged apart, because low graphs leave little room between them. */}
                <text className={styles.text} x={left - 6} y={level(value) + (value === -70 ? 7 : value === -55 ? 2.5 : 4.5)} textAnchor="end">
                  {millivolts(value)}
                </text>
              </g>
            ))}
            <clipPath id={clip}>
              <rect x={left} y={0} height={height} width={0} data-moves="clip" />
            </clipPath>
            <path className={styles.preview} d={curve} />
            <g clipPath={`url(#${clip})`}>
              <path className={styles.area} d={`${curve}V${level(-70)}H${left}Z`} />
              <path className={styles.glow} d={curve} />
              <path className={styles.trace} d={curve} />
            </g>
            <line className={styles.now} y2={bottom} data-moves="now" />
            <circle className={styles.halo} r={compact ? 9 : 11} data-moves="halo" />
            <circle className={styles.dot} r={compact ? 4 : 5} data-moves="dot" />
            {compact ? (
              // No room beside the curve: the name of the dashed line moves below the graph, like a legend.
              <>
                <line className={styles.threshold} x1={0} x2={14} y1={height - 8.5} y2={height - 8.5} />
                <text className={styles.text} x={19} y={height - 4}>
                  {labels.threshold}
                </text>
              </>
            ) : (
              <text className={styles.text} x={width} y={level(-55) - 7} textAnchor="end">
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
