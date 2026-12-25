/**
 * The colours of a 3D stage, read from the design tokens. The materials calculate with them exactly as the screen shows
 * them (sRGB), so a token looks the same here as in a style sheet.
 */
import { useMemo } from 'react';
import { Color } from 'three';
import { readToken } from '../../../styles/tokens.ts';

export interface StagePalette {
  /** Ground of the picture: at its edges and in its middle. */
  ground: Color;
  middle: Color;
  body: Color;
  rim: Color;
  primary: Color;
  secondary: Color;
  signal: Color;
  signalCore: Color;
  transmitter: Color;
}

/** Reads a colour token without turning it into Three.js's linear colours. */
export const read = (name: `--${string}`) => new Color(readToken(name) || '#808080').convertLinearToSRGB();

/** Returns the colours. The object stays the same as long as the component is there. */
export function useStagePalette(): StagePalette {
  return useMemo(() => {
    const body = read('--glass-body');
    const page = read('--color-bg');
    const surface = read('--color-surface');
    return {
      // Deep navy with a blue middle.
      ground: page.clone().multiplyScalar(0.62),
      middle: surface.clone().lerp(body, 0.24),
      body,
      rim: read('--glass-rim'),
      primary: read('--glow-primary'),
      secondary: read('--glow-secondary'),
      signal: read('--scene-signal'),
      signalCore: read('--scene-signal-core'),
      transmitter: read('--scene-transmitter'),
    };
  }, []);
}
