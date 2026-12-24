/**
 * One knot on the fibre and the piece of fibre down to the next knot, in two layers: at rest, and lit by the signal.
 */
import styles from './FibrePiece.module.css';
import { FIBRE_BOX, fibrePath } from './signal.ts';

/** The fibre in one state: its edge and its inside. The box is stretched, but the lines keep their width. */
function Strand({ bend }: { bend: number }) {
  const d = fibrePath(bend);
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none">
      <path d={d} className={styles.rim} />
      <path d={d} className={styles.core} />
    </svg>
  );
}

interface FibrePieceProps {
  /** -1 bends to the left, 0 is straight, 1 bends to the right. */
  bend: -1 | 0 | 1;
  /** Era heads have a cell body instead of a knot. */
  hasKnot?: boolean;
  /** The last piece of an era ends in a round terminal, just before the next cell. */
  hasEnd?: boolean;
}

/** Renders the decoration. useSignal.ts finds and moves its parts by their data attributes. */
export function FibrePiece({ bend, hasKnot = true, hasEnd = false }: FibrePieceProps) {
  return (
    <>
      <span data-knot aria-hidden="true" className={hasKnot ? styles.knot : styles.cell} />
      <span
        data-piece={bend}
        aria-hidden="true"
        className={hasEnd ? styles.lastPiece : styles.piece}
        style={{ width: FIBRE_BOX }}
      >
        <Strand bend={bend} />
        <span data-lit className={styles.lit}>
          <Strand bend={bend} />
          {hasEnd && <span className={styles.end} />}
        </span>
        {hasEnd && <span className={styles.end} />}
      </span>
    </>
  );
}
