/**
 * A number that follows its goal like something with weight: it sets off gently, never overshoots from rest, and keeps
 * its speed when the goal changes on the way. For whatever the visitor may change at any moment.
 */
export interface Follower {
  value: number;
  /** Change per second. */
  speed: number;
}

/** Creates a number at rest. */
export const createFollower = (value: number): Follower => ({ value, speed: 0 });

/** Moves the number on. With a `pace` of 10 it is almost there after half a second. The steps' length changes nothing. */
export function follow(follower: Follower, goal: number, seconds: number, pace: number) {
  const away = follower.value - goal;
  const push = follower.speed + pace * away;
  const left = Math.exp(-pace * seconds);
  follower.value = goal + (away + push * seconds) * left;
  follower.speed = (follower.speed - pace * push * seconds) * left;
}
