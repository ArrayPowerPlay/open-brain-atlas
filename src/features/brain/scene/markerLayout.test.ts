/**
 * Tests for the places of labels around the brain: no overlaps, nothing cut off, no crossing lines.
 */
import { describe, expect, it } from 'vitest';
import { arrangementFor, placeLabels, placePins, type LabelBox, type PlacedLabel, type Rect } from './markerLayout.ts';

const WIDE: Rect = { left: 0, top: 0, right: 960, bottom: 830 };
const WIDE_CONTENT: Rect = { left: 200, top: 130, right: 760, bottom: 650 };
const NARROW: Rect = { left: 0, top: 0, right: 390, bottom: 380 };
const NARROW_CONTENT: Rect = { left: 60, top: 70, right: 330, bottom: 310 };

/** Returns repeatable numbers from 0 to 1. */
function numbers(seed: number) {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}

/** Returns labels whose anchors are spread at random over the content. */
function randomLabels(count: number, seed: number, content: Rect, size: { width: number; height: number }): LabelBox[] {
  const next = numbers(seed);
  return Array.from({ length: count }, (_, index) => ({
    id: String(index),
    x: content.left + next() * (content.right - content.left),
    y: content.top + next() * (content.bottom - content.top),
    ...size,
  }));
}

/** Tells whether two placed labels touch. */
const overlap = (a: PlacedLabel & LabelBox, b: PlacedLabel & LabelBox) =>
  Math.abs(a.centerX - b.centerX) < (a.width + b.width) / 2 && Math.abs(a.centerY - b.centerY) < (a.height + b.height) / 2;

/** Joins every label with its place. */
const joined = (labels: LabelBox[], placed: PlacedLabel[]) =>
  labels.map((label) => {
    const place = placed.find(({ id }) => id === label.id);
    if (!place) throw new Error('A label was lost');
    return { ...label, ...place };
  });

describe('placePins', () => {
  const size = { width: 28, height: 28 };

  it('keeps two pins apart, inside the frame and near their points, however close the points are', () => {
    for (const [x, y] of [[200, 200], [10, 10], [385, 20], [200, 375]] as const) {
      for (const gap of [0, 4, 60]) {
        const labels = [{ id: 'wrong', x: x + gap, y, ...size }, { id: 'right', x, y, ...size }];
        const [a, b] = joined(labels, placePins(labels, NARROW));
        if (!a || !b) throw new Error('A pin was lost');
        expect(overlap(a, b)).toBe(false);
        for (const pin of [a, b]) {
          expect(pin.centerX).toBeGreaterThanOrEqual(14);
          expect(pin.centerX).toBeLessThanOrEqual(NARROW.right - 14);
          expect(pin.centerY).toBeGreaterThanOrEqual(14);
          expect(pin.centerY).toBeLessThanOrEqual(NARROW.bottom - 14);
          expect(Math.hypot(pin.centerX - pin.x, pin.centerY - pin.y)).toBeLessThan(90);
        }
      }
    }
  });

  it('never covers the point it stands on', () => {
    for (const y of [5, 200, 375]) {
      const [pin] = placePins([{ id: 'a', x: 200, y, ...size }], NARROW);
      expect(Math.abs((pin?.centerY ?? 0) - y)).toBeGreaterThan(14);
    }
  });
});

describe('placeLabels', () => {
  it('puts labels beside a wide picture and above and below a narrow one', () => {
    expect(arrangementFor(960)).toBe('columns');
    expect(arrangementFor(390)).toBe('rows');
    const size = { width: 100, height: 40 };
    const left = placeLabels([{ id: 'a', x: 250, y: 300, ...size }], WIDE, WIDE_CONTENT)[0];
    expect(left).toMatchObject({ centerY: 300, lineY: 300 });
    expect(left?.lineX).toBe((left?.centerX ?? 0) + 50);
    expect(left?.lineX).toBeLessThan(WIDE_CONTENT.left);
    const below = placeLabels([{ id: 'a', x: 200, y: 280, ...size }], NARROW, NARROW_CONTENT)[0];
    expect(below).toMatchObject({ centerX: 200, lineX: 200 });
    expect(below?.lineY).toBe((below?.centerY ?? 0) - 20);
    expect(below?.lineY).toBeGreaterThan(NARROW_CONTENT.bottom);
  });

  it.each([
    ['wide, covered', 7, WIDE, WIDE_CONTENT, { width: 60, height: 44 }],
    ['wide, all names', 7, WIDE, WIDE_CONTENT, { width: 170, height: 64 }],
    ['narrow, covered', 7, NARROW, NARROW_CONTENT, { width: 44, height: 44 }],
    ['narrow, all names', 6, NARROW, NARROW_CONTENT, { width: 112, height: 60 }],
  ] as const)('keeps labels apart and inside the frame: %s', (_, count, frame, content, size) => {
    for (let seed = 1; seed <= 60; seed += 1) {
      const labels = randomLabels(count, seed * 7919, content, size);
      const all = joined(labels, placeLabels(labels, frame, content));
      for (const [index, a] of all.entries()) {
        expect(a.centerX - a.width / 2).toBeGreaterThanOrEqual(frame.left - 0.01);
        expect(a.centerX + a.width / 2).toBeLessThanOrEqual(frame.right + 0.01);
        expect(a.centerY - a.height / 2).toBeGreaterThanOrEqual(frame.top - 0.01);
        expect(a.centerY + a.height / 2).toBeLessThanOrEqual(frame.bottom + 0.01);
        for (const b of all.slice(index + 1)) expect(overlap(a, b)).toBe(false);
      }
    }
  });

  it('avoids crossing lines', () => {
    for (let seed = 1; seed <= 60; seed += 1) {
      const labels = randomLabels(6, seed * 104729, WIDE_CONTENT, { width: 120, height: 48 });
      const all = joined(labels, placeLabels(labels, WIDE, WIDE_CONTENT));
      const side = (a: (typeof all)[number], b: (typeof all)[number], x: number, y: number) =>
        Math.sign((b.lineX - b.x) * (y - b.y) - (b.lineY - b.y) * (x - b.x)) || a.x;
      for (const [index, a] of all.entries()) {
        for (const b of all.slice(index + 1)) {
          const crossing =
            side(a, b, a.x, a.y) !== side(a, b, a.lineX, a.lineY) && side(b, a, b.x, b.y) !== side(b, a, b.lineX, b.lineY);
          expect(crossing).toBe(false);
        }
      }
    }
  });

  it('keeps a label on its side while the brain turns a little', () => {
    const size = { width: 100, height: 40 };
    const labels = (x: number) => [{ id: 'a', x, y: 300, ...size }];
    const before = placeLabels(labels(470), WIDE, WIDE_CONTENT);
    const after = placeLabels(labels(490), WIDE, WIDE_CONTENT, before);
    expect(before[0]?.side).toBe('start');
    expect(after[0]?.side).toBe('start');
    expect(placeLabels(labels(700), WIDE, WIDE_CONTENT, after)[0]?.side).toBe('end');
  });
});
