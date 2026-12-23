/**
 * What the player expects from the drawing of a scene.
 */
import type { ComponentType, LazyExoticComponent } from 'react';
import type { Clock } from '../clock/clock.ts';

export interface SceneProps {
  /** Moment to draw, in seconds from the start. The same moment must always give the same picture. */
  time: number;
  /** Draw for a narrow screen, in `compactSize`, with fewer details and the same text size. */
  compact: boolean;
}

/** Size of the drawing area in drawing units. */
interface Size {
  width: number;
  height: number;
}

export interface Drawing3DProps {
  clock: Clock;
  /** Draw for a narrow screen, with fewer details. */
  compact: boolean;
  /** To be called with every picture drawn; the first one lets the scene start. It never changes. */
  onReady: () => void;
}

/** The drawing of a scene: SVG content without the surrounding `<svg>`. */
export interface SceneDrawing {
  Scene: ComponentType<SceneProps>;
  wideSize: Size;
  compactSize: Size;
  /** A 3D stage that takes the place of the drawing where the browser can show it. Load it with `lazy`. */
  Stage3D?: LazyExoticComponent<ComponentType<Drawing3DProps>>;
}
