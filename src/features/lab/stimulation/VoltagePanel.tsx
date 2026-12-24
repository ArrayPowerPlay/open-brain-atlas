/**
 * The voltage of the last seconds as a line that runs to the left, with the threshold and the impulses per second. It
 * stands on frosted glass beside the 3D picture, and by itself where there is no 3D.
 */
import { useLayoutEffect, useRef, useState } from 'react';
import { stimulate } from '../../../data/lab/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import type { Clock } from '../../lessons/clock/clock.ts';
import styles from '../../lessons/scenes/SummationPanel.module.css';
import type { Stimulation } from './live.ts';
import { REST, THRESHOLD } from './model.ts';

/** Voltages at the bottom and top, and where the scale changes: the part below is drawn larger, as in the lesson. */
const SCALE = { lowest: -88, breaks: -50, highest: 36, lowerShare: 0.58 } as const;

/** Returns how high a voltage stands (0–1). */
const heightOf = (value: number) =>
  value < SCALE.breaks
    ? (SCALE.lowerShare * (value - SCALE.lowest)) / (SCALE.breaks - SCALE.lowest)
    : SCALE.lowerShare + ((1 - SCALE.lowerShare) * (value - SCALE.breaks)) / (SCALE.highest - SCALE.breaks);

/** Renders the panel. Whatever changes with time is written straight to the page. */
export function VoltagePanel({ clock, simulation, compact }: { clock: Clock; simulation: Stimulation; compact: boolean }) {
  const { pick } = useI18n();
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

  const reading = compact ? 38 : 46;
  const top = reading + (compact ? 12 : 18);
  const bottom = height - (compact ? 24 : 26);
  /** Returns the vertical position of a voltage. */
  const level = (value: number) => bottom - heightOf(value) * (bottom - top);
  // The newest point stays clear of the edge, so that its glow is not cut off.
  const right = width - 8;

  useLayoutEffect(() => {
    const element = chart.current!;
    const [glow, trace, halo, dot, rate] = ['glow', 'trace', 'halo', 'dot', 'rate'].map((part) => element.querySelector(`[data-moves="${part}"]`));
    /** Shows the moment. */
    const show = () => {
      const { voltages } = simulation;
      const last = voltages.length - 1;
      const points = voltages.map((value, index) => `${((index / last) * right).toFixed(1)} ${(bottom - heightOf(value) * (bottom - top)).toFixed(1)}`);
      for (const line of [glow, trace]) line?.setAttribute('d', `M${points.join('L')}`);
      const y = (bottom - heightOf(voltages[last]!) * (bottom - top)).toFixed(1);
      for (const circle of [halo, dot]) circle?.setAttribute('cy', y);
      const text = String(Math.round(simulation.getRate()));
      if (rate && rate.textContent !== text) rate.textContent = text;
    };
    show();
    return clock.subscribe(show);
  }, [clock, simulation, top, bottom, right]);

  const { labels } = stimulate;
  return (
    <div className={`${styles.panel} ${compact ? styles.compact : ''}`} data-panel="voltage" aria-hidden="true">
      <svg ref={chart} className={styles.chart}>
        <text x={0} y={reading - 14}>
          <tspan className={styles.reading} data-moves="rate" />
          <tspan className={styles.text} dx={6}>{pick(labels.rate)}</tspan>
        </text>
        {width > 0 && bottom > top && (
          <>
            <line className={styles.grid} x1={0} x2={width} y1={level(REST)} y2={level(REST)} />
            <line className={styles.threshold} x1={0} x2={width} y1={level(THRESHOLD)} y2={level(THRESHOLD)} />
            <path className={styles.glow} stroke="var(--scene-signal)" data-moves="glow" />
            <path className={styles.trace} stroke="var(--scene-signal)" data-moves="trace" />
            <circle className={styles.halo} fill="var(--scene-signal)" cx={right} r={compact ? 8 : 11} data-moves="halo" />
            <circle className={styles.dot} stroke="var(--scene-signal)" cx={right} r={compact ? 4 : 5} data-moves="dot" />
            {/* The words stand below the graph like a legend, because the line may be anywhere. */}
            <line className={styles.threshold} x1={0} x2={16} y1={height - 9} y2={height - 9} />
            <text className={styles.text} x={22} y={height - 4}>
              {pick(labels.threshold)}
            </text>
          </>
        )}
      </svg>
    </div>
  );
}
