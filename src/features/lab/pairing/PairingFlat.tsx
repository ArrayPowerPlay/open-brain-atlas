/**
 * The experiment "Teach two neurons" without 3D: two cells, a link whose thickness is its strength, and the tries beside it.
 */
import { teach } from '../../../data/lab/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { useClockValue } from '../../lessons/clock/useClockValue.ts';
import { ramp } from '../../lessons/drawing/motion.ts';
import styles from '../flat.module.css';
import type { FlatProps } from '../view.tsx';
import type { Pairing } from './live.ts';
import { TriesPanel } from './TriesPanel.tsx';

/** Where A and B stand, and their radius. */
const CELLS = { sender: 70, receiver: 350 } as const;
const [ROW, RADIUS] = [150, 42];
/** Thickness of the link at its first strength. */
const LINK = 22;

/** Renders the drawing. */
export function PairingFlat({ clock, simulation }: FlatProps<Pairing>) {
  const { pick } = useI18n();
  const time = useClockValue(clock, (current) => current.getTime());
  /** Returns how brightly a cell flashes because it fires (0–1). */
  const firing = (side: 'sender' | 'receiver') =>
    simulation.pairs.reduce((most, pair) => Math.max(most, ramp(time, pair[side] - 0.16, pair[side] + 0.08) * (1 - ramp(time, pair[side] + 0.2, pair[side] + 0.62))), 0);
  const [from, to] = [CELLS.sender + RADIUS, CELLS.receiver - RADIUS];
  return (
    <>
      <svg viewBox="0 0 640 310" className={styles.drawing} role="img" aria-label={pick(teach.description)}>
        <line className={styles.fibre} style={{ strokeWidth: LINK * simulation.strength(time) }} x1={from} x2={to} y1={ROW} y2={ROW} />
        <rect className={styles.first} x={from} width={to - from} y={ROW - LINK / 2} height={LINK} />
        {(['sender', 'receiver'] as const).map((side) => (
          <g key={side}>
            <circle className={styles.cell} cx={CELLS[side]} cy={ROW} r={RADIUS} />
            <circle className={styles.charge} cx={CELLS[side]} cy={ROW} r={RADIUS} opacity={firing(side)} />
            <text x={CELLS[side]} y={ROW + 6} textAnchor="middle">{side === 'sender' ? 'A' : 'B'}</text>
          </g>
        ))}
      </svg>
      <TriesPanel clock={clock} simulation={simulation} compact={false} />
    </>
  );
}
