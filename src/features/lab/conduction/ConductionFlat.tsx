/**
 * The experiment "Take away myelin" without 3D: both axons as lines with their pieces of myelin and the signals on them.
 */
import { removeMyelin } from '../../../data/lab/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { useClockValue } from '../../lessons/clock/useClockValue.ts';
import styles from '../flat.module.css';
import type { FlatProps } from '../view.tsx';
import { alongOf, FIBRES, type Conduction } from './live.ts';
import { PIECES } from './model.ts';

/** Returns the horizontal place of a distance along an axon. */
const across = (way: number) => 320 + way * 42;
const ROWS = { reference: 90, yours: 210 } as const;

/** Renders the drawing. */
export function ConductionFlat({ clock, simulation }: FlatProps<Conduction>) {
  const { pick } = useI18n();
  const time = useClockValue(clock, (current) => current.getTime());
  const lost = simulation.lost(time);
  return (
    <svg viewBox="0 0 640 310" className={styles.drawing} role="img" aria-label={pick(removeMyelin.description)}>
      {FIBRES.map((id) => {
        const { at, strength } = simulation.signal(id);
        const mine = id === 'yours';
        const thick = 12 * (mine ? simulation.girth() : 1);
        return (
          <g key={id}>
            <text x={20} y={ROWS[id] - 34}>{pick(removeMyelin.labels[id])}</text>
            <line className={styles.fibre} style={{ strokeWidth: thick }} x1={20} x2={620} y1={ROWS[id]} y2={ROWS[id]} />
            {Array.from({ length: PIECES }, (_, piece) => (
              <rect
                key={piece} className={styles.sheath} x={across(alongOf(piece)) + 6} width={across(alongOf(1)) - across(alongOf(0)) - 12}
                y={ROWS[id] - thick / 2 - 7} height={thick + 14} rx={12} opacity={0.8 * (mine ? simulation.presence()[piece]! : 1)}
              />
            ))}
            <circle className={styles.signal} cx={Math.min(620, across(at))} cy={ROWS[id]} r={10} opacity={strength} />
            <text x={620} y={ROWS[id] + 40} textAnchor="end" opacity={simulation.goal(id, time)}>{pick(removeMyelin.labels.arrived)}</text>
          </g>
        );
      })}
      <text x={across(alongOf(lost.at))} y={ROWS.yours + 40} textAnchor="middle" opacity={lost.strength}>{pick(removeMyelin.labels.lost)}</text>
    </svg>
  );
}
