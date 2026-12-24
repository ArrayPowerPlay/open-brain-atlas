/**
 * A joint: bends everything on one side of a place around it, softly, as skin and nerves follow an elbow. The graphics
 * card does the same sum (see BEND in glowMaterials.ts), so shapes stay as they are in memory and cost nothing to move;
 * the function here tells labels and tests where a place has gone.
 */
import { Vector2, Vector4, type IUniform } from 'three';
import { clamp01, ease } from '../drawing/motion.ts';
import type { Spot } from './cameraPath.ts';

/** A joint that turns around the z axis. */
export interface Joint {
  at: Spot;
  /** Direction from the joint into the part that moves, of length 1. */
  towards: readonly [x: number, y: number];
  /** Distance from the joint, on both sides, over which the turn builds up. */
  soft: number;
}

/** The joint as the shaders see it: place, angle and softness, and the direction of the moving part. */
export interface BendLights {
  bend: IUniform<Vector4>;
  bendTowards: IUniform<Vector2>;
}

/** Creates the shader's view of a joint that is not bent yet. */
export const createBend = ({ at, towards, soft }: Joint): BendLights => ({
  bend: { value: new Vector4(at[0], at[1], 0, soft) },
  bendTowards: { value: new Vector2(...towards) },
});

/** Turns the joint to an angle in radians. */
export function setBend({ bend }: BendLights, angle: number) {
  bend.value.z = angle;
}

/** Returns where a place goes when the joint turns by an angle. */
export function bendSpot({ at, towards, soft }: Joint, [x, y, z]: Spot, angle: number): Spot {
  const [dx, dy] = [x - at[0], y - at[1]];
  const turn = angle * ease(clamp01((dx * towards[0] + dy * towards[1]) / (2 * soft) + 0.5));
  if (turn === 0) return [x, y, z];
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  return [at[0] + dx * cos - dy * sin, at[1] + dx * sin + dy * cos, z];
}
