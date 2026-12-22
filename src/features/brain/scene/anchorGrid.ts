/**
 * Finds the middle of what can be seen of a region. The centre of a region's box is no good for that: it may lie
 * inside the brain, or in the hollow of a curved region. Pure rules, no Three.js.
 */

/**
 * Returns the index of the cell that lies deepest inside the region, or null when the region has no cell. The grid
 * is given row by row; everything around it counts as outside. `aspect` is the height of a cell divided by its width.
 * Among equally deep cells the one nearest to the middle of all of them wins.
 */
export function deepestCell(inside: readonly boolean[], columns: number, aspect: number): number | null {
  const rows = inside.length / columns;
  /** Returns the squared distance to the nearest cell outside, in cell widths. */
  const depthOf = (column: number, row: number) => {
    let nearest = Infinity;
    for (let y = -1; y <= rows; y += 1) {
      const dy = ((y - row) * aspect) ** 2;
      if (dy >= nearest) continue;
      for (let x = -1; x <= columns; x += 1) {
        const isInside = x >= 0 && y >= 0 && x < columns && y < rows && inside[y * columns + x];
        if (!isInside) nearest = Math.min(nearest, dy + (x - column) ** 2);
      }
    }
    return nearest;
  };

  const cells = inside.flatMap((isInside, index) => {
    if (!isInside) return [];
    const x = index % columns;
    const y = Math.floor(index / columns);
    return [{ index, x, y, depth: depthOf(x, y) }];
  });
  if (cells.length === 0) return null;
  const deepest = Math.max(...cells.map(({ depth }) => depth));
  const best = cells.filter(({ depth }) => depth === deepest);
  const middleX = best.reduce((sum, { x }) => sum + x, 0) / best.length;
  const middleY = best.reduce((sum, { y }) => sum + y, 0) / best.length;
  const offCentre = ({ x, y }: { x: number; y: number }) => (x - middleX) ** 2 + ((y - middleY) * aspect) ** 2;
  return best.reduce((a, b) => (offCentre(b) < offCentre(a) ? b : a)).index;
}
