/**
 * Tests for the camera: its flight through the steps of a scene, and what dragging and zooming do to it.
 */
import { describe, expect, it } from 'vitest';
import { cameraPosition, createCameraPath, easeBack, FLIGHT_SECONDS, turn, zoom, ZOOM_LIMITS, type CameraPose } from './cameraPath.ts';

const phases = [
  { id: 'all', seconds: 5 },
  { id: 'near', seconds: 4 },
] as const;
const path = createCameraPath(phases, {
  all: { look: [4, 0, 0], azimuth: 0, elevation: 0.1, width: 20, height: 8, drift: 0.02 },
  near: { look: [0, 0, 0], azimuth: 0.6, elevation: 0.3, width: 5, height: 4 },
});

/** Returns the largest difference between two poses in any value. */
const difference = (a: CameraPose, b: CameraPose) =>
  Math.max(
    ...a.look.map((value, axis) => Math.abs(value - b.look[axis]!)),
    Math.abs(a.azimuth - b.azimuth),
    Math.abs(a.elevation - b.elevation),
    Math.abs(a.distance - b.distance),
  );

describe('createCameraPath', () => {
  it('never jumps, whatever the moment', () => {
    for (let step = 0; step < 900; step += 1) {
      expect(difference(path(step / 100, 2), path((step + 1) / 100, 2))).toBeLessThan(0.35);
    }
  });

  it('gives the same pose for the same moment, in any order', () => {
    const forward = [0, 3, 5.5, 8].map((time) => path(time, 2));
    const backward = [8, 5.5, 3, 0].map((time) => path(time, 2)).reverse();
    expect(backward).toEqual(forward);
  });

  it('has arrived at the shot of a step once the flight is over', () => {
    const pose = path(5 + FLIGHT_SECONDS + 0.01, 2);
    expect(pose.look).toEqual([0, 0, 0]);
    expect(pose.azimuth).toBeCloseTo(0.6);
  });

  it('steps back on a narrow picture, so that the whole width still fits', () => {
    expect(path(2, 1).distance).toBeGreaterThan(path(2, 2).distance * 1.8);
  });
});

describe('free view', () => {
  const pose = path(2, 2);

  it('turns around the same spot at the same distance, and cannot tip over', () => {
    const turned = turn(pose, 0.5, 9);
    expect([turned.look, turned.distance]).toEqual([pose.look, pose.distance]);
    expect(turned.elevation).toBeLessThan(Math.PI / 2);
    const [x, y, z] = cameraPosition(turned);
    expect(Math.hypot(x - pose.look[0], y - pose.look[1], z - pose.look[2])).toBeCloseTo(pose.distance);
  });

  it('zooms within limits', () => {
    expect(zoom(pose, 0.8).distance).toBeCloseTo(pose.distance * 0.8);
    expect(zoom(pose, 0.0001).distance).toBe(ZOOM_LIMITS.near);
    expect(zoom(pose, 1000).distance).toBe(ZOOM_LIMITS.far);
  });

  it('returns to the scene the short way round', () => {
    const away = turn(pose, Math.PI * 2 - 0.2, 0);
    expect(easeBack(away, pose, 0).azimuth - pose.azimuth).toBeCloseTo(-0.2);
    expect(difference(easeBack(away, pose, 1), pose)).toBeCloseTo(0);
  });
});
