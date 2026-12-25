/**
 * Building blocks for the small extra pictures of the lessons on the 3D brain: bodies of glowing glass and points of
 * light, in SVG. Everything is drawn from its properties only, so that the same moment always gives the same picture.
 */
import type { Point } from '../../drawing/geometry.ts';

/** Colours of glass and light. All come from the tokens, so both themes work. */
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

/** One stroke of a body: its path and its thickness. */
export interface Limb {
  d: string;
  width: number;
  /** Fills the area that the stroke runs around. */
  filled?: true;
}

/**
 * A body of glass that is made of thick round strokes, which melt into one outline. `lit` is the share of light in it.
 */
export function GlassLimbs({ limbs, lit = 0, color = INK.shine }: { limbs: readonly Limb[]; lit?: number; color?: string }) {
  const layer = (stroke: string, widthOf: (width: number) => number, opacity: number) => (
    <g stroke={stroke} opacity={opacity}>
      {limbs.map(({ d, width, filled }) => <path key={d} d={d} strokeWidth={widthOf(width)} fill={filled ? stroke : 'none'} />)}
    </g>
  );
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {layer(INK.rim, (width) => width + 7, 0.14)}
      {layer(INK.rim, (width) => width + 2.4, 0.9)}
      {layer(INK.glass, (width) => width, 1)}
      {layer(color, (width) => width * 0.6, 0.12 + 0.2 * lit)}
    </g>
  );
}

/** Returns a place on a cubic curve, with `share` from 0 to 1. */
export function onCubic([a, b, c, d]: readonly [Point, Point, Point, Point], share: number): Point {
  const rest = 1 - share;
  const blend = (key: 'x' | 'y') => a[key] * rest ** 3 + 3 * b[key] * rest * rest * share + 3 * c[key] * rest * share * share + d[key] * share ** 3;
  return { x: blend('x'), y: blend('y') };
}

/** Writes a cubic curve as an SVG path. */
export const cubicPath = ([a, b, c, d]: readonly [Point, Point, Point, Point]) => `M${a.x} ${a.y}C${b.x} ${b.y} ${c.x} ${c.y} ${d.x} ${d.y}`;

/** Returns how far a trip has come, from 0 to 1, and how bright its light is. It is dark before the start and after the end. */
export function trip(time: number, start: number, seconds: number): { share: number; strength: number } {
  const share = (time - start) / seconds;
  if (share <= 0 || share >= 1) return { share: Math.min(1, Math.max(0, share)), strength: 0 };
  return { share, strength: Math.min(1, share * 8, (1 - share) * 8) };
}
