/**
 * Soft light for small SVG pictures, such as those in the corner of a lesson on the 3D brain: glowing lines, balls of
 * light and see-through bodies. The glow comes from layered strokes and gradients, not from blur filters, which are slow
 * when a picture changes all the time. No style sheet is needed, so stories can be read outside a browser too.
 */
import { useId, type ReactNode } from 'react';

interface GlowLineProps {
  d: string;
  /** Any CSS colour, usually a token such as `var(--glow-primary)`. */
  color?: string;
  width?: number;
  /** 0 to 1. */
  strength?: number;
  dash?: string;
  /** Leaves out the white-hot middle, for lines that only set the scene. */
  calm?: boolean;
}

/** Draws a line that glows: two wide, faint strokes, the line itself, and a bright middle. */
export function GlowLine({ d, color = 'var(--glow-primary)', width = 2, strength = 1, dash, calm = false }: GlowLineProps) {
  if (strength <= 0) return null;
  return (
    <g opacity={strength} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} style={{ stroke: color }}>
      <path d={d} strokeWidth={width * 5.5} opacity={calm ? 0.06 : 0.1} />
      <path d={d} strokeWidth={width * 2.8} opacity={calm ? 0.12 : 0.22} />
      <path d={d} strokeWidth={width} opacity={calm ? 0.75 : 1} />
      {!calm && <path d={d} strokeWidth={width * 0.38} opacity={0.75} style={{ stroke: 'var(--scene-signal-core)' }} />}
    </g>
  );
}

interface GlowBallProps {
  x: number;
  y: number;
  /** Radius of the ball itself; its light reaches about three times as far. */
  r: number;
  color?: string;
  strength?: number;
}

/** Draws a small ball of light with a soft halo. */
export function GlowBall({ x, y, r, color = 'var(--scene-signal)', strength = 1 }: GlowBallProps) {
  const id = useId();
  if (strength <= 0) return null;
  return (
    <g opacity={strength} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
      <radialGradient id={id}>
        <stop offset="0" stopOpacity={0.6} style={{ stopColor: color }} />
        <stop offset="0.45" stopOpacity={0.18} style={{ stopColor: color }} />
        <stop offset="1" stopOpacity={0} style={{ stopColor: color }} />
      </radialGradient>
      <circle r={r * 3} fill={`url(#${id})`} />
      <circle r={r} style={{ fill: color }} />
      <circle cx={-r * 0.25} cy={-r * 0.25} r={r * 0.45} opacity={0.85} style={{ fill: 'var(--scene-signal-core)' }} />
    </g>
  );
}

interface GlassBodyProps {
  d: string;
  color?: string;
  /** How much light fills the body, 0 to 1. */
  light?: number;
  strength?: number;
  transform?: string;
  children?: ReactNode;
}

/** Draws a body of glass: a see-through fill that is brighter towards the upper left, and a shining rim. */
export function GlassBody({ d, color = 'var(--glass-rim)', light = 0.3, strength = 1, transform, children }: GlassBodyProps) {
  const id = useId();
  if (strength <= 0) return null;
  return (
    <g opacity={strength} transform={transform}>
      <radialGradient id={id} cx="0.36" cy="0.3" r="0.85">
        <stop offset="0" stopOpacity={0.2 + 0.55 * light} style={{ stopColor: color }} />
        <stop offset="1" stopOpacity={0.06 + 0.22 * light} style={{ stopColor: color }} />
      </radialGradient>
      <path d={d} fill={`url(#${id})`} />
      <GlowLine d={d} color={color} width={1.5} strength={0.55 + 0.45 * light} calm />
      {children}
    </g>
  );
}
