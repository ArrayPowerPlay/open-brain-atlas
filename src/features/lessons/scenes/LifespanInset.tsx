/**
 * The corner picture of the lesson on the changing brain: a branch of a neuron whose synapses come and go, an axon that gets
 * its myelin, and a line of ages below on which the stretch that is told lights up. A pure function of the time.
 */
import { brainLifespan, phaseRange } from '../../../data/lessons/index.ts';
import { GlassBody, GlowBall, GlowLine } from '../drawing/Glow.tsx';
import { mix, pulse, ramp, rampArea, scatter } from '../drawing/motion.ts';

type Phase = (typeof brainLifespan.phases)[number]['id'];
const start = (phase: Phase) => phaseRange(brainLifespan, phase).start;

/** A toddler has 15 synapses here and an adult 10, half as many again as in the text. The last one is learned later. */
const SYNAPSES = Array.from({ length: 16 }, (_, index) => ({
  x: 20 + index * 10.6,
  up: index % 2 === 0,
  born: start('bloom') + 1.4 + scatter(index + 3) * 3.6,
  /** Trimmed ones leave one after another. */
  gone: [2, 5, 7, 11, 14].includes(index) ? start('pruning') + 1.6 + scatter(index + 20) * 2.8 : undefined,
}));
const NEW = 9;
/** The one that is given up while the new one grows, and those that weaken in old age. */
const LEFT = 3;
const WEAK = [6, 12];

/** Returns how strong a synapse is at a moment: 0 is absent, 1 the usual size. */
function strengthOf(index: number, time: number): number {
  const { born, gone } = SYNAPSES[index]!;
  if (index === NEW) return 1.25 * ramp(time, start('adult') + 2, start('adult') + 4);
  let strength = 0.8 * ramp(time, born, born + 1.2);
  if (gone !== undefined) return strength * (1 - ramp(time, gone, gone + 1.4));
  strength += 0.35 * ramp(time, start('pruning') + 2, start('pruning') + 5);
  if (index === LEFT) strength *= 1 - ramp(time, start('adult') + 3.2, start('adult') + 5);
  if (WEAK.includes(index)) strength *= 1 - 0.8 * ramp(time, start('old-age') + 1.8, start('old-age') + 5);
  return strength;
}

/** Height of the branch at a place. */
const branchY = (x: number) => 66 + 4 * Math.sin(x / 26);

/** The ages on the line. They stand at even distances, so the line is not to scale. */
const AGES = [0, 2, 12, 20, 40, 60, 80];
const ageX = (index: number) => 16 + index * 28;
/** Which stretch of the line each step is about, as places in AGES. */
const STRETCHES: Record<Phase, readonly [number, number]> = { bloom: [0, 1], pruning: [1, 3], myelin: [0, 4], teens: [2, 3], adult: [3, 5], 'old-age': [5, 6] };

/** Returns one end of the lit stretch. It glides from step to step. */
const stretchEnd = (time: number, end: 0 | 1) =>
  brainLifespan.phases.slice(1).reduce((place, { id }) => mix(place, STRETCHES[id][end], ramp(time, start(id) + 0.2, start(id) + 1.6)), STRETCHES.bloom[end]);

/** Draws the corner picture at one moment. */
export function LifespanInset({ time }: { time: number }) {
  const wrapped = ramp(time, start('myelin') + 1.2, start('myelin') + 5.5);
  // The signal runs three times as fast once the axon is wrapped, and a little slower in old age.
  const runs = time * 0.22 + 0.44 * rampArea(time, start('myelin') + 1.2, start('myelin') + 5.5) - 0.1 * rampArea(time, start('old-age') + 1.5, start('old-age') + 5);
  const run = runs % 1;
  return (
    <>
      <GlowLine d={`M8 ${branchY(8).toFixed(1)}${Array.from({ length: 31 }, (_, index) => 8 + index * 6.2).map((x) => `L${x.toFixed(1)} ${branchY(x).toFixed(1)}`).join('')}`} color="var(--glow-secondary)" width={4.5} calm />
      {SYNAPSES.map(({ x, up }, index) => {
        const strength = strengthOf(index, time);
        if (strength <= 0.01) return null;
        const away = up ? -1 : 1;
        const tip = branchY(x) + away * 17 * Math.min(1, strength);
        const shown = Math.min(1, strength * 1.4);
        const fresh = index === NEW ? pulse(time, start('adult') + 2, start('old-age') + 1, 1) : 0;
        return (
          <g key={x} opacity={shown}>
            <GlowLine d={`M${x} ${branchY(x).toFixed(1)}V${tip.toFixed(1)}`} color="var(--glow-secondary)" width={1.8} calm />
            <GlowLine d={`M${x} ${(tip + away * 9).toFixed(1)}q${away * 2} ${away * 9} ${index % 3 === 0 ? 5 : -4} ${away * 17}`} color="var(--glow-primary)" width={1.2} strength={0.6} calm />
            <GlowBall x={x} y={tip + away * 5} r={1.4 + 1.9 * strength} color={fresh > 0 ? 'var(--scene-signal)' : 'var(--glow-primary)'} strength={0.75 + 0.25 * fresh} />
          </g>
        );
      })}
      <GlowLine d="M8 132H192" color="var(--glass-rim)" width={1.8} calm />
      {[0, 1, 2, 3, 4].map((index) => {
        const share = ramp(wrapped, index * 0.14, index * 0.14 + 0.44);
        const half = 15 * share;
        const x = 28 + index * 36;
        return share > 0 && <GlassBody key={index} d={`M${x - half} 125H${x + half}q4 7 0 14H${x - half}q-4 -7 0 -14Z`} light={0.35} strength={share} />;
      })}
      <GlowBall x={mix(8, 192, run)} y={132} r={3.4} strength={pulse(run, 0, 1, 0.12)} />
      <GlowLine d={`M${ageX(0)} 166H${ageX(AGES.length - 1)}${AGES.map((_, index) => `M${ageX(index)} 162v8`).join('')}`} color="var(--glass-rim)" width={1.3} strength={0.6} calm />
      <GlowLine d={`M${ageX(stretchEnd(time, 0)).toFixed(1)} 166H${ageX(stretchEnd(time, 1)).toFixed(1)}`} color="var(--scene-signal)" width={3.4} />
      {AGES.map((age, index) => <text key={age} x={ageX(index)} y={189} textAnchor="middle" style={{ fill: 'var(--color-text)', fontSize: 15 }}>{age}</text>)}
    </>
  );
}
