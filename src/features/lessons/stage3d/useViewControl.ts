/**
 * Connects a page element to the controller that turns and zooms a 3D stage.
 */
import { useEffect, useMemo, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';
import { ViewController } from './viewController.ts';

/**
 * Returns the controller, whether the visitor has taken over the camera, and the handlers for the element that is
 * dragged (`surface`). `refresh` asks for a new picture and must be stable.
 */
export function useViewControl(surface: RefObject<HTMLElement | null>, refresh: () => void) {
  const [free, setFree] = useState(false);
  const [controller] = useState(() => new ViewController(refresh, setFree));

  // React listens to the wheel passively, which would not let us keep the page from scrolling.
  useEffect(() => {
    const element = surface.current;
    /** Zooms, or leaves the wheel to the page. */
    const onWheel = (event: WheelEvent) => {
      if (controller.wheel(event.deltaY, event.ctrlKey)) event.preventDefault();
    };
    element?.addEventListener('wheel', onWheel, { passive: false });
    return () => element?.removeEventListener('wheel', onWheel);
  }, [surface, controller]);

  const handlers = useMemo(() => {
    /** Ends a press. */
    const lift = (event: PointerEvent) => controller.lift(event.pointerId);
    return {
      onPointerDown: (event: PointerEvent) => {
        if (event.button === 0) controller.press(event.pointerId, event.clientX, event.clientY);
      },
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        const element = event.currentTarget;
        const dragging = controller.move(event.pointerId, event.clientX, event.clientY, element.clientHeight, event.pointerType === 'touch');
        // From here on the drag may leave the picture.
        if (dragging && !element.hasPointerCapture(event.pointerId)) element.setPointerCapture(event.pointerId);
      },
      onPointerUp: lift,
      onPointerCancel: lift,
      onKeyDown: (event: KeyboardEvent) => {
        if (controller.key(event.key)) event.preventDefault();
      },
    };
  }, [controller]);

  return { controller, free, handlers };
}
