/**
 * Measures which edges of the 3D stage are covered, so the brain can be centred in the free part.
 */
import { useLayoutEffect, useState, type RefObject } from 'react';
import type { Inset } from './scene/cameraMath.ts';

/**
 * Hook that returns the covered edges in pixels. `free` is an empty element that the style sheet lays over the part of
 * the stage without panels and controls, so that only the style sheet knows the layout. Its place may depend on
 * whether a region `isOpen`.
 */
export function useStageInset(
  stage: RefObject<HTMLElement | null>,
  free: RefObject<HTMLElement | null>,
  isOpen: boolean,
): Inset {
  const [inset, setInset] = useState<Inset>({ top: 0, right: 0, bottom: 0, left: 0 });
  useLayoutEffect(() => {
    /** Compares the place of the free part with the size of the stage. */
    const measure = () => {
      if (!stage.current || !free.current) return;
      const { clientWidth, clientHeight } = stage.current;
      const { offsetLeft: left, offsetTop: top, offsetWidth, offsetHeight } = free.current;
      setInset({ top, left, right: clientWidth - left - offsetWidth, bottom: clientHeight - top - offsetHeight });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [stage, free, isOpen]);
  return inset;
}
