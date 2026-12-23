/**
 * Connects React components to an animation clock.
 */
import { useSyncExternalStore } from 'react';
import type { Clock } from './clock.ts';

/**
 * Returns a value read from the clock and re-renders only when that value changes.
 * Select as little as possible (such as the index of the current phase): only the picture needs the exact time.
 */
export function useClockValue<T extends string | number | boolean>(clock: Clock, select: (clock: Clock) => T): T {
  return useSyncExternalStore(clock.subscribe, () => select(clock));
}
