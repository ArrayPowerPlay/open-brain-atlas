/**
 * Timing helpers for scenes. Everything here is a pure function of time, so the same moment
 * always gives the same picture, whether it was reached by playing or by dragging the timeline.
 */
import type { Point } from './geometry.ts';

/** Limits a value to 0–1. */
export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** Returns the value that lies the given share of the way from one number to another. */
export const mix = (from: number, to: number, share: number) => from + (to - from) * share;

/** Smooth start and end for a share between 0 and 1. */
export const ease = (share: number) => share * share * (3 - 2 * share);

/** Goes smoothly from 0 to 1 between two moments. */
export const ramp = (time: number, start: number, end: number) => ease(clamp01((time - start) / (end - start)));

/**
 * Returns the area under `ramp` up to a moment. Added to a steady count it gives the turns of something whose speed changes
 * smoothly, such as a heart that beats faster, without a jump.
 */
export function rampArea(time: number, start: number, end: number): number {
  const length = end - start;
  const share = clamp01((time - start) / length);
  return length * (share ** 3 - share ** 4 / 2) + Math.max(0, time - end);
}

/** Fades in after `start`, holds at 1, and is back at 0 at `end`. */
export const pulse = (time: number, start: number, end: number, fade: number) =>
  ramp(time, start, start + fade) * (1 - ramp(time, end - fade, end));

/**
 * Returns a smooth curve through `[time, value]` pairs, in time order. It never overshoots its
 * points (monotone cubic interpolation) and is constant before the first and after the last one.
 */
export function keyframes(points: readonly (readonly [time: number, value: number])[]): (time: number) => number {
  const slopes = points.slice(1).map(([time, value], index) => {
    const [previousTime, previousValue] = points[index]!;
    return (value - previousValue) / (time - previousTime);
  });
  const tangents = points.map((_, index) => {
    const before = slopes[index - 1] ?? 0;
    const after = slopes[index] ?? 0;
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
  return (time) => {
    const next = points.findIndex(([keyTime]) => keyTime > time);
    if (next === 0) return points[0]![1];
    if (next === -1) return points.at(-1)![1];
    const [startTime, startValue] = points[next - 1]!;
    const [endTime, endValue] = points[next]!;
    const length = endTime - startTime;
    const share = (time - startTime) / length;
    const inverse = 1 - share;
    return (
      startValue * (1 + 2 * share) * inverse ** 2 +
      tangents[next - 1]! * length * share * inverse ** 2 +
      endValue * share ** 2 * (3 - 2 * share) +
      tangents[next]! * length * share ** 2 * (share - 1)
    );
  };
}

/** Returns a fixed, random-looking number from 0 up to 1 for a seed. */
export function scatter(seed: number): number {
  const wave = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return wave - Math.floor(wave);
}

/** Returns a gentle wandering offset, up to `reach` in each direction, for something that floats. */
export function drift(seed: number, time: number, reach: number): Point {
  const phase = scatter(seed) * Math.PI * 2;
  return {
    x: (Math.sin(time * 1.1 + phase) + Math.sin(time * 1.9 + phase * 3)) * 0.5 * reach,
    y: (Math.cos(time * 0.9 + phase * 2) + Math.sin(time * 2.1 + phase)) * 0.5 * reach,
  };
}
