/**
 * Gives everything on a 3D stage the current moment of the scene.
 */
import { useFrame } from '@react-three/fiber';
import { createContext, useContext } from 'react';
import type { Clock } from '../clock/clock.ts';

/** The clock of the scene on this stage. */
export const ClockContext = createContext<Clock | null>(null);

/**
 * Calls `apply` with the scene time before each picture is drawn. Set everything that moves from that time alone, and
 * never from the previous picture: the visitor may drag the timeline to any moment.
 */
export function useMoment(apply: (time: number) => void) {
  const clock = useContext(ClockContext);
  useFrame(() => {
    if (clock) apply(clock.getTime());
  });
}
