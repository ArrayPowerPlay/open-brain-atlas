/**
 * Measures which edges of the 3D stage are covered, so the brain can be centred in the free part.
 */
import { useLayoutEffect, useState, type RefObject } from 'react';
import type { Inset } from './scene/cameraMath.ts';

/** Space taken by the search bar and the bottom controls on narrow and wide stages, in pixels. */
const CONTROLS: Record<'narrow' | 'wide', Inset> = {
  narrow: { top: 64, right: 0, bottom: 110, left: 0 },
  wide: { top: 0, right: 0, bottom: 104, left: 0 },
};
/** Space kept for the search bar above an open sheet. */
const ABOVE_SHEET = 60;

/**
 * Hook that returns the covered edges. `slot` is the place of the information panel; it counts only while
 * `isOpen`. A slot as wide as the stage is a sheet at the bottom, any other stands at the right.
 */
export function useStageInset(
  stage: RefObject<HTMLElement | null>,
  slot: RefObject<HTMLElement | null>,
  isOpen: boolean,
): Inset {
  const [inset, setInset] = useState(CONTROLS.wide);
  useLayoutEffect(() => {
    /** Reads the layout. Offsets ignore the opening animation of the panel, unlike a bounding box. */
    const measure = () => {
      if (!stage.current || !slot.current) return;
      const { clientWidth, clientHeight } = stage.current;
      const { offsetLeft, offsetTop, offsetWidth } = slot.current;
      const isSheet = offsetWidth >= clientWidth;
      if (!isOpen) setInset(isSheet ? CONTROLS.narrow : CONTROLS.wide);
      else if (isSheet) setInset({ top: ABOVE_SHEET, right: 0, bottom: clientHeight - offsetTop, left: 0 });
      else setInset({ ...CONTROLS.wide, right: clientWidth - offsetLeft });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [stage, slot, isOpen]);
  return inset;
}
