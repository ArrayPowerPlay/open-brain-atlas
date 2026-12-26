/**
 * Tests that the picture of the grip names nerve ending and muscle fibre, in both languages and with larger letters on
 * phones, and that the hand has its thumb and fingertips in front of the cup once it is closed.
 */
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { handMovement } from '../../../../data/lessons/index.ts';
import { LANGUAGE_STORAGE_KEY } from '../../../../i18n/index.ts';
import { GripHand } from './GripHand.tsx';
import { BEFORE, CLOSE, gripAt, toScreen, VIEW } from './gripPose.ts';
import { gripShape } from './gripShape.ts';

/** Draws the picture at a moment, in one language. */
function draw(language: 'en' | 'vi', compact: boolean) {
  localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  window.dispatchEvent(new StorageEvent('storage', { key: LANGUAGE_STORAGE_KEY }));
  return render(<svg><GripHand time={CLOSE.end} compact={compact} /></svg>);
}

/** Reads the places that a path passes. */
const placesOf = (d: string) => [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => ({ x: Number(x), y: Number(y) }));
type Places = ReturnType<typeof placesOf>;
/** Returns the area inside a closed line. */
const areaOf = (line: Places) => Math.abs(line.reduce((sum, { x, y }, index) => { const next = line[(index + 1) % line.length]!; return sum + x * next.y - next.x * y; }, 0)) / 2;
/** Returns the line that a rubber band round all places would take. */
function bandAround(places: Places): Places {
  const sorted = [...places].sort((a, b) => a.x - b.x || a.y - b.y);
  const half = (all: Places) => all.reduce<Places>((line, place) => {
    const turnsWrong = () => { const [a, b] = [line.at(-2)!, line.at(-1)!]; return (b.x - a.x) * (place.y - a.y) - (b.y - a.y) * (place.x - a.x) <= 0; };
    while (line.length > 1 && turnsWrong()) line.pop();
    return [...line, place];
  }, []).slice(0, -1);
  return [...half(sorted), ...half(sorted.reverse())];
}

describe('GripHand', () => {
  beforeEach(() => localStorage.clear());

  it.each(['en', 'vi'] as const)('names nerve ending and muscle fibre (%s)', (language) => {
    draw(language, false);
    for (const label of ['nerveEnding', 'muscleFibre'] as const) expect(screen.getByText(handMovement.labels[label][language])).toBeInTheDocument();
  });

  it('writes larger on phones', () => {
    const size = (compact: boolean) => {
      const { container, unmount } = draw('en', compact);
      const value = Number(container.querySelector('text')!.getAttribute('font-size'));
      unmount();
      return value;
    };
    expect(size(true)).toBeGreaterThan(size(false) * 1.4);
  });

  it('shows the fingertips in front of the cup only when they have come round it', () => {
    expect(gripShape(BEFORE).tips.map(({ strength }) => strength)).toEqual([0, 0, 0, 0]);
    expect(gripShape(CLOSE.end + 0.1).tips.map(({ strength }) => strength)).toEqual([1, 1, 1, 1]);
  });

  it('draws arm, palm and fingers as one closed line', () => {
    for (const time of [BEFORE, (CLOSE.start + CLOSE.end) / 2, CLOSE.end]) expect(gripShape(time).thumb.outline.match(/M/g)).toHaveLength(1);
    expect(gripShape(BEFORE).behind.outline.match(/M/g)).toHaveLength(1);
  });

  describe('looks like a real hand once it holds the cup', () => {
    const { fingers } = gripAt(CLOSE.end + 0.1);
    const shape = gripShape(CLOSE.end + 0.1);
    /** Length and direction of the last bone as they appear in the picture. */
    const lastBones = fingers.map(({ name, joints, radii }) => {
      const [from, to] = [toScreen(joints.at(-2)!), toScreen(joints.at(-1)!)];
      return { name, length: Math.hypot(to.x - from.x, to.y - from.y), width: 2 * radii.at(-1)! * VIEW.scale, angle: (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI };
    });

    it('shows the last bone of every finger, not only its end', () => {
      for (const { name, length, width } of lastBones) expect(length / width, name).toBeGreaterThan(0.7);
    });

    it('keeps the fingertips nearly parallel', () => {
      const angles = lastBones.map(({ angle }) => angle);
      expect(Math.max(...angles) - Math.min(...angles)).toBeLessThan(12);
    });

    it('shows every nail as a plate, not from its edge', () => {
      for (const { id, d } of shape.nails) {
        const [xs, ys] = [placesOf(d).map(({ x }) => x), placesOf(d).map(({ y }) => y)];
        expect((Math.max(...xs) - Math.min(...xs)) / (Math.max(...ys) - Math.min(...ys)), id).toBeGreaterThan(0.8);
      }
    });

    it('gives no finger a waist', () => {
      for (const { name, layers } of shape.tips) {
        const outline = placesOf(layers.outline);
        expect(areaOf(outline) / areaOf(bandAround(outline)), name).toBeGreaterThan(0.96);
      }
    });

    it('keeps the little finger the shortest and thinnest', () => {
      const sizes = fingers.map(({ joints, radii }) => ({ length: joints.slice(1).reduce((sum, joint, index) => sum + Math.hypot(...joint.map((value, axis) => value - joints[index]![axis]!)), 0), radius: radii.at(-1)! }));
      const little = sizes.pop()!;
      for (const { length, radius } of sizes) {
        expect(little.length).toBeLessThan(length);
        expect(little.radius).toBeLessThan(radius);
      }
    });
  });
});
