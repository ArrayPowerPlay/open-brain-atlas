/**
 * Tests for turning and zooming a 3D stage by hand.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CameraPose } from './cameraPath.ts';
import { ViewController } from './viewController.ts';

/** Returns the scene's own pose at two different moments. */
const scripted = (azimuth: number): CameraPose => ({ look: [0, 0, 0], azimuth, elevation: 0, distance: 20 });

let view: ViewController;
const onFreeChange = vi.fn();
beforeEach(() => {
  onFreeChange.mockClear();
  view = new ViewController(() => undefined, onFreeChange);
  view.resolve(scripted(0));
});

describe('ViewController', () => {
  it('follows the scene until it is dragged, and then stays where the visitor left it', () => {
    expect(view.resolve(scripted(1)).pose.azimuth).toBe(1);
    view.press(1, 100, 100);
    expect(view.move(1, 160, 100, 400)).toBe(true);
    view.lift(1);
    const { azimuth } = view.resolve(scripted(1)).pose;
    expect(azimuth).toBeLessThan(0.9);
    expect(view.resolve(scripted(2)).pose.azimuth).toBe(azimuth);
    expect([view.wasDragged, onFreeChange.mock.lastCall]).toEqual([true, [true]]);
  });

  it('takes a press with a trembling hand for a click', () => {
    view.press(1, 100, 100);
    expect(view.move(1, 102, 101, 400)).toBe(false);
    expect([view.wasDragged, onFreeChange.mock.calls.length]).toEqual([false, 0]);
  });

  it('leaves a finger that moves up or down to the page', () => {
    view.press(1, 100, 100);
    expect(view.move(1, 104, 80, 400, true)).toBe(false);
    view.lift(1);
    view.press(2, 100, 100);
    expect(view.move(2, 125, 104, 400, true)).toBe(true);
    expect(onFreeChange).toHaveBeenCalledTimes(1);
  });

  it('zooms in when two fingers move apart', () => {
    view.press(1, 100, 100);
    view.press(2, 200, 100);
    view.move(2, 300, 100, 400);
    expect(view.resolve(scripted(0)).pose.distance).toBeCloseTo(10);
  });

  it('leaves the wheel to the page until the visitor has taken over, and at the limits', () => {
    expect(view.wheel(100, false)).toBe(false);
    view.step('in');
    expect(view.wheel(100, false)).toBe(true);
    for (let round = 0; round < 60; round += 1) view.wheel(400, false);
    expect(view.wheel(400, false)).toBe(false);
  });

  it('flies back to where the scene is by then', () => {
    const now = vi.spyOn(performance, 'now').mockReturnValue(0);
    view.key('ArrowRight');
    view.release();
    expect(onFreeChange).toHaveBeenLastCalledWith(false);
    now.mockReturnValue(300);
    expect(view.resolve(scripted(3)).moving).toBe(true);
    now.mockReturnValue(900);
    expect(view.resolve(scripted(3))).toEqual({ pose: scripted(3), moving: false });
  });
});
