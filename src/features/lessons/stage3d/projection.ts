/**
 * Puts a Three.js camera at a pose and finds where a place of the scene appears in the picture. Drawing and tests share
 * these functions, so a test sees exactly the picture that the visitor sees.
 */
import { PerspectiveCamera, Vector3 } from 'three';
import { cameraPosition, FIELD_OF_VIEW, type CameraPose, type Spot } from './cameraPath.ts';

/** Creates the camera of a 3D stage. */
export const createCamera = () => new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.5, 140);

/** Moves the camera to a pose. `aspect` is the picture's width divided by its height. */
export function placeCamera(camera: PerspectiveCamera, pose: CameraPose, aspect: number) {
  camera.aspect = aspect;
  camera.position.set(...cameraPosition(pose));
  camera.lookAt(...pose.look);
  if (pose.aside) camera.setViewOffset(aspect, 1, pose.aside * aspect, 0, aspect, 1);
  else if (camera.view?.enabled) camera.clearViewOffset();
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}

const point = new Vector3();

/** Returns where a place appears, in pixels from the top left. Places behind the camera end up outside the picture. */
export function project(spot: Spot, camera: PerspectiveCamera, size: { width: number; height: number }): { x: number; y: number } {
  point.set(...spot).project(camera);
  if (point.z > 1) return { x: -1, y: -1 };
  return { x: ((point.x + 1) / 2) * size.width, y: ((1 - point.y) / 2) * size.height };
}
