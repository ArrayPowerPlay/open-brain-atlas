/**
 * Tests of the shape tools for hands: a skeleton becomes one closed, smooth outline.
 */
import { describe, expect, it } from 'vitest';
import { blendBones, chain, contours, sampleField, toPath } from './handShape.ts';

const BOX = { left: 0, top: 0, right: 100, bottom: 100 };

describe('contours', () => {
  it('draws a single bone as one closed line that keeps the thickness of the bone', () => {
    const field = sampleField(blendBones([[{ from: { x: 30, y: 50 }, to: { x: 70, y: 50 }, start: 10, end: 10 }]], 4), BOX, 2);
    const loops = contours(field, 0);
    expect(loops).toHaveLength(1);
    const heights = loops[0]!.filter(({ x }) => Math.abs(x - 50) < 8).map(({ y }) => Math.abs(y - 50));
    for (const height of heights) expect(height).toBeCloseTo(10, 0);
    expect(Math.max(...loops[0]!.map(({ x }) => x))).toBeCloseTo(80, 0);
  });

  it('melts bones that meet into one line, and keeps bones that are far apart as two', () => {
    const bone = (y: number) => [{ from: { x: 30, y }, to: { x: 70, y }, start: 8, end: 8 }];
    expect(contours(sampleField(blendBones([bone(45), bone(55)], 4), BOX, 2), 0)).toHaveLength(1);
    expect(contours(sampleField(blendBones([bone(25), bone(75)], 4), BOX, 2), 0)).toHaveLength(2);
  });

  it('puts deeper levels inside the outline', () => {
    const field = sampleField(blendBones([[{ from: { x: 30, y: 50 }, to: { x: 70, y: 50 }, start: 10, end: 10 }]], 4), BOX, 2);
    const reach = (level: number) => Math.max(...contours(field, level)[0]!.map(({ x }) => x));
    expect(reach(-4)).toBeCloseTo(reach(0) - 4, 0);
    expect(contours(field, -20)).toHaveLength(0);
  });

  it('has neighbours that are close together, all the way round', () => {
    const [loop] = contours(sampleField(blendBones([chain([{ x: 20, y: 80 }, { x: 40, y: 40 }, { x: 80, y: 30 }], [9, 7, 5])], 3), BOX, 2), 0);
    loop!.forEach(({ x, y }, index) => {
      const next = loop![(index + 1) % loop!.length]!;
      expect(Math.hypot(next.x - x, next.y - y)).toBeLessThan(3);
    });
  });
});

describe('toPath', () => {
  it('writes closed curves', () => {
    const path = toPath([[{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 4 }]]);
    expect(path).toMatch(/^M.*Q.*Z$/);
    expect(toPath([])).toBe('');
  });
});
