/**
 * The motion of the signal on the nerve fibre of the timeline, as plain functions: where it is heading, how it gets
 * there, and what it lights up. useSignal.ts connects them to the page.
 */

/** Place of the signal, in pixels from the top of the timeline, and its speed in pixels per second. */
export interface Motion {
  place: number;
  speed: number;
}

/** How quickly the signal follows. It needs about 5 / STIFFNESS seconds to arrive. */
const STIFFNESS = 7;

/** Width of the drawing of one piece of fibre. */
export const FIBRE_BOX = 40;

/** Sideways position, from 0 to 100 across the box, of the two control points of a piece that bends to the right. */
const BENT = 80;

/** Moves a value smoothly from 0 to 1. */
const smooth = (share: number) => {
  const inside = Math.min(Math.max(share, 0), 1);
  return inside * inside * (3 - 2 * inside);
};

/**
 * Returns the motion after some seconds of being pulled towards a target. This is the exact solution of a critically
 * damped spring: place and speed are continuous, it never overshoots from rest, and the frame rate makes no difference.
 */
export function followStep({ place, speed }: Motion, target: number, seconds: number): Motion {
  const distance = place - target;
  const pull = speed + STIFFNESS * distance;
  const fade = Math.exp(-STIFFNESS * seconds);
  const next = {
    place: target + (distance + pull * seconds) * fade,
    speed: (speed - STIFFNESS * pull * seconds) * fade,
  };
  return isSettled(next, target) ? { place: target, speed: 0 } : next;
}

/** Tells whether the signal has arrived and stands still, as far as anybody can see. */
export function isSettled({ place, speed }: Motion, target: number): boolean {
  return Math.abs(place - target) < 0.05 && Math.abs(speed) < 0.5;
}

/**
 * Returns the height on the page that the visitor is probably reading. That is the upper third of the screen; over the
 * last screen of the page it moves down, so that the signal also reaches the last event.
 */
export function readingLine(scroll: number, furthest: number, screenHeight: number): number {
  const atEnd = 1 - Math.min(Math.max(furthest - scroll, 0) / screenHeight, 1);
  return scroll + screenHeight * (0.35 + 0.55 * atEnd * atEnd);
}

/** Draws a piece of fibre in a box of 100 by 100. `bend` is -1 for left, 0 for straight and 1 for right. */
export function fibrePath(bend: number): string {
  const side = 50 + (BENT - 50) * bend;
  return `M50 0C${side} 33.333 ${side} 66.667 50 100`;
}

/** Returns how many pixels the fibre lies beside its straight line at a share (0–1) of a piece. Matches `fibrePath`. */
export function fibreOffset(share: number, bend: number): number {
  return ((BENT - 50) / 100) * FIBRE_BOX * bend * 3 * share * (1 - share);
}

/** Returns how much (0–1) of a piece of fibre the signal has already passed. */
export function litShare(place: number, top: number, bottom: number): number {
  return Math.min(Math.max((place - top) / Math.max(bottom - top, 1), 0), 1);
}

/** Returns how strongly (0–1) a knot shines because the signal is close. */
export const nearness = (distance: number) => Math.exp(-((distance / 60) ** 2));

/** Returns 0 for a knot that is still ahead of the signal, 1 for one behind it, and something between close by. */
export const passed = (distance: number) => smooth((distance + 24) / 48);

/** Returns how much longer the signal looks at a speed. */
export const stretch = (speed: number) => 1 + (1.6 * speed * speed) / (speed * speed + 900 * 900);
