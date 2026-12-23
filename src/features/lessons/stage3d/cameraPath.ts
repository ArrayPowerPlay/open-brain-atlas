/**
 * Where the camera is. The flight through the steps of a scene is a pure function of time, so dragging the timeline
 * or changing the speed can never make it jump. Turning and zooming by hand work on the same kind of pose.
 * Knows nothing about Three.js.
 */
import { ease, clamp01, mix } from '../drawing/motion.ts';

/** A place in the scene: x to the right, y up, z towards the viewer. */
export type Spot = readonly [x: number, y: number, z: number];

/** What the camera shows during one step. */
export interface Shot {
  /** The place in the middle of the picture. */
  look: Spot;
  /** Angle around the vertical axis in radians. 0 looks from the front, positive values from the right. */
  azimuth: number;
  /** Angle above the horizon in radians. */
  elevation: number;
  /** Size of what must fit into the picture, whatever its proportions. */
  width: number;
  height: number;
  /** Slow turn while the step lasts, in radians per second. */
  drift?: number;
}

export interface CameraPose {
  look: Spot;
  azimuth: number;
  elevation: number;
  distance: number;
  /** Moves the picture to the left, as a share of its width, to make room for something on the right. */
  aside?: number;
}

/** Vertical field of view in degrees. */
export const FIELD_OF_VIEW = 30;
/** How long the camera takes from the shot of one step to that of the next. */
export const FLIGHT_SECONDS = 2;
/** Nearest and farthest distance that zooming allows. */
export const ZOOM_LIMITS = { near: 4, far: 52 };
/** Steepest view from above or below. */
const STEEPEST = 1.35;

/** Returns the distance from which an area fits into a picture. `aspect` is width divided by height. */
function fit({ width, height }: Shot, aspect: number): number {
  return Math.max(height, width / aspect) / 2 / Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
}

/** Returns the pose that lies the given share of the way between two poses. */
function between(from: CameraPose, to: CameraPose, share: number): CameraPose {
  return {
    look: [0, 1, 2].map((axis) => mix(from.look[axis]!, to.look[axis]!, share)) as unknown as Spot,
    azimuth: mix(from.azimuth, to.azimuth, share),
    elevation: mix(from.elevation, to.elevation, share),
    // In equal ratios, so that coming closer looks even.
    distance: from.distance * (to.distance / from.distance) ** share,
    ...(to.aside !== undefined && { aside: mix(from.aside ?? 0, to.aside, share) }),
  };
}

/** Creates the camera's flight from one shot per step. The result takes the scene time and the picture's proportions. */
export function createCameraPath<Id extends string>(
  phases: readonly { id: Id; seconds: number }[],
  shots: Readonly<Record<Id, Shot>>,
): (time: number, aspect: number) => CameraPose {
  let next = 0;
  const steps = phases.map(({ id, seconds }) => {
    const start = next;
    next += seconds;
    return { start, shot: shots[id] };
  });
  /** Returns the pose of a step's own shot, which keeps drifting before and after the step. */
  const poseOf = ({ start, shot }: (typeof steps)[number], time: number, aspect: number): CameraPose => ({
    look: shot.look,
    azimuth: shot.azimuth + (shot.drift ?? 0) * (time - start),
    elevation: shot.elevation,
    distance: fit(shot, aspect),
  });
  return (time, aspect) => {
    const index = Math.max(0, steps.findLastIndex(({ start }) => time >= start));
    const current = steps[index]!;
    const previous = steps[index - 1];
    const pose = poseOf(current, time, aspect);
    const share = clamp01((time - current.start) / FLIGHT_SECONDS);
    return previous && share < 1 ? between(poseOf(previous, time, aspect), pose, ease(share)) : pose;
  };
}

/** Returns where the camera stands. */
export function cameraPosition({ look, azimuth, elevation, distance }: CameraPose): Spot {
  const flat = Math.cos(elevation) * distance;
  return [look[0] + Math.sin(azimuth) * flat, look[1] + Math.sin(elevation) * distance, look[2] + Math.cos(azimuth) * flat];
}

/** Turns the camera around the place it looks at. */
export const turn = (pose: CameraPose, azimuth: number, elevation: number): CameraPose => ({
  ...pose,
  azimuth: pose.azimuth + azimuth,
  elevation: Math.min(STEEPEST, Math.max(-STEEPEST, pose.elevation + elevation)),
});

/** Moves the camera closer (factor below 1) or farther away. */
export const zoom = (pose: CameraPose, factor: number): CameraPose => ({
  ...pose,
  distance: Math.min(ZOOM_LIMITS.far, Math.max(ZOOM_LIMITS.near, pose.distance * factor)),
});

/** Returns a pose on the way from the visitor's own view back to the scene, turning the short way round. */
export function easeBack(from: CameraPose, to: CameraPose, share: number): CameraPose {
  const round = Math.PI * 2;
  const azimuth = from.azimuth - Math.round((from.azimuth - to.azimuth) / round) * round;
  return between({ ...from, azimuth }, to, ease(clamp01(share)));
}
