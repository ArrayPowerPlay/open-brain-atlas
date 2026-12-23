/**
 * Tests for the illustrated signal paths of the glowing brain.
 */
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { LAYERS, REGIONS, type RegionId } from '../../../data/regions/index.ts';
import { createSignalPaths, strengthOf, type SignalPath } from './signalPaths.ts';

/** Two points per half for every region, somewhere inside a brain-sized box. */
const anchors = new Map<RegionId, Vector3[]>(
  REGIONS.map(({ id }, index) => {
    const place = (side: number, shift: number) => new Vector3(side * (0.2 + shift), index / 25 - 0.4, 0.8 - index / 12);
    return [id, [place(1, 0), place(1, 0.2), place(-1, 0), place(-1, 0.2)]];
  }),
);
const paths = createSignalPaths(anchors);
const between = (from: RegionId, to: RegionId) => paths.filter((path) => path.from === from && path.to === to);
const some = (list: SignalPath[]) => list[0] ?? expect.unreachable();

describe('createSignalPaths', () => {
  it('is the same every time', () => {
    expect(createSignalPaths(anchors)).toEqual(paths);
  });

  it('starts and ends at the regions it names, in either direction', () => {
    for (const { from, to, points } of paths) {
      const ends = [points[0], points[3]];
      for (const id of [from, to]) {
        expect(ends.some((end) => anchors.get(id)?.some((anchor) => anchor.equals(end)))).toBe(true);
      }
    }
  });

  it('reaches every region but the fluid-filled ventricles and the corpus callosum, which paths only cross', () => {
    const reached = new Set(paths.flatMap(({ from, to }) => [from, to]));
    const missing = REGIONS.map(({ id }) => id).filter((id) => !reached.has(id));
    expect(missing.sort()).toEqual(['corpus-callosum', 'ventricles']);
  });

  it('shows a whole network even when only the first third is drawn', () => {
    const joined = new Set(paths.slice(0, Math.ceil(paths.length * 0.35)).map(({ from, to }) => `${from} ${to}`));
    expect(joined.size).toBe(new Set(paths.map(({ from, to }) => `${from} ${to}`)).size);
  });

  it('crosses to the other half only between the same regions', () => {
    for (const { from, to, points } of paths) expect(points[0].x * points[3].x < 0).toBe(from === to);
  });

  it('leaves out regions without a place', () => {
    const few = new Map([...anchors].filter(([id]) => id !== 'thalamus'));
    expect(createSignalPaths(few).some(({ from, to }) => [from, to].includes('thalamus'))).toBe(false);
  });
});

describe('strengthOf', () => {
  const long = some(between('prefrontal-cortex', 'parietal-lobe'));
  const deep = some(between('basal-ganglia', 'thalamus'));
  const low = some(between('pons', 'medulla'));

  it('shows all paths as long as the white matter is there', () => {
    for (const level of [0, 1]) for (const path of paths) expect(strengthOf(path, LAYERS.slice(level), null)).toBe(1);
  });

  it('drops paths whose ends were peeled off', () => {
    expect([long, deep, low].map((path) => strengthOf(path, LAYERS.slice(2), null))).toEqual([0, 1, 1]);
    expect([long, deep, low].map((path) => strengthOf(path, LAYERS.slice(3), null))).toEqual([0, 0, 1]);
  });

  it('lets the paths of the chosen region stand out, including those of its parts', () => {
    const motor = some(between('motor-cortex', 'medulla'));
    expect(strengthOf(motor, LAYERS, 'motor-cortex')).toBe(1);
    expect(strengthOf(motor, LAYERS, 'frontal-lobe')).toBe(1);
    expect(strengthOf(motor, LAYERS, 'hippocampus')).toBeLessThan(0.5);
    expect(strengthOf(motor, LAYERS, 'hippocampus')).toBeGreaterThan(0);
  });
});
