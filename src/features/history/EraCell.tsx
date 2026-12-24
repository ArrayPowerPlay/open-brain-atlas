/**
 * The nerve cell at the start of an era. Its axon is the fibre that leads past the events of that era.
 */
import type { EraId } from './filterEvents.ts';
import { around, Tubes } from '../lessons/overview/ChapterArt.tsx';
import { growBranches, type Strand } from '../lessons/overview/branches.ts';
import styles from './EraCell.module.css';

const BODY = { x: 60, y: 60, radius: 15 };

/** Grows the dendrites of one cell: up and to the sides, never down, where the axon leaves. */
const grow = (seed: number, angles: readonly number[]): Strand[] => growBranches(seed, around(BODY, angles, 17, 6, 2));

/** Every era has a cell of its own shape. */
const DENDRITES: Record<EraId, Strand[]> = {
  'ancient-medieval': grow(3, [165, 215, 268, 322]),
  'early-modern': grow(14, [150, 205, 250, 300]),
  'nineteenth-century': grow(27, [170, 225, 275, 330]),
  'early-twentieth': grow(39, [155, 200, 255, 310]),
  'late-twentieth': grow(52, [160, 220, 262, 315]),
  'twenty-first-century': grow(66, [150, 210, 270, 325]),
};

/** Renders the cell, centred on the fibre. */
export function EraCell({ era }: { era: EraId }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className={styles.cell}>
      <Tubes strands={DENDRITES[era]} cells={[BODY]} />
    </svg>
  );
}
