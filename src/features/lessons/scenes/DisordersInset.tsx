/**
 * The corner picture of the step on Alzheimer's disease: two branches of neurons that meet at synapses. Clumps of protein
 * gather between them, and one synapse after another fades. A pure function of the time.
 */
import { brainDisorders, phaseRange } from '../../../data/lessons/index.ts';
import { GlowBall, GlowLine } from '../drawing/Glow.tsx';
import { mix, ramp, scatter } from '../drawing/motion.ts';

const START = phaseRange(brainDisorders, 'alzheimers').start;
/** Where synapses sit along the branches, and in which order they go. Some last. */
const SYNAPSES = [22, 50, 78, 106, 134, 162, 186].map((x, index) => ({ x, goes: [3, 1, undefined, 0, 2, undefined, 4][index] }));
const CLUMPS = [{ x: 104, y: 92 }, { x: 52, y: 100 }, { x: 142, y: 104 }];
/** Every clump is a heap of small grains. */
const GRAINS = Array.from({ length: 9 }, (_, index) => ({
  turn: index * 2.4,
  away: 4 + 1.9 * index,
  size: 3.2 + 1.8 * scatter(index + 5),
}));

const upper = (x: number) => 52 + 5 * Math.sin(x / 25);
const lower = (x: number) => 148 + 5 * Math.sin(x / 21 + 2);
/** Returns the course of a branch as path data. */
const branch = (y: (x: number) => number) => Array.from({ length: 33 }, (_, index) => index * 6.25).map((x, index) => `${index ? 'L' : 'M'}${x.toFixed(1)} ${y(x).toFixed(1)}`).join('');

/** Draws the corner picture at one moment. */
export function DisordersInset({ time }: { time: number }) {
  const at = time - START;
  return (
    <>
      <GlowLine d={branch(upper)} color="var(--glow-secondary)" width={6} calm />
      <GlowLine d={branch(lower)} color="var(--glow-secondary)" width={6} calm />
      {SYNAPSES.map(({ x, goes }) => {
        const left = goes === undefined ? 1 : 1 - ramp(at, 2.6 + goes * 0.75, 4.2 + goes * 0.75);
        // What withers draws back to its branch.
        const reach = mix(12, 38, left);
        return (
          <g key={x} opacity={mix(0.3, 1, left)}>
            <GlowLine d={`M${x} ${upper(x).toFixed(1)}V${(upper(x) + reach).toFixed(1)}`} color="var(--glow-secondary)" width={2.4} calm />
            <GlowLine d={`M${x} ${lower(x).toFixed(1)}V${(lower(x) - reach).toFixed(1)}`} color="var(--glow-secondary)" width={2.4} calm />
            <GlowBall x={x} y={100} r={4.6} color="var(--glow-primary)" strength={left} />
          </g>
        );
      })}
      {CLUMPS.map(({ x, y }, clump) =>
        GRAINS.map(({ turn, away, size }, index) => {
          const come = ramp(at, 1.5 + clump * 0.5 + index * 0.14, 3 + clump * 0.5 + index * 0.2);
          const distance = away * mix(2.6, 0.72, come);
          return <circle key={`${clump}-${index}`} cx={(x + distance * Math.cos(turn + clump)).toFixed(2)} cy={(y + distance * Math.sin(turn + clump)).toFixed(2)} r={size} opacity={0.85 * come} style={{ fill: 'var(--color-text-muted)', stroke: 'var(--color-text)', strokeWidth: 0.8 }} />;
        }),
      )}
    </>
  );
}
