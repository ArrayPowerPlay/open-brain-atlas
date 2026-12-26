/**
 * Tests for the animation clock, driven by a fake frame scheduler so that time is exact.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createClock, MAX_FRAME_SECONDS, type FrameScheduler } from './clock.ts';

/** A stand-in for requestAnimationFrame whose time only moves when the test says so. */
function createFakeFrames() {
  let now = 1000;
  let pending: ((time: number) => void) | undefined;
  const scheduler: FrameScheduler = {
    request: (callback) => {
      pending = callback;
      return 1;
    },
    cancel: () => (pending = undefined),
  };
  /** Runs one frame, `milliseconds` after the previous one. */
  const frame = (milliseconds: number) => {
    now += milliseconds;
    const callback = pending;
    pending = undefined;
    callback?.(now);
  };
  return {
    scheduler,
    frame,
    /** Runs 50 ms frames for the given number of seconds. */
    run: (seconds: number) => {
      for (let step = 0; step < Math.round(seconds * 20); step += 1) frame(50);
    },
    isIdle: () => pending === undefined,
  };
}

let frames: ReturnType<typeof createFakeFrames>;

/** Creates a 10-second clock on fake frames and starts it, past its first (zero-length) frame. */
function startClock(options: Partial<Parameters<typeof createClock>[0]> = {}) {
  const clock = createClock({ duration: 10, scheduler: frames.scheduler, ...options });
  clock.play();
  frames.frame(0);
  return clock;
}

beforeEach(() => {
  frames = createFakeFrames();
});

describe('createClock', () => {
  it('starts paused at zero and at normal speed, without asking for frames', () => {
    const clock = createClock({ duration: 10, scheduler: frames.scheduler });
    expect([clock.getTime(), clock.isPlaying(), clock.getSpeed()]).toEqual([0, false, 1]);
    expect(frames.isIdle()).toBe(true);
  });

  it('advances in real time at speed 1', () => {
    const clock = startClock();
    frames.run(3);
    expect(clock.getTime()).toBeCloseTo(3);
  });

  it('does not move at the moment the speed changes, and then continues at the new speed', () => {
    const clock = startClock();
    frames.run(4);
    clock.setSpeed(0.5);
    expect(clock.getTime()).toBeCloseTo(4);
    expect(clock.isPlaying()).toBe(true);
    frames.run(1);
    expect(clock.getTime()).toBeCloseTo(4.5);
    clock.setSpeed(2);
    expect(clock.getTime()).toBeCloseTo(4.5);
    expect(clock.isPlaying()).toBe(true);
    frames.run(1.5);
    expect(clock.getTime()).toBeCloseTo(7.5);
    clock.setSpeed(1);
    expect(clock.getTime()).toBeCloseTo(7.5);
    frames.run(1);
    expect(clock.getTime()).toBeCloseTo(8.5);
  });

  it.each([
    [0, 0.5],
    [0.5, 0.5],
    [1.25, 1.25],
    [2, 2],
    [7, 2],
    [Number.NaN, 1],
  ])('turns a requested speed of %s into %s', (requested, actual) => {
    const clock = startClock();
    clock.setSpeed(requested);
    expect(clock.getSpeed()).toBe(actual);
  });

  it('stops exactly at the end at double speed, too', () => {
    const clock = startClock({ speed: 2 });
    frames.run(4.5);
    expect(clock.getTime()).toBeCloseTo(9);
    frames.frame(MAX_FRAME_SECONDS * 1000);
    frames.frame(MAX_FRAME_SECONDS * 1000);
    expect([clock.getTime(), clock.isPlaying()]).toEqual([10, false]);
  });

  it('keeps its place while paused, however long that takes', () => {
    const clock = startClock();
    frames.run(2);
    clock.pause();
    expect(frames.isIdle()).toBe(true);
    frames.frame(60_000);
    clock.play();
    frames.frame(5_000);
    expect(clock.getTime()).toBeCloseTo(2);
    frames.run(1);
    expect(clock.getTime()).toBeCloseTo(3);
  });

  it('keeps real time on a slow device that shows only three frames per second', () => {
    const clock = startClock();
    for (let frame = 0; frame < 9; frame += 1) frames.frame(1000 / 3);
    expect(clock.getTime()).toBeCloseTo(3);
  });

  it('takes one small step after a long gap, such as a hidden browser tab', () => {
    const clock = startClock();
    frames.run(2);
    frames.frame(60_000);
    expect(clock.getTime()).toBeCloseTo(2 + MAX_FRAME_SECONDS);
    expect(MAX_FRAME_SECONDS).toBeLessThanOrEqual(0.5);
  });

  it('restarts from zero and plays, also from pause', () => {
    const clock = startClock();
    frames.run(2);
    clock.pause();
    clock.restart();
    expect([clock.getTime(), clock.isPlaying()]).toEqual([0, true]);
    frames.frame(0);
    frames.run(1);
    expect(clock.getTime()).toBeCloseTo(1);
  });

  it('stops exactly at the end, and playing again starts over', () => {
    const clock = startClock();
    frames.run(12);
    expect([clock.getTime(), clock.isPlaying()]).toEqual([10, false]);
    expect(frames.isIdle()).toBe(true);
    clock.play();
    expect([clock.getTime(), clock.isPlaying()]).toEqual([0, true]);
  });

  it('starts over by itself when asked to loop, keeping the part of the frame past the end', () => {
    const clock = startClock({ loop: true });
    frames.run(12.5);
    expect(clock.getTime()).toBeCloseTo(2.5);
    expect(clock.isPlaying()).toBe(true);
  });

  it('seeks inside the scene without changing whether it plays', () => {
    const clock = startClock();
    clock.seek(6);
    expect([clock.getTime(), clock.isPlaying()]).toEqual([6, true]);
    clock.pause();
    clock.seek(99);
    expect([clock.getTime(), clock.isPlaying()]).toEqual([10, false]);
    clock.seek(-1);
    expect(clock.getTime()).toBe(0);
  });

  it('tells subscribers about every change until they leave', () => {
    const clock = createClock({ duration: 10, scheduler: frames.scheduler });
    const listener = vi.fn();
    const unsubscribe = clock.subscribe(listener);
    clock.play();
    clock.setSpeed(0.5);
    clock.seek(3);
    clock.pause();
    expect(listener).toHaveBeenCalledTimes(4);
    unsubscribe();
    clock.restart();
    expect(listener).toHaveBeenCalledTimes(4);
  });

  it('runs only one frame loop, even when play is called twice', () => {
    const request = vi.spyOn(frames.scheduler, 'request');
    const clock = createClock({ duration: 10, scheduler: frames.scheduler });
    clock.play();
    clock.play();
    expect(request).toHaveBeenCalledTimes(1);
  });
});
