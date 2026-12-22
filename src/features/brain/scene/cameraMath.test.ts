/**
 * Tests for camera positions: framing, limits and flights that never pass through the brain.
 */
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { REGIONS } from '../../../data/regions/index.ts';
import { clampTarget, fitDistance, interpolatePose, MIN_DISTANCE, type CameraPose } from './cameraMath.ts';
import { HOME_DIRECTION, REGION_VIEWS } from './regionViews.ts';

/** Radius around the origin that holds the whole model. */
const BRAIN_RADIUS = 1.05;

/** Builds a pose that looks at `target` from a direction. */
function pose(direction: readonly [number, number, number], distance: number, target = new Vector3()): CameraPose {
  return { target, position: new Vector3(...direction).normalize().multiplyScalar(distance).add(target) };
}

describe('fitDistance', () => {
  const screen = { width: 1000, height: 1000 };

  it('moves back when the free area gets smaller', () => {
    const full = fitDistance(1, 30, screen, { top: 0, right: 0, bottom: 0, left: 0 });
    const besidePanel = fitDistance(1, 30, screen, { top: 0, right: 400, bottom: 0, left: 0 });
    const aboveSheet = fitDistance(1, 30, screen, { top: 0, right: 0, bottom: 500, left: 0 });
    expect(besidePanel).toBeGreaterThan(full);
    expect(aboveSheet).toBeGreaterThan(besidePanel);
  });

  it('never comes closer than the zoom limit', () => {
    expect(fitDistance(0.01, 30, screen, { top: 0, right: 0, bottom: 0, left: 0 })).toBe(MIN_DISTANCE);
  });
});

describe('camera limits', () => {
  it('keeps the camera outside the brain at the closest zoom, wherever it is panned', () => {
    const target = clampTarget(new Vector3(3, -4, 5));
    expect(MIN_DISTANCE - target.length()).toBeGreaterThan(BRAIN_RADIUS);
  });
});

describe('interpolatePose', () => {
  const home = pose(HOME_DIRECTION, 5);

  it('starts and ends exactly at the two poses', () => {
    const to = pose([0, -1, 0.1], 3, new Vector3(0, -0.2, 0));
    for (const [t, expected] of [[0, home], [1, to]] as const) {
      const result = interpolatePose(home, to, t);
      expect(result.position.distanceTo(expected.position)).toBeLessThan(1e-6);
      expect(result.target.distanceTo(expected.target)).toBeLessThan(1e-6);
    }
  });

  it('flies around the brain between any two regions, not through it', () => {
    const poses = Object.values(REGION_VIEWS).map(({ direction }) => pose(direction, MIN_DISTANCE, clampTarget(new Vector3(0, -1, -1))));
    for (const from of poses) {
      for (const to of poses) {
        for (let t = 0; t <= 1; t += 0.1) {
          expect(interpolatePose(from, to, t).position.length()).toBeGreaterThan(BRAIN_RADIUS);
        }
      }
    }
  });
});

describe('REGION_VIEWS', () => {
  it('has a camera direction for every region', () => {
    expect(Object.keys(REGION_VIEWS).sort()).toEqual(REGIONS.map((region) => region.id).sort());
  });
});
