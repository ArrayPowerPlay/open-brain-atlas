/**
 * The strength of the link as a number, and every try as a dot: to the right if A led, above the line if the link grew
 * stronger. With a few tries the visitor finds the shape of the rule. Also used where there is no 3D.
 */
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { teach } from '../../../data/lab/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import type { Clock } from '../../lessons/clock/clock.ts';
import styles from '../../lessons/scenes/SummationPanel.module.css';
import own from './TriesPanel.module.css';
import type { Pairing } from './live.ts';

/** Longest interval, and the largest change that the field has room for. */
const LONGEST = 60;
const LARGEST = 0.9;

/** Renders the panel. The number follows the clock and is written straight to the page. */
export function TriesPanel({ clock, simulation, compact }: { clock: Clock; simulation: Pairing; compact: boolean }) {
  const { pick, language } = useI18n();
  const chart = useRef<SVGSVGElement>(null);
  const number = useRef<SVGTSpanElement>(null);
  const tries = useSyncExternalStore(simulation.subscribe, simulation.tries);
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
  useLayoutEffect(() => {
    /** Shows the strength now. */
    const show = () => {
      const text = `${Math.round(simulation.strength(clock.getTime()) * 100)}%`;
      if (number.current && number.current.textContent !== text) number.current.textContent = text;
    };
    show();
    return clock.subscribe(show);
  }, [clock, simulation]);

  const { labels } = teach;
  const line = compact ? 15 : 17;
  const top = compact ? 74 : 92;
  const bottom = height - line - 6;
  const middle = (top + bottom) / 2;
  /** Returns the place of a try. */
  const place = ({ gap, change }: { gap: number; change: number }) => ({
    x: width / 2 + (gap / LONGEST) * (width / 2 - 8),
    y: middle - (Math.min(LARGEST, Math.max(-LARGEST, change)) / LARGEST) * ((bottom - top) / 2 - 8),
  });
  return (
    <div className={`${styles.panel} ${compact ? styles.compact : ''}`} data-panel="tries" aria-hidden="true">
      <svg ref={chart} className={styles.chart}>
        <text className={styles.text} x={0} y={11}>{pick(labels.strength)}</text>
        <text className={styles.reading} x={0} y={compact ? 36 : 44}>
          <tspan ref={number} data-moves="strength" />
        </text>
        {width > 0 && bottom > top && (
          <>
            <text className={styles.text} x={0} y={top - 8}>{pick(labels.tries)}</text>
            <line className={styles.grid} x1={width / 2} x2={width / 2} y1={top} y2={bottom} />
            <line className={own.zero} x1={0} x2={width} y1={middle} y2={middle} />
            <text className={styles.text} x={width} y={top + 12} textAnchor="end">↑ {pick(labels.stronger)}</text>
            <text className={styles.text} x={0} y={bottom - 4}>↓ {pick(labels.weaker)}</text>
            <text className={styles.text} x={0} y={height - 2}>← {pick(labels.receiverFirst)}</text>
            <text className={styles.text} x={width} y={height - 2} textAnchor="end">{pick(labels.senderFirst)} →</text>
            {tries.map((item, index) => {
              const { x, y } = place(item);
              const isLast = index === tries.length - 1;
              return (
                <g key={index} className={item.change >= 0 ? own.gain : own.loss} opacity={isLast ? 1 : 0.55}>
                  <line x1={x} x2={x} y1={middle} y2={y} />
                  <circle cx={x} cy={y} r={isLast ? 6 : 4}>
                    <title>{`${item.gap}\u00a0ms: ${(item.change * 100).toLocaleString(language, { maximumFractionDigits: 0 })}%`}</title>
                  </circle>
                </g>
              );
            })}
          </>
        )}
      </svg>
    </div>
  );
}
