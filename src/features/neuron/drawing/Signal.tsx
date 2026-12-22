/**
 * Light effects: a glowing pulse that runs along a line, and a soft round glow.
 */
import { useId } from 'react';
import type { Point } from './geometry.ts';
import styles from './drawing.module.css';

interface SignalProps {
  /** SVG path to follow, from start to end. */
  path: string;
  /** Position of the pulse, 0–1. At both ends it is out of sight. */
  progress: number;
  /** Thickness of the bright core. */
  width?: number;
  /** Length of the pulse as a share of the path. */
  length?: number;
}

/** Renders the pulse as three strokes of the same dash: a wide halo, a band and a bright core. */
export function Signal({ path, progress, width = 4, length = 0.16 }: SignalProps) {
  if (progress <= 0 || progress >= 1) return null;
  const tail = length * 100;
  const head = progress * (100 + tail);
  /** Returns the dash that covers the pulse, shortened at the back for the inner layers. */
  const dash = (share: number) => ({
    strokeDasharray: `${tail * share} 300`,
    strokeDashoffset: tail * share - head,
  });
  return (
    <>
      <path className={styles.signal} d={path} pathLength={100} strokeWidth={width * 4} opacity={0.22} {...dash(1)} />
      <path className={styles.signal} d={path} pathLength={100} strokeWidth={width * 2} opacity={0.75} {...dash(0.85)} />
      <path className={styles.signalCore} d={path} pathLength={100} strokeWidth={width * 0.8} {...dash(0.6)} />
    </>
  );
}

interface GlowProps {
  at: Point;
  radius: number;
  strength: number;
  /** CSS colour; the signal colour when left out. */
  color?: string;
  /** Closed paths to fill with the light. Without them it is a free round glow. */
  within?: readonly string[];
}

/** Renders a soft light that fades out towards its edge. */
export function Glow({ at, radius, strength, color, within }: GlowProps) {
  const id = useId();
  if (strength <= 0) return null;
  const fill = `url(#${id})`;
  return (
    <g opacity={strength} style={color ? { ['--glow' as string]: color } : undefined}>
      <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={at.x} cy={at.y} r={radius}>
        <stop offset="0" className={styles.glowStop} stopOpacity="0.85" />
        <stop offset="0.45" className={styles.glowStop} stopOpacity="0.4" />
        <stop offset="1" className={styles.glowStop} stopOpacity="0" />
      </radialGradient>
      {within ? (
        within.map((outline) => <path key={outline} d={outline} fill={fill} />)
      ) : (
        <circle cx={at.x} cy={at.y} r={radius} fill={fill} />
      )}
    </g>
  );
}
