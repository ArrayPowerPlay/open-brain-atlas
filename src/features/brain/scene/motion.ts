/**
 * How things on the 3D brain change over time. Everything depends on real time, never on the number of frames, so a slow
 * and a fast device show the same movement. Pure rules without Three.js.
 */

/** A value that moves to its goal like a door with a good closer: it speeds up and slows down gently, without swinging. */
export class Spring {
  private velocity = 0;

  constructor(public value = 0) {}

  /**
   * Moves towards `goal` by `delta` seconds. `speed` is the share of the way per second, roughly: at 12 the change takes
   * about half a second. A new goal in the middle of a movement bends it, but never makes it jump. The result is exact
   * for steps of any length. Returns true while there is still a way to go.
   */
  step(goal: number, delta: number, speed: number, closeEnough = 0.002): boolean {
    const gap = this.value - goal;
    if (gap === 0 && this.velocity === 0) return false;
    const pull = this.velocity + speed * gap;
    const decay = Math.exp(-speed * delta);
    this.value = goal + (gap + pull * delta) * decay;
    this.velocity = (this.velocity - speed * pull * delta) * decay;
    if (Math.abs(this.value - goal) < closeEnough && Math.abs(this.velocity) < closeEnough * speed) this.jump(goal);
    return true;
  }

  /** Goes to a value at once and rests there. */
  jump(value: number) {
    this.value = value;
    this.velocity = 0;
  }
}

/** Limits a value to the range from 0 to 1. A spring may leave it by a hair when it is turned around at full speed. */
export const toShare = (value: number) => Math.min(Math.max(value, 0), 1);

/** Length of the first step after a rest, in seconds. */
const FIRST_STEP = 1 / 60;
/**
 * Longest time step, in seconds. It only matters below four frames per second: a lower limit would make a flight of one
 * second last ten on such a device.
 */
const LONGEST_STEP = 0.25;
/** A frame may count for this many times the usual one. */
const TOLERANCE = 2;

/**
 * Turns the time between frames into time steps. One late frame, or the return to a hidden browser tab, must not make
 * things leap ahead; a device that is always slow must still show movements at their real speed.
 */
export class StepClock {
  private usual = FIRST_STEP;

  /** Returns the step for a frame that came `delta` seconds after the last one. `resting` tells that nothing moved before. */
  next(delta: number, resting: boolean): number {
    if (resting) return FIRST_STEP;
    const step = Math.min(delta, this.usual * TOLERANCE, LONGEST_STEP);
    this.usual += (Math.min(delta, LONGEST_STEP) - this.usual) * 0.35;
    this.usual = Math.max(this.usual, 1 / 120);
    return step;
  }
}

/**
 * Tells how far something with a starting speed of 1 has come after some time when it is gently braked. Added to the
 * start of a movement, it carries on whatever speed there was before.
 */
export const coast = (seconds: number, brake = 5) => (1 - Math.exp(-brake * seconds)) / brake;
