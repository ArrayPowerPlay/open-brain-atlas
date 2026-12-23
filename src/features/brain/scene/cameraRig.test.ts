/**
 * Tests for the camera's glide after a drag, with real orbit controls on an element without a picture.
 */
import { PerspectiveCamera, Vector3 } from 'three';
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

/** Shots of the whole brain from two sides. */
const FRONT = { center: new Vector3(), radius: 1, direction: [0, 0.2, 1] } as const;
const SIDE = { center: new Vector3(), radius: 1, direction: [1, 0.4, 0.1] } as const;
const BACK = { center: new Vector3(), radius: 1, direction: [0.3, 0.1, -1] } as const;

/** Flies through some shots, each started at a time in seconds, and returns the place of the camera in every frame. */
function fly(shots: readonly { at: number; shot: typeof FRONT | typeof SIDE | typeof BACK }[], seconds: number, framesPerSecond: number) {
  const element = document.createElement('div');
  const camera = new PerspectiveCamera(28, 1);
  const rig = new CameraRig(camera, element, vi.fn(), vi.fn());
  rig.setFrame({ width: 500, height: 500 }, { top: 0, right: 0, bottom: 0, left: 0 });
  rig.show(FRONT);
  rig.tick(1 / 60);
  const waiting = [...shots];
  const places = [camera.position.clone()];
  for (let frame = 0; frame < seconds * framesPerSecond; frame += 1) {
    while (waiting[0] && waiting[0].at <= frame / framesPerSecond + 1e-9) rig.show(waiting.shift()?.shot ?? FRONT);
    rig.tick(1 / framesPerSecond);
    places.push(camera.position.clone());
  }
  rig.dispose();
  return places;
}

/** Returns the largest change of velocity between two frames, in units per second. */
function largestKick(places: Vector3[], framesPerSecond: number): number {
  const velocities = places.slice(1).map((place, index) => place.clone().sub(places[index] ?? place).multiplyScalar(framesPerSecond));
  return Math.max(...velocities.slice(1).map((velocity, index) => velocity.distanceTo(velocities[index] ?? velocity)));
}

it('is at the same place at the same time at any frame rate', () => {
  const at60 = fly([{ at: 0, shot: SIDE }], 0.5, 60).at(-1) ?? new Vector3();
  for (const rate of [4, 20, 144]) expect(fly([{ at: 0, shot: SIDE }], 0.5, rate).at(-1)?.distanceTo(at60)).toBeLessThan(0.02);
});

it('starts, stops and changes its mind without a jerk', () => {
  // At 240 frames per second, a smooth flight changes its velocity only a little from frame to frame.
  const smooth = largestKick(fly([{ at: 0, shot: SIDE }], 1.5, 240), 240);
  const turned = largestKick(fly([{ at: 0, shot: SIDE }, { at: 0.5, shot: BACK }, { at: 0.8, shot: FRONT }], 2.5, 240), 240);
  expect(smooth).toBeLessThan(0.5);
  // Its top speed is about 10 units per second. Stopping dead before the new flight would be a kick of that size.
  expect(turned).toBeLessThan(1);
});

it('reaches the last shot exactly, also after a change of mind', () => {
  const straight = fly([{ at: 0, shot: BACK }], 2, 60).at(-1) ?? new Vector3();
  const turned = fly([{ at: 0, shot: SIDE }, { at: 0.5, shot: BACK }], 2, 60).at(-1);
  expect(turned?.distanceTo(straight)).toBeLessThan(1e-3);
});
