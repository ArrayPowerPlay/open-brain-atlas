/**
 * Building blocks for the small extra pictures of the lessons on the 3D brain: bodies of glowing glass and points of
 * light, in SVG. Everything is drawn from its properties only, so that the same moment always gives the same picture.
 */
import { useId } from 'react';
import type { Point } from '../../drawing/geometry.ts';
import type { Layers } from './handShape.ts';

/** Colours of glass and light. All come from the tokens. */
export const INK = {
  rim: 'var(--glass-rim)',
  glass: 'color-mix(in srgb, var(--glass-body) 34%, var(--color-surface))',
  shine: 'var(--glow-primary)',
  signal: 'var(--scene-signal)',
  core: 'var(--scene-signal-core)',
  second: 'var(--glow-secondary)',
  transmitter: 'var(--scene-transmitter)',
  pain: 'var(--color-wrong)',
} as const;

/** A soft light around a point. `size` is where it has faded to nothing. */
export function Glow({ x, y, size, strength, color = INK.signal, core = true }: Point & { size: number; strength: number; color?: string; core?: boolean }) {
  if (strength <= 0.01) return null;
  return (
    <g opacity={Math.min(1, strength)} fill={color}>
      {[1, 0.74, 0.52, 0.34].map((share, ring) => <circle key={share} cx={x} cy={y} r={size * share} opacity={0.09 + ring * 0.08} />)}
      {core && <circle cx={x} cy={y} r={size * 0.17} fill={INK.core} />}
    </g>
  );
}

/** Writes a name in an extra picture. On phones the whole picture is drawn smaller, so the letters are larger there. */
export function Name({ x, y, text, compact }: Point & { text: string; compact: boolean }) {
  return <text x={x} y={y} fontSize={compact ? 20 : 11.5} style={{ fill: 'var(--color-text)', fontWeight: 'var(--weight-medium)' }}>{text}</text>;
}

interface GlassBodyProps {
  layers: Layers;
  /** Share of light inside the body. */
  lit?: number;
  /** Where the light falls from the upper left to the lower right, in the units of the picture. */
  light: { from: Point; to: Point };
  /** How much of the ground shows through, from 0 to 1. */
  clear?: number;
}

/**
 * A body of glass with a shape of its own. Light gathers in its rim, so the rim is bright and the middle dark. The inner
 * layers are moved away from the light: that makes the lit edge broad and the far edge, in violet, thin.
 */
export function GlassBody({ layers: { outline, inner }, lit = 0, light: { from, to }, clear = 0 }: GlassBodyProps) {
  const id = useId();
  return (
    <g strokeLinejoin="round">
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={from.x} y1={from.y} x2={to.x} y2={to.y}>
          <stop offset="0" stopColor={INK.rim} />
          <stop offset="0.55" stopColor={INK.shine} />
          <stop offset="1" stopColor={INK.second} />
        </linearGradient>
      </defs>
      {[11, 7, 4].map((width) => <path key={width} d={outline} fill="none" stroke={INK.shine} strokeWidth={width} opacity={0.06 + 0.03 * lit} />)}
      <path d={outline} fill={INK.glass} opacity={1 - clear} />
      <path d={outline} fill={`url(#${id})`} opacity={0.62 + 0.12 * lit} />
      {inner.map((d, depth) => <path key={depth} d={d} fill={INK.glass} opacity={0.27 - 0.08 * lit} transform={`translate(${0.22 * (depth + 1)} ${0.28 * (depth + 1)})`} />)}
      <path d={outline} fill="none" stroke={INK.rim} strokeWidth={1.3} opacity={0.92} />
    </g>
  );
}

/** Returns how far a trip has come, from 0 to 1, and how bright its light is. It is dark before the start and after the end. */
export function trip(time: number, start: number, seconds: number): { share: number; strength: number } {
  const share = (time - start) / seconds;
  if (share <= 0 || share >= 1) return { share: Math.min(1, Math.max(0, share)), strength: 0 };
  return { share, strength: Math.min(1, share * 8, (1 - share) * 8) };
}
