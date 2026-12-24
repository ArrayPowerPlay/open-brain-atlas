/**
 * The corner picture of the lesson on fear: a heart between two lungs, all of glass. Both speed up while the alarm lasts
 * and slow down again. A pure function of the time.
 */
import { GlassBody, GlowLine } from '../drawing/Glow.tsx';
import { mix, ramp, rampArea } from '../drawing/motion.ts';
import { RACE, SETTLE } from './lifeTiming.ts';

/** Returns how alarmed the body is, 0 to 1. */
const alarm = (time: number) => ramp(time, RACE.start, RACE.end) * (1 - ramp(time, SETTLE.start, SETTLE.end));

/** Returns the turns counted since the start, for a rate that follows the alarm. It never jumps. */
const turns = (time: number, rest: number, extra: number) => time * rest + extra * (rampArea(time, RACE.start, RACE.end) - rampArea(time, SETTLE.start, SETTLE.end));

const LUNG = 'M-8 -46C-24 -50 -44 -14 -46 22C-46 42 -30 40 -16 32C-6 26 -6 6 -6 -14Z';
const HEART = 'M0 26C-9 17-28 7-28-10C-28-22-12-26 0-13C12-26 28-22 28-10C28 7 9 17 0 26Z';

/** Draws the corner picture at one moment. */
export function FearInset({ time }: { time: number }) {
  const strength = alarm(time);
  const breath = 0.5 - 0.5 * Math.cos(turns(time, 0.28, 0.42) * Math.PI * 2);
  const beat = Math.max(0, Math.sin(turns(time, 1.05, 1.15) * Math.PI * 2)) ** 3;
  const size = 1.12 + 0.12 * breath;
  return (
    <g transform="translate(100 104)">
      <GlowLine d="M0 -92V-62M0 -62C-4 -50 -16 -44 -24 -34M0 -62C4 -50 16 -44 24 -34" color="var(--glass-rim)" width={3} strength={0.8} calm />
      {[1, -1].map((side) => (
        <GlassBody key={side} d={LUNG} transform={`translate(${-14 * side} 2) scale(${(side * size).toFixed(4)} ${size.toFixed(4)})`} color="var(--glow-primary)" light={0.12 + 0.4 * breath}>
          <GlowLine d="M-10 -34C-18 -14 -22 0 -28 18M-15 -20C-24 -14 -30 -8 -34 2M-20 -2C-20 10 -18 16 -16 22" color="var(--glow-primary)" width={1.1} strength={0.45} calm />
        </GlassBody>
      ))}
      <GlassBody d={HEART} transform={`translate(0 20) scale(${(1.02 - 0.1 * beat).toFixed(4)})`} color="var(--scene-juice)" light={mix(0.3, 0.5, strength) + 0.45 * beat} />
    </g>
  );
}
