/**
 * The pieces of the nerve fibre between and after the chapters. The straight pieces beside the scenes are drawn by
 * Overview.module.css.
 */
import styles from './Fibre.module.css';

/** A curved piece in two layers: its edge and its inside. */
function FibrePath({ d }: { d: string }) {
  return (
    <>
      <path d={d} className={styles.rim} />
      <path d={d} className={styles.core} />
    </>
  );
}

/** Leads the fibre from one side of the page to the other. Its box is stretched, but the line keeps its width. */
export function Crossing() {
  return (
    <svg className={styles.crossing} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <FibrePath d="M100 0C100 62 0 38 0 100" />
    </svg>
  );
}

/** The end of the fibre: a few branches, each with a round terminal. */
export function FibreEnd() {
  const branches = ['M28 0C28 26 14 24 12 50', 'M28 0C28 30 30 40 36 66', 'M28 0C28 24 58 18 64 42'];
  const bulbs = [[12, 54], [37, 70], [65, 46]] as const;
  return (
    <svg className={styles.end} viewBox="0 0 84 84" aria-hidden="true">
      {branches.map((d) => <path key={d} d={d} className={styles.rim} />)}
      {bulbs.map(([x, y]) => <circle key={x} cx={x} cy={y} r="8" className={styles.bulb} />)}
      {branches.map((d) => <path key={d} d={d} className={styles.core} />)}
    </svg>
  );
}
