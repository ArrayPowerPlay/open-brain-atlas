/**
 * Ions: coloured balls that always carry their chemical symbol.
 */
import type { Point } from './geometry.ts';
import styles from './drawing.module.css';

/** Symbol and charge; the charge is written small and raised. */
const SYMBOLS = { sodium: ['Na', '+'], potassium: ['K', '+'], calcium: ['Ca', '2+'], magnesium: ['Mg', '2+'] } as const;
export type IonKind = keyof typeof SYMBOLS;

/** Radius of each ball, wide enough for its symbol and charge. */
export const ION_RADIUS: Readonly<Record<IonKind, number>> = { sodium: 14, potassium: 13, calcium: 16.5, magnesium: 18 };

/** Renders one ion. */
export function Ion({ kind, at, opacity = 1 }: { kind: IonKind; at: Point; opacity?: number }) {
  if (opacity <= 0) return null;
  const [symbol, charge] = SYMBOLS[kind];
  return (
    <g className={styles[kind]} transform={`translate(${at.x.toFixed(2)} ${at.y.toFixed(2)})`} opacity={opacity}>
      <circle className={styles.ionBall} r={ION_RADIUS[kind]} />
      <text className={styles.ionText} y={4}>
        {symbol}
        <tspan className={styles.ionCharge} dy={-4}>
          {charge}
        </tspan>
      </text>
    </g>
  );
}
