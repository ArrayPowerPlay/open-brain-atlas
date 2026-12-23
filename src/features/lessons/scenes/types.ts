/**
 * What the player expects from the drawing of a scene.
 */
import type { ComponentType } from 'react';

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

/** The drawing of a scene: SVG content without the surrounding `<svg>`. */
export interface SceneDrawing {
  Scene: ComponentType<SceneProps>;
  wideSize: Size;
  compactSize: Size;
}
