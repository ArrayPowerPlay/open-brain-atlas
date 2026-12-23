/**
 * A cell drawn from overlapping outlines that merge into one body.
 */
import { memo, useId } from 'react';
import type { Point } from './geometry.ts';
import styles from './drawing.module.css';

interface CellProps {
  /** Closed SVG paths that together form the cell. Must keep their identity between frames. */
  outlines: readonly string[];
  /** Centre and size of the soft light on the body. */
  light: Point;
  lightRadius: number;
  /** Kind of cell. The last two are for scenes that compare neurons which excite with neurons which inhibit. */
  tone?: 'cell' | 'target' | 'glia' | 'excitatoryCell' | 'inhibitoryCell';
  /** What the cell is, as `Label` calls it: one name for the whole cell, or one for each outline. */
  part?: string | readonly string[];
}

/** Renders the outlines twice: a thicker edge behind, then the shaded fill. It never changes while a scene plays. */
export const Cell = memo(function Cell({ outlines, light, lightRadius, tone = 'cell', part }: CellProps) {
  const id = useId();
  return (
    <g className={styles[tone]} data-part={typeof part === 'string' ? part : undefined}>
      <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={light.x} cy={light.y} r={lightRadius}>
        <stop offset="0" className={styles.shadeLight} />
        <stop offset="1" className={styles.shade} />
      </radialGradient>
      {outlines.map((outline) => (
        <path key={outline} className={styles.cellEdge} d={outline} />
      ))}
      {outlines.map((outline, index) => (
        <path key={outline} data-part={typeof part === 'object' ? part[index] : undefined} d={outline} fill={`url(#${id})`} />
      ))}
    </g>
  );
});
