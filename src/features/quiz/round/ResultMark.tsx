/**
 * The tick or cross beside the verdict. A right answer gets a small burst of rays.
 */
import styles from './ResultMark.module.css';

/** Directions of the rays, in degrees. */
const RAYS = [0, 45, 90, 135, 180, 225, 270, 315];

/** Renders the mark and draws it once. It is decorative; the verdict must follow as text. */
export function ResultMark({ correct }: { correct: boolean }) {
  return (
    <svg viewBox="-24 -24 48 48" className={styles.mark} data-correct={correct} aria-hidden="true" focusable="false">
      {correct && (
        <g className={styles.rays}>
          {RAYS.map((angle) => (
            <line key={angle} x1="0" y1="-17" x2="0" y2="-21" pathLength="1" transform={`rotate(${angle})`} />
          ))}
        </g>
      )}
      <circle r="13" className={styles.disc} />
      <path d={correct ? 'm-5.6 .4 3.9 4 7.4-8' : 'm-4.4-4.4 8.8 8.8M4.4-4.4l-8.8 8.8'} pathLength="1" className={styles.stroke} />
    </svg>
  );
}
