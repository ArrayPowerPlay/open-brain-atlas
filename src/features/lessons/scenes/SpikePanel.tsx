/**
 * The chart of the network scene on frosted glass: every spike of every neuron, one row each, and below it the sum of
 * the whole network. The marks never change; a window that opens with the scene time uncovers them, and on a phone the
 * sheet glides past it. The row of a neuron lights up while the picture names that neuron.
 */
import { useEffect, useRef, type CSSProperties } from 'react';
import { networkFiring, sceneDuration } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import type { Clock } from '../clock/clock.ts';
import { activity, SPIKES } from './networkModel.ts';
import { chartStart, LABELS, labelStrength, PANEL, ROWS, type LabelId } from './networkStage.ts';
import styles from './SpikePanel.module.css';

const duration = sceneDuration(networkFiring);
/** Seconds for which a new spike stays highlighted, about as long as its neuron shines. */
const FRESH = 0.5;

/** Returns the marks of a group of cells as one path, one row of height 1 per cell. */
const marksOf = (cells: readonly number[]) =>
  SPIKES.filter(({ cell }) => cells.includes(cell))
    .map(({ cell, time }) => `M${time.toFixed(2)} ${(cells.indexOf(cell) + 0.14).toFixed(2)}v0.72`)
    .join('');

const GROUPS = [
  { sign: '+', cells: ROWS.excitatory, marks: marksOf(ROWS.excitatory), kind: styles.excitatory },
  { sign: '−', cells: ROWS.inhibitory, marks: marksOf(ROWS.inhibitory), kind: styles.inhibitory },
];
const LABEL_IDS = Object.keys(LABELS) as LabelId[];

/** Curve of the whole network's activity in a box one unit high. */
const SUM = Array.from({ length: 501 }, (_, index) => {
  const time = (index / 500) * duration;
  return `${index === 0 ? 'M' : 'L'}${time.toFixed(2)} ${(1 - Math.min(1, activity(time) * 1.1) * 0.96).toFixed(3)}`;
}).join('');

/** Renders the chart over the right side of the stage. */
export function SpikePanel({ clock, compact }: { clock: Clock; compact: boolean }) {
  const { pick } = useI18n();
  const { labels } = networkFiring;
  const panel = useRef<HTMLDivElement>(null);
  const { width, edge, seconds } = PANEL[compact ? 'light' : 'full'];

  useEffect(() => {
    /** Opens the window up to the current moment, moves the sheet, and marks the rows of the neurons that have a label. */
    const show = () => {
      const time = clock.getTime();
      const start = chartStart(time, compact);
      const style = panel.current?.style;
      style?.setProperty('--now', (time / duration).toFixed(5));
      style?.setProperty('--fresh', (Math.max(0, time - FRESH) / duration).toFixed(5));
      style?.setProperty('--start', (start / duration).toFixed(5));
      style?.setProperty('--head', ((time - start) / seconds).toFixed(5));
      panel.current?.querySelectorAll<HTMLElement>('[data-row]').forEach((row) => {
        row.style.opacity = labelStrength(row.dataset.row as LabelId, time).toFixed(3);
      });
    };
    show();
    return clock.subscribe(show);
  }, [clock, compact, seconds]);

  return (
    <div ref={panel} className={`${styles.panel} ${compact ? styles.compact : ''}`} data-panel="spikes" aria-hidden="true" style={{ width: `${width * 100}%`, right: `${edge * 100}%`, '--sheet': duration / seconds } as CSSProperties}>
      <p className={styles.title}>{pick(labels.spikes)}</p>
      <div className={styles.rows}>
        {GROUPS.map(({ sign, cells, marks, kind }) => (
          <div key={sign} className={`${styles.group} ${kind}`} style={{ flexGrow: cells.length }}>
            <span className={styles.sign}>{sign}</span>
            <div className={styles.plot}>
              {LABEL_IDS.filter((id) => cells.includes(LABELS[id].cell)).map((id) => (
                <span
                  key={id}
                  className={styles.named}
                  data-row={id}
                  style={{ top: `${(cells.indexOf(LABELS[id].cell) / cells.length) * 100}%`, height: `${100 / cells.length}%` }}
                />
              ))}
              <svg className={styles.past} viewBox={`0 0 ${duration} ${cells.length}`} preserveAspectRatio="none">
                <path className={styles.marks} d={marks} />
              </svg>
              <svg className={styles.fresh} viewBox={`0 0 ${duration} ${cells.length}`} preserveAspectRatio="none">
                <path className={styles.marks} d={marks} />
              </svg>
            </div>
          </div>
        ))}
        <span className={styles.playhead} />
      </div>
      <p className={styles.title}>{pick(labels.activity)}</p>
      <div className={styles.sum}>
        <div className={styles.plot}>
          <svg className={styles.past} viewBox={`0 0 ${duration} 1`} preserveAspectRatio="none">
            <path className={styles.area} d={`${SUM}V1H0Z`} />
            <path className={styles.curve} d={SUM} />
          </svg>
        </div>
        <span className={styles.playhead} />
      </div>
      <p className={styles.time}>{pick(labels.time)} →</p>
    </div>
  );
}
