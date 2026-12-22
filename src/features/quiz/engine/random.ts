/**
 * Randomness for the quiz. Every function takes its random source as an argument, so tests can repeat a draw.
 */

/** Returns a number from 0 up to, but not including, 1. */
export type Random = () => number;

/**
 * The random source of the real site. It uses the browser's crypto numbers instead of Math.random because
 * Three.js also draws from Math.random: end-to-end tests can fix this source without touching the 3D scene.
 */
export const browserRandom: Random = () => (crypto.getRandomValues(new Uint32Array(1))[0] ?? 0) / 2 ** 32;

/** Returns one item of a list. An empty list is a programming error and throws. */
export function pickOne<T>(items: readonly T[], random: Random): T {
  const item = items[Math.floor(random() * items.length)];
  if (item === undefined) throw new Error('Cannot pick from an empty list');
  return item;
}

/** Returns a shuffled copy in which every order is equally likely. */
export function shuffle<T>(items: readonly T[], random: Random): T[] {
  const rest = [...items];
  const shuffled: T[] = [];
  while (rest.length > 0) shuffled.push(...rest.splice(Math.floor(random() * rest.length), 1));
  return shuffled;
}
