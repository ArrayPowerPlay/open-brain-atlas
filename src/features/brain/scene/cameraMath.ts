/**
 * Camera geometry: framing a region inside the free part of the screen, limits, and smooth flights.
 * Distances are in model units; the brain is 2 units long and centred on the origin.
 */
import { MathUtils, Spherical, Vector3 } from 'three';

/** Where the camera is and what it looks at. */
export interface CameraPose {
  position: Vector3;
  target: Vector3;
}

/** Width and height in CSS pixels. */
export interface Size {
  width: number;
  height: number;
}

/** Parts of the canvas covered by panels, in CSS pixels. The brain is centred in what is left. */
export interface Inset {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** Room between the brain and the edges of the free area: a share of its smaller side, and the most in pixels. */
const FRAME_MARGIN = { share: 0.045, most: 32 };

/** How far the picture follows the wanted point, from 0 (stay centred) to 1 (as far as there is room). */
const LEAN = 0.7;

/** Closest zoom. Together with the target limit it keeps the camera outside the brain. */
export const MIN_DISTANCE = 1.6;

/** How far from the centre of the brain the camera may aim. */
const MAX_TARGET_OFFSET = 0.45;

/** Limits a point the camera looks at to the middle of the brain. Changes and returns the same vector. */
export function clampTarget(target: Vector3): Vector3 {
  return target.clampLength(0, MAX_TARGET_OFFSET);
}

/** Returns the distance at which a sphere of the given radius just fits the free part of the screen. */
export function fitDistance(radius: number, fovDegrees: number, size: Size, inset: Inset): number {
  const freeWidth = Math.max(size.width - inset.left - inset.right, 1);
  const freeHeight = Math.max(size.height - inset.top - inset.bottom, 1);
  const halfAngle = Math.atan(
    (Math.tan(MathUtils.degToRad(fovDegrees / 2)) * Math.min(freeWidth, freeHeight)) / Math.max(size.height, 1),
  );
  return Math.max(radius / Math.sin(halfAngle), MIN_DISTANCE);
}

/**
 * Returns the closest pose from which all points fit into the free part of the screen, seen from `direction`. Points
 * near the camera appear larger, so this is exact where a sphere around them would waste room or cut something off.
 * Where room is left over, the picture moves so that `lean` comes nearer to the middle.
 */
export function fitPoints(
  points: readonly Vector3[],
  lean: Vector3,
  direction: readonly [number, number, number],
  fovDegrees: number,
  size: Size,
  inset: Inset,
): CameraPose {
  const back = new Vector3(...direction).normalize();
  const right = new Vector3(0, 1, 0).cross(back).normalize();
  const up = new Vector3().crossVectors(back, right);
  const free = {
    width: Math.max(size.width - inset.left - inset.right, 1),
    height: Math.max(size.height - inset.top - inset.bottom, 1),
  };
  const margin = Math.min(Math.min(free.width, free.height) * FRAME_MARGIN.share, FRAME_MARGIN.most);
  const pixel = Math.tan(MathUtils.degToRad(fovDegrees / 2)) / (Math.max(size.height, 1) / 2);

  /** Finds the limits along one axis of the screen. `slope` is half the free angle on that axis. */
  const measure = (axis: Vector3, slope: number) => {
    let low = Infinity;
    let high = -Infinity;
    for (const point of points) {
      const along = point.dot(axis);
      const depth = point.dot(back) * slope;
      low = Math.min(low, along - depth);
      high = Math.max(high, along + depth);
    }
    return { axis, slope, low, high, distance: (high - low) / (2 * slope) };
  };
  const horizontal = measure(right, (free.width / 2 - margin) * pixel);
  const vertical = measure(up, (free.height / 2 - margin) * pixel);
  const distance = Math.max(horizontal.distance, vertical.distance, MIN_DISTANCE);

  const target = new Vector3();
  for (const { axis, slope, low, high } of [horizontal, vertical]) {
    const middle = (low + high) / 2;
    // From this distance the camera may move this far to either side before something is cut off.
    const room = Math.max(distance * slope - (high - low) / 2, 0);
    target.addScaledVector(axis, middle + MathUtils.clamp((lean.dot(axis) - middle) * LEAN, -room, room));
  }
  clampTarget(target);
  return { target, position: target.clone().addScaledVector(back, distance) };
}

/** Used again in every frame, so that flying leaves nothing behind for the browser to clean up. */
const scratch = { offset: new Vector3(), start: new Spherical(), end: new Spherical() };

/**
 * Returns the pose a share `t` (0–1) of the way between two poses. The camera moves on an arc around
 * the point it looks at, the short way round, so it never cuts through the brain or tips over. The result is written
 * into `result`, which must not be one of the two poses.
 */
export function interpolatePose(
  from: CameraPose,
  to: CameraPose,
  t: number,
  result: CameraPose = { position: new Vector3(), target: new Vector3() },
): CameraPose {
  const start = scratch.start.setFromVector3(scratch.offset.subVectors(from.position, from.target));
  const end = scratch.end.setFromVector3(scratch.offset.subVectors(to.position, to.target));
  const turn = MathUtils.euclideanModulo(end.theta - start.theta + Math.PI, 2 * Math.PI) - Math.PI;
  start.set(MathUtils.lerp(start.radius, end.radius, t), MathUtils.lerp(start.phi, end.phi, t), start.theta + turn * t);
  result.target.lerpVectors(from.target, to.target, t);
  result.position.setFromSpherical(start).add(result.target);
  return result;
}
