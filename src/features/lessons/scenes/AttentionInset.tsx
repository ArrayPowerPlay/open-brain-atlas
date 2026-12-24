/**
 * The corner picture of the lesson on attention and choice: a glass traffic light above a road, and two bars that weigh
 * going now against waiting. When the light turns green, a small walker of light crosses. A pure function of the time.
 */
import { attentionDecision, phaseRange } from '../../../data/lessons/index.ts';
import { GlassBody, GlowBall, GlowLine } from '../drawing/Glow.tsx';
import { mix, ramp } from '../drawing/motion.ts';
import { GREEN, HELD, WALK } from './lifeTiming.ts';

const WEIGH = phaseRange(attentionDecision, 'weigh').start;

/** A bar of glass that is filled with light up to a share of its height. An arrow or a pause sign stands below it. */
function Bar({ x, share, color, sign }: { x: number; share: number; color: string; sign: string }) {
  const height = 84 * share;
  return (
    <>
      <GlassBody d={`M${x - 13} 26a8 8 0 0 1 8 -8h10a8 8 0 0 1 8 8v70a8 8 0 0 1 -8 8h-10a8 8 0 0 1 -8 -8Z`} light={0.05} />
      <rect x={x - 9} y={101 - height} width={18} height={height} rx={6} opacity={0.55} style={{ fill: color }} />
      <GlowLine d={`M${x - 6} ${103 - height}h12`} color={color} width={2.2} />
      <GlowLine d={sign} color={color} width={2.4} />
    </>
  );
}

/** Draws the corner picture at one moment. */
export function AttentionInset({ time }: { time: number }) {
  const green = ramp(time, GREEN, GREEN + 0.6);
  // The two sides sway while they are weighed, then waiting wins; at green, going is safe.
  const doubt = ramp(time, WEIGH + 1.6, WEIGH + 3) * (1 - ramp(time, HELD.start, HELD.end));
  const sway = 0.13 * Math.sin((time - WEIGH) * 2.1) * doubt;
  const held = ramp(time, HELD.start, HELD.end);
  const go = mix(mix(0.3, 0.6, ramp(time, WEIGH + 1.6, WEIGH + 3)), 0.28, held) + sway;
  const wait = mix(mix(0.3, 0.6, ramp(time, WEIGH + 1.6, WEIGH + 3)), 0.9, held) - sway;
  const walk = ramp(time, WALK.start, WALK.end);
  const step = Math.sin(walk * Math.PI * 5) * (walk > 0 && walk < 1 ? 1 : 0);
  return (
    <>
      <GlassBody d="M20 30a14 14 0 0 1 14 -14h16a14 14 0 0 1 14 14v60a14 14 0 0 1 -14 14h-16a14 14 0 0 1 -14 -14Z" light={0.15} />
      <GlowLine d="M42 106V134" color="var(--glass-rim)" width={3} calm />
      <GlowBall x={42} y={40} r={12} color="var(--color-wrong)" strength={mix(1, 0.14, green)} />
      <GlowBall x={42} y={80} r={12} color="var(--color-correct)" strength={mix(0.14, 1, green)} />
      <Bar x={112} share={mix(go, 0.92, green)} color="var(--scene-signal)" sign="M103 119h17M114 113l6 6l-6 6" />
      <Bar x={158} share={mix(wait, 0.16, green)} color="var(--glow-primary)" sign="M154 112v14M162 112v14" />
      <GlowLine d="M12 142H188M12 190H188" color="var(--glass-rim)" width={2} calm />
      <GlowLine d="M30 148v36M58 148v36M86 148v36M114 148v36M142 148v36M170 148v36" color="var(--glow-secondary)" width={5} strength={0.4 + 0.25 * green} calm />
      <GlowBall x={mix(16, 184, walk)} y={166 - Math.abs(step) * 4} r={6} />
    </>
  );
}
