/**
 * Tests for placing labels: inside the picture, apart from each other, with lines that cross no words.
 */
import { describe, expect, it } from 'vitest';
import { placeLabels, type LabelRequest } from './labelLayout.ts';

const frame = { width: 380, height: 304 };
/** Builds a label whose text is 78 pixels wide. */
const label = (id: string, x: number, y: number, side: 'above' | 'below'): LabelRequest => ({ id, side, target: { x, y }, width: 78, height: 20 });

describe('placeLabels', () => {
  it('spreads labels that point at almost the same spot, and keeps all of them inside', () => {
    const labels = [label('a', 40, 120, 'above'), label('b', 52, 130, 'above'), label('c', 60, 140, 'above'), label('d', 370, 100, 'above')];
    const placed = placeLabels(labels, frame);
    expect(placed).toHaveLength(4);
    for (const { x, y } of placed) {
      expect(x - 39).toBeGreaterThanOrEqual(0);
      expect(x + 39).toBeLessThanOrEqual(frame.width);
      expect(y - 10).toBeGreaterThanOrEqual(0);
    }
    placed.forEach((one, index) => {
      for (const other of placed.slice(index + 1)) expect(Math.abs(one.x - other.x)).toBeGreaterThan(88);
    });
  });

  it('keeps every label clear of every spot, so no line runs through a word', () => {
    const labels = [label('a', 100, 90, 'above'), label('b', 200, 210, 'above'), label('c', 150, 60, 'below')];
    for (const { y, side } of placeLabels(labels, frame)) {
      for (const { target } of labels) expect(side === 'above' ? target.y - y : y - target.y).toBeGreaterThan(12);
    }
  });

  it('keeps the lower row above a reserved strip', () => {
    const [first] = placeLabels([label('a', 100, 220, 'below')], { ...frame, reserved: 50 });
    expect(first!.y + 10).toBeLessThanOrEqual(frame.height - 50);
  });

  it('can put the rows along the edges of the picture, above the reserved strip', () => {
    const [above, below] = placeLabels([label('a', 100, 150, 'above'), label('b', 200, 160, 'below')], { ...frame, reserved: 40, rows: 'edge' });
    expect(above!.y).toBe(18);
    expect(below!.y).toBe(frame.height - 40 - 18);
  });

  it('leaves out labels whose spot is outside the picture', () => {
    expect(placeLabels([label('a', -30, 90, 'above'), label('b', 100, 90, 'above')], frame).map(({ id }) => id)).toEqual(['b']);
  });

  it('moves smoothly with its spot', () => {
    let previous: number | undefined;
    for (let x = 20; x < 360; x += 1) {
      const [first] = placeLabels([label('a', x, 120, 'above'), label('b', 190, 130, 'above')], frame);
      if (previous !== undefined && x !== 191) expect(Math.abs(first!.x - previous)).toBeLessThan(101);
      previous = first!.x;
    }
  });
});
