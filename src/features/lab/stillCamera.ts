/**
 * The camera of an experiment. It keeps one view, because the visitor compares settings, and sways a little so that the
 * picture stays alive. The clock of an experiment never ends, so the sway comes back instead of drifting on.
 */
import { createCameraPath, type CameraPose, type Shot } from '../lessons/stage3d/cameraPath.ts';

/** Creates the camera for one view. `taken` is the share of the picture's width that a panel on the right covers. */
export function createStill(shot: Shot, taken = 0): (time: number, aspect: number) => CameraPose {
  const path = createCameraPath([{ id: 'still', seconds: 1 }], { still: shot });
  return (time, aspect) => {
    const pose = path(time, aspect * (1 - taken));
    return {
      ...pose,
      azimuth: pose.azimuth + 0.05 * Math.sin(time * 0.21),
      elevation: pose.elevation + 0.02 * Math.sin(time * 0.17 + 1),
      ...(taken > 0 && { aside: taken / 2 }),
    };
  };
}
