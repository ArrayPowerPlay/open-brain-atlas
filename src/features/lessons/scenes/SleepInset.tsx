/**
 * The corner picture of the lesson on sleep: a running line of brain waves, small and fast while awake and in REM sleep,
 * large and slow in deep sleep. At the end it gives way to the course of a night. A pure function of the time.
 */
import { phaseRange, sleep } from '../../../data/lessons/index.ts';
import { GlowBall, GlowLine } from '../drawing/Glow.tsx';
import { mix, ramp } from '../drawing/motion.ts';

const DEEP = phaseRange(sleep, 'deep-sleep');
const REM = phaseRange(sleep, 'rem');
const NIGHT = phaseRange(sleep, 'night');
const [LEFT, RIGHT] = [12, 188];
/** Seconds that fit into the width of the picture. */
const SPAN = 4.2;

/** Returns how deep the sleep is at a moment of the scene, 0 to 1. */
const depth = (time: number) => ramp(time, DEEP.start - 2.5, DEEP.start + 1.5) * (1 - ramp(time, REM.start - 0.2, REM.start + 1.8));

/** Returns the height of the wave at a moment: a sum of steady waves whose shares change with the depth of sleep. */
function wave(time: number): number {
  const deep = depth(time);
  const fast = Math.sin(time * 21) * 0.4 + Math.sin(time * 33 + 1) * 0.35 + Math.sin(time * 14.3 + 2) * 0.35;
  const slow = Math.sin(time * 5.6) + 0.22 * Math.sin(time * 11.2 + 0.8);
  return mix(8, 3.2, deep) * fast + 38 * deep * slow;
}

/** The night in hours: when each stretch of REM sleep starts and how long it lasts. */
const NIGHT_HOURS = 7.7;
const REM_STRETCHES = [[1.3, 0.13], [2.75, 0.22], [4.2, 0.32], [5.65, 0.44], [7.1, 0.6]] as const;
const hourX = (hour: number) => LEFT + (hour / NIGHT_HOURS) * (RIGHT - LEFT);
/** Returns the height of the night's line: up during REM, down in the sleep between, which gets lighter towards morning. */
function nightY(hour: number): number {
  const rem = REM_STRETCHES.reduce((sum, [start, length]) => sum + ramp(hour, start - 0.12, start) * (1 - ramp(hour, start + length, start + length + 0.12)), 0);
  return mix(150 - 30 * ramp(hour, 1.5, 7), 58, Math.min(1, rem));
}
const line = (points: number, at: (share: number) => readonly [number, number]) =>
  Array.from({ length: points + 1 }, (_, index) => at(index / points)).map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
const nightLine = (from: number, to: number) => line(Math.max(2, Math.ceil((to - from) * 40)), (share) => [hourX(mix(from, to, share)), nightY(mix(from, to, share))]);

/** Draws the corner picture at one moment. */
export function SleepInset({ time }: { time: number }) {
  const night = ramp(time, NIGHT.start + 0.2, NIGHT.start + 1.2);
  const hour = NIGHT_HOURS * ramp(time, NIGHT.start + 1.4, NIGHT.end - 1);
  return (
    <>
      {night < 1 && (
        <g opacity={1 - night}>
          <GlowLine d={`M${LEFT} 100H${RIGHT}`} color="var(--glass-rim)" width={1} strength={0.35} calm />
          <GlowLine d={line(150, (share) => [mix(LEFT, RIGHT - 8, share), 100 - wave(time - SPAN * (1 - share))])} width={2} />
          <GlowBall x={RIGHT - 8} y={100 - wave(time)} r={4} />
        </g>
      )}
      {night > 0 && (
        <g opacity={night}>
          <GlowLine d={nightLine(0, NIGHT_HOURS)} color="var(--glass-rim)" width={1.4} strength={0.35} calm />
          {hour > 0.05 && <GlowLine d={nightLine(0, hour)} color="var(--glow-secondary)" width={2} />}
          {REM_STRETCHES.map(([start, length]) => {
            const reached = Math.min(hour, start + length);
            return reached > start + 0.01 && <GlowLine key={start} d={`M${hourX(start)} 58H${hourX(reached)}`} width={5} />;
          })}
          {REM_STRETCHES.map(([start, length], index) => (
            <GlowLine key={start} d={`M${hourX(index === 0 ? 0 : REM_STRETCHES[index - 1]![0] + REM_STRETCHES[index - 1]![1]) + 2} 176H${hourX(start + length) - 2}M${hourX(start + length) - 2} 172v8`} color="var(--glass-rim)" width={1.4} strength={0.7} calm />
          ))}
          <GlowBall x={hourX(hour)} y={nightY(hour)} r={4} />
          <text x={LEFT} y={40} style={{ fill: 'var(--color-text)', fontSize: 17 }}>REM</text>
        </g>
      )}
    </>
  );
}
