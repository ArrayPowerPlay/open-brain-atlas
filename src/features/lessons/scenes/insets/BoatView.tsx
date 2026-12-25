/**
 * Extra picture of "From light to sight": the view with a boat. First as it is, then with its two halves marked, then as
 * nothing but edges, and at the end put together again.
 */
import { phaseRange, vision } from '../../../../data/lessons/index.ts';
import { pulse, ramp } from '../../drawing/motion.ts';
import { INK } from './glow.tsx';

const CHIASM = phaseRange(vision, 'chiasm');
const RELAY = phaseRange(vision, 'relay');
const EDGES = phaseRange(vision, 'edges');
const STREAMS = phaseRange(vision, 'streams');
const TOGETHER = phaseRange(vision, 'together');

const SAILS = { left: 'M95 44Q92 88 58 116L95 116Z', right: 'M103 30Q146 74 146 116L103 116Z' };
const HULL = 'M44 126L156 126Q148 152 128 154L74 154Q54 152 44 126Z';
/** Straight pieces along the outline, each with its own angle: what cells in the primary visual cortex respond to. */
const PIECES = [
  [95, 48, 95, 70], [95, 82, 95, 110], [91, 72, 84, 88], [77, 97, 64, 110], [64, 116, 88, 116],
  [103, 38, 103, 62], [103, 76, 103, 108], [112, 40, 126, 58], [133, 69, 142, 88], [110, 116, 138, 116],
  [50, 126, 80, 126], [96, 126, 122, 126], [136, 126, 152, 126], [48, 132, 58, 147], [76, 154, 100, 154], [112, 154, 128, 154], [142, 148, 152, 134],
] as const;

/** Draws the view at a moment of the lesson. */
export function BoatView({ time }: { time: number }) {
  const halves = pulse(time, CHIASM.start + 0.6, RELAY.end + 0.6, 1);
  const edges = pulse(time, EDGES.start + 0.4, TOGETHER.start + 2, 1.4);
  const moving = pulse(time, STREAMS.start + 0.8, TOGETHER.end + 2, 1.4);
  const whole = 1 - 0.94 * pulse(time, EDGES.start, TOGETHER.start + 2.4, 1.6);
  const sway = Math.sin(time * 1.1) * 1.8;
  const float = `translate(${Math.sin(time * 0.55) * 7 * moving} ${Math.sin(time * 1.4) * 1.6}) rotate(${sway} 100 140)`;
  return (
    <>
      <defs>
        <clipPath id="boat-left"><rect width="100" height="200" /></clipPath>
        <clipPath id="boat-right"><rect x="100" width="100" height="200" /></clipPath>
        <pattern id="boat-dots" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="1.7" fill={INK.transmitter} /></pattern>
        <pattern id="boat-lines" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.8" height="8" fill={INK.shine} /></pattern>
        <linearGradient id="boat-sail" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={INK.core} /><stop offset="1" stopColor={INK.shine} stopOpacity="0.75" /></linearGradient>
        <linearGradient id="boat-hull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={INK.signal} /><stop offset="1" stopColor={INK.pain} stopOpacity="0.8" /></linearGradient>
      </defs>
      {/* The sun and the sea. */}
      <g opacity={0.25 + 0.75 * whole}>
        {[26, 19, 13].map((radius) => <circle key={radius} cx="42" cy="44" r={radius} fill="var(--scene-lamp)" opacity={radius === 13 ? 0.9 : 0.16} />)}
        {[0, 1, 2].map((row) => (
          <path key={row} d={`M${-30 + Math.sin(time * 0.8 + row) * 6} ${160 + row * 13}q15 -7 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0`} fill="none" stroke={INK.shine} strokeWidth="2.6" strokeLinecap="round" opacity={0.75 - row * 0.2} />
        ))}
      </g>
      <g transform={float}>
        <g opacity={whole}>
          <path d={SAILS.left} fill="url(#boat-sail)" />
          <path d={SAILS.right} fill="url(#boat-sail)" />
          <path d="M99 24L99 126" stroke={INK.rim} strokeWidth="3" strokeLinecap="round" />
          <path d={HULL} fill="url(#boat-hull)" />
        </g>
        {edges > 0 && (
          <g fill="none" strokeLinecap="round">
            {PIECES.map(([x, y, toX, toY], index) => {
              const shown = edges * ramp(time, EDGES.start + 1 + index * 0.16, EDGES.start + 1.7 + index * 0.16);
              return (
                <g key={index} opacity={shown}>
                  <path d={`M${x} ${y}L${toX} ${toY}`} stroke={INK.shine} strokeWidth="9" opacity="0.2" />
                  <path d={`M${x} ${y}L${toX} ${toY}`} stroke={INK.shine} strokeWidth="3" />
                </g>
              );
            })}
          </g>
        )}
      </g>
      {halves > 0 && (
        <g opacity={halves}>
          <g clipPath="url(#boat-left)"><rect width="100" height="200" fill={INK.transmitter} opacity="0.18" rx="10" /><rect width="100" height="200" fill="url(#boat-dots)" opacity="0.7" /></g>
          <g clipPath="url(#boat-right)"><rect x="100" width="100" height="200" fill={INK.shine} opacity="0.14" rx="10" /><rect x="100" width="100" height="200" fill="url(#boat-lines)" opacity="0.6" /></g>
          <path d="M100 4L100 196" stroke="var(--color-text)" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
    </>
  );
}
