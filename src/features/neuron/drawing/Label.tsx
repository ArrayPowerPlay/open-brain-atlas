/**
 * Text inside a drawing, optionally tied to a spot by a thin leader line.
 */
import type { Point } from './geometry.ts';
import styles from './drawing.module.css';

interface LabelProps {
  text: string;
  /** Position of the text's baseline. */
  at: Point;
  anchor?: 'start' | 'middle' | 'end';
  /** The spot the label talks about. */
  target?: Point;
  /**
   * Name of the thing at that spot. Whatever is drawn there carries the same name in `data-part`, so that a test can
   * follow every leader line and see whether it ends on the right thing.
   */
  part?: string;
  /** 0 hides the label, 1 shows it fully. */
  strength?: number;
}

/** Returns where the leader line leaves the text: beside it when the spot is level, else above or below it. */
function leaderStart({ x, y }: Point, target: Point, anchor: LabelProps['anchor']): Point {
  const outwards = anchor === 'end' ? 1 : -1;
  const level = anchor !== 'middle' && Math.abs(target.y - y + 5) < 14;
  if (level) return { x: x + outwards * 7, y: y - 5 };
  const inset = anchor === 'middle' ? 0 : -outwards * 14;
  return { x: x + inset, y: target.y > y ? y + 9 : y - 19 };
}

/** Renders the label with a halo, so it stays readable on top of the drawing. */
export function Label({ text, at, anchor = 'start', target, part, strength = 1 }: LabelProps) {
  if (strength <= 0) return null;
  const start = target && leaderStart(at, target, anchor);
  return (
    <g opacity={strength} data-names={start && part}>
      {start && (
        <>
          <line className={styles.leader} x1={start.x} y1={start.y} x2={target.x} y2={target.y} />
          <circle className={styles.leaderEnd} cx={target.x} cy={target.y} r={3} />
        </>
      )}
      <text className={styles.label} x={at.x} y={at.y} textAnchor={anchor}>
        {text}
      </text>
    </g>
  );
}
