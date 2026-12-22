/**
 * Tests for finding the middle of what can be seen of a region.
 */
import { describe, expect, it } from 'vitest';
import { deepestCell } from './anchorGrid.ts';

/** Turns a drawing into the arguments of deepestCell: `#` is the region. */
function grid(...rows: string[]) {
  return { inside: rows.flatMap((row) => [...row].map((cell) => cell === '#')), columns: rows[0]?.length ?? 0 };
}

describe('deepestCell', () => {
  it('returns null when nothing can be seen', () => {
    const { inside, columns } = grid('...', '...');
    expect(deepestCell(inside, columns, 1)).toBeNull();
  });

  it('chooses the cell farthest from every edge', () => {
    const { inside, columns } = grid('.......', '.#####.', '.#####.', '.#####.', '.......');
    expect(deepestCell(inside, columns, 1)).toBe(2 * 7 + 3);
  });

  it('stays on the region when its middle is empty, as in a letter C', () => {
    const { inside, columns } = grid('######', '#.....', '#.....', '######', '######', '######');
    const cell = deepestCell(inside, columns, 1);
    expect(cell).not.toBeNull();
    expect(inside[cell ?? 0]).toBe(true);
    expect(Math.floor((cell ?? 0) / columns)).toBe(4);
  });

  it('prefers the larger of two visible pieces', () => {
    const { inside, columns } = grid('#...###', '....###', '....###');
    expect(deepestCell(inside, columns, 1)).toBe(7 + 5);
  });
});
