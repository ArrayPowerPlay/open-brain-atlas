/**
 * Tests for camera positions: framing, limits and flights that never pass through the brain.
 */
import { PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { REGIONS } from '../../../data/regions/index.ts';
import { clampTarget, fitDistance, fitPoints, interpolatePose, MIN_DISTANCE, type CameraPose } from './cameraMath.ts';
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

describe('fitPoints', () => {
  const FIELD_OF_VIEW = 28;
  /** An egg about as large as the brain, as points on its surface. */
  const egg = Array.from({ length: 600 }, (_, index) => {
    const height = 1 - (2 * index) / 599;
    const ring = Math.sqrt(1 - height * height);
    const angle = index * 2.4;
    return new Vector3(0.75 * ring * Math.cos(angle), 0.78 * height, ring * Math.sin(angle));
  });
  /** The free areas beside the panel of two desktops, and above the sheet of a phone. */
  const frames = [
    { size: { width: 1440, height: 836 }, inset: { top: 0, right: 448, bottom: 96, left: 0 } },
    { size: { width: 1366, height: 586 }, inset: { top: 0, right: 430, bottom: 96, left: 0 } },
    { size: { width: 390, height: 728 }, inset: { top: 60, right: 0, bottom: 350, left: 0 } },
  ];

  /** Returns where points appear, in pixels from the middle of the free area. */
  function project(points: readonly Vector3[], { target, position }: CameraPose, { width, height }: (typeof frames)[0]['size']) {
    const camera = new PerspectiveCamera(FIELD_OF_VIEW, width / height, 0.1, 60);
    camera.position.copy(position);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    return points.map((point) => {
      const { x, y } = point.clone().project(camera);
      return { x: (x * width) / 2, y: (-y * height) / 2 };
    });
  }

  const views = REGIONS.map(({ id }) => [id, REGION_VIEWS[id].direction] as const);
  it.each(views)('shows the whole brain for %s, as large as the free area allows', (_, direction) => {
    for (const { size, inset } of frames) {
      const half = { x: (size.width - inset.left - inset.right) / 2, y: (size.height - inset.top - inset.bottom) / 2 };
      for (const lean of [new Vector3(0, 0, 0), new Vector3(0, -0.6, -0.4), new Vector3(0.5, 0.3, 0.8)]) {
        const found = fitPoints(egg, lean, direction, FIELD_OF_VIEW, size, inset);
        // The camera controls limit the target; the limit must not move the brain out of the picture.
        expect(clampTarget(found.target.clone()).distanceTo(found.target)).toBeLessThan(1e-9);
        const places = project(egg, found, size);
        const used = {
          x: Math.max(...places.map(({ x }) => Math.abs(x))) / half.x,
          y: Math.max(...places.map(({ y }) => Math.abs(y))) / half.y,
        };
        expect(used.x).toBeLessThan(1);
        expect(used.y).toBeLessThan(1);
        expect(Math.max(used.x, used.y)).toBeGreaterThan(0.85);
      }
    }
  });

  it('moves the region towards the middle, as far as there is room', () => {
    const [frame] = frames;
    if (!frame) throw new Error('No frame');
    const region = new Vector3(0, 0, 0.8);
    const offsetOf = (lean: Vector3) => {
      const pose = fitPoints(egg, lean, [0.8, 0.05, -1], FIELD_OF_VIEW, frame.size, frame.inset);
      return Math.abs(project([region], pose, frame.size)[0]?.x ?? 0);
    };
    expect(offsetOf(region)).toBeLessThan(offsetOf(new Vector3()) - 20);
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
