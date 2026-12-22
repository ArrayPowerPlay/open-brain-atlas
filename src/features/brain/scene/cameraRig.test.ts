/**
 * Tests for the camera's glide after a drag, with real orbit controls on an element without a picture.
 */
import { PerspectiveCamera } from 'three';
import { expect, it, vi } from 'vitest';
import { CameraRig } from './cameraRig.ts';

/**
 * Turns the camera with a short drag and lets it glide for `seconds` at a frame rate. Returns the direction it ends
 * up in, as an angle around the brain, and after how many seconds a frame first showed no more movement.
 */
function glide(framesPerSecond: number, seconds: number) {
  const element = document.createElement('div');
  Object.defineProperty(element, 'clientHeight', { value: 500 });
  element.setPointerCapture = vi.fn();
  element.releasePointerCapture = vi.fn();
  document.body.append(element);
  const camera = new PerspectiveCamera(28, 1);
  camera.position.set(0, 0, 5);
  const rig = new CameraRig(camera, element, vi.fn(), vi.fn());
  rig.tick(1 / 60);

  /** Sends a mouse event at a horizontal position. */
  const send = (type: string, clientX: number) =>
    element.dispatchEvent(
      new PointerEvent(type, { pointerId: 1, pointerType: 'mouse', button: 0, clientX, clientY: 0, bubbles: true }),
    );
  send('pointerdown', 0);
  send('pointermove', 100);
  send('pointerup', 100);

  let stopped = Infinity;
  for (let frame = 1; frame <= framesPerSecond * seconds; frame += 1) {
    if (!rig.tick(1 / framesPerSecond)) stopped = Math.min(stopped, frame / framesPerSecond);
  }
  rig.dispose();
  element.remove();
  return { angle: Math.atan2(camera.position.x, camera.position.z), stopped };
}

it('glides equally far and long on slow and fast devices', () => {
  const fast = glide(60, 0.25);
  expect(Math.abs(fast.angle)).toBeGreaterThan(0.5);
  expect(glide(4, 0.25).angle).toBeCloseTo(fast.angle, 3);
  expect(glide(4, 2).angle).toBeCloseTo(glide(60, 2).angle, 3);
});

it('reports the glide as movement until it has ended, after about a second', () => {
  for (const framesPerSecond of [4, 15, 60]) {
    const { stopped } = glide(framesPerSecond, 5);
    expect(stopped, `${framesPerSecond}`).toBeGreaterThan(0.5);
    expect(stopped, `${framesPerSecond}`).toBeLessThan(2);
  }
});
