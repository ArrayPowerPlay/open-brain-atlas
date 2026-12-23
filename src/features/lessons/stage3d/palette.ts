/**
 * The colours of a 3D stage, read from the design tokens. The materials calculate with them exactly as the screen shows
 * them (sRGB), so a token looks the same here as in a style sheet.
 */
import { useMemo } from 'react';
import { Color } from 'three';
import { readToken } from '../../../styles/tokens.ts';
import { useTheme } from '../../../theme/theme.ts';

export interface StagePalette {
  /** On a dark ground things give off light, which is added up. On a light ground they are tinted glass that covers. */
  glowing: boolean;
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

/** Returns the colours for the current theme. The object changes only when the theme does. */
export function useStagePalette(): StagePalette {
  const { theme } = useTheme();
  return useMemo(() => {
    const glowing = theme === 'dark';
    const body = read('--glass-body');
    const page = read('--color-bg');
    const surface = read('--color-surface');
    return {
      glowing,
      // Deep navy with a blue middle, or paper white with a cool edge.
      ground: glowing ? page.clone().multiplyScalar(0.62) : page.clone().lerp(body, 0.42),
      middle: glowing ? surface.clone().lerp(body, 0.24) : surface.clone(),
      body,
      rim: read('--glass-rim'),
      primary: read('--glow-primary'),
      secondary: read('--glow-secondary'),
      signal: read('--scene-signal'),
      signalCore: read('--scene-signal-core'),
      transmitter: read('--scene-transmitter'),
    };
  }, [theme]);
}
