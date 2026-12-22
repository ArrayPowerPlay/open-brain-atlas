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
 * Returns the pose a share `t` (0–1) of the way between two poses. The camera moves on an arc around
 * the point it looks at, the short way round, so it never cuts through the brain or tips over.
 */
export function interpolatePose(from: CameraPose, to: CameraPose, t: number): CameraPose {
  const target = new Vector3().lerpVectors(from.target, to.target, t);
  const start = new Spherical().setFromVector3(new Vector3().subVectors(from.position, from.target));
  const end = new Spherical().setFromVector3(new Vector3().subVectors(to.position, to.target));
  const turn = MathUtils.euclideanModulo(end.theta - start.theta + Math.PI, 2 * Math.PI) - Math.PI;
  const offset = new Spherical(
    MathUtils.lerp(start.radius, end.radius, t),
    MathUtils.lerp(start.phi, end.phi, t),
    start.theta + turn * t,
  );
  return { target, position: new Vector3().setFromSpherical(offset).add(target) };
}
