/**
 * Tests for the curve helpers used to draw cells.
 */
import { describe, expect, it } from 'vitest';
import { curve, pointAt, smoothPath, taper } from './geometry.ts';

const LINE = [{ x: 0, y: 0 }, { x: 50, y: 0 }, { x: 100, y: 0 }];

describe('geometry', () => {
  it('samples a curve that starts, passes and ends at its points', () => {
    const points = curve([{ x: 0, y: 0 }, { x: 50, y: 30 }, { x: 100, y: 0 }], 10);
    expect(points[0]).toEqual({ x: 0, y: 0 });
    expect(points[10]).toEqual({ x: 50, y: 30 });
    expect(points.at(-1)).toEqual({ x: 100, y: 0 });
  });

  it('finds a point by its share of the length, clamped to the ends', () => {
    expect(pointAt(LINE, 0.25)).toEqual({ x: 25, y: 0 });
    expect(pointAt(LINE, 2)).toEqual({ x: 100, y: 0 });
    expect(pointAt(LINE, -1)).toEqual({ x: 0, y: 0 });
  });

  it('outlines a line that narrows from one width to another', () => {
    const outline = taper(LINE, 20, 4);
    const [first] = outline;
    expect(first).toEqual({ x: 0, y: 10 });
    expect(outline.at(-1)).toEqual({ x: 0, y: -10 });
    expect(outline).toContainEqual({ x: 100, y: 2 });
  });

  it('writes a path that closes only when asked', () => {
    expect(smoothPath(LINE)).toMatch(/^M0 0/);
    expect(smoothPath(LINE)).not.toContain('Z');
    expect(smoothPath(LINE, true)).toMatch(/Z$/);
  });
});
