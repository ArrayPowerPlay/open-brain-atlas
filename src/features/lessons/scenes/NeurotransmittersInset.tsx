/**
 * The corner picture of the lesson on neurotransmitters: a nerve ending that gives acetylcholine to an arm muscle, which
 * contracts; later the same chemical reaches a heart as well, which beats more slowly. A pure function of the time.
 */
import { neurotransmitters, phaseRange } from '../../../data/lessons/index.ts';
import { GlassBody, GlowBall, GlowLine } from '../drawing/Glow.tsx';
import { clamp01, mix, pulse, ramp, scatter } from '../drawing/motion.ts';

const MUSCLE = phaseRange(neurotransmitters, 'acetylcholine');
const RECEPTORS = phaseRange(neurotransmitters, 'receptors');
/** Moments at which the nerve ending of the muscle releases its chemical. */
const RELEASES = [MUSCLE.start + 3, MUSCLE.start + 5.4, RECEPTORS.start + 2, RECEPTORS.start + 4.6];
/** When the chemical starts to reach the heart, and how long the heart takes to slow down. */
const HEART = { from: RECEPTORS.start + 2, slowing: 1.6 };
/** Beats per second of the heart, before and after. */
const BEAT = { before: 1.3, after: 0.65 };

/** Returns how far the muscle has contracted. */
const contraction = (time: number) => RELEASES.reduce((sum, start) => sum + pulse(time, start + 0.55, start + 2.1, 0.5), 0);

/** Returns the beats counted since the start. The rate changes smoothly, so the heart never jumps. */
function beatsAt(time: number): number {
  const share = clamp01((time - HEART.from - 0.6) / HEART.slowing);
  const after = Math.max(0, time - HEART.from - 0.6 - HEART.slowing);
  // The integral of a rate that falls evenly from `before` to `after`.
  const during = share * HEART.slowing * BEAT.before - (share * share * HEART.slowing * (BEAT.before - BEAT.after)) / 2;
  return Math.min(time, HEART.from + 0.6) * BEAT.before + during + after * BEAT.after;
}

/** Returns the squeeze of a heart, 0 to 1, from the number of beats. */
const squeeze = (beats: number) => Math.max(0, Math.sin(beats * Math.PI * 2)) ** 3;

/** Small balls of the chemical that cross from a nerve ending to the cell below it. */
function Drops({ time, starts, x, y, reach }: { time: number; starts: readonly number[]; x: number; y: number; reach: number }) {
  return starts.map((start) =>
    [0, 1, 2, 3, 4].map((index) => {
      const age = time - start - index * 0.05;
      if (age <= 0 || age >= 1.2) return null;
      const across = x + (index - 2) * mix(3, 9, ramp(age, 0, 0.6)) + (scatter(index + start) - 0.5) * 3;
      return <GlowBall key={`${start} ${index}`} x={across} y={y + reach * ramp(age, 0, 0.6)} r={2.4} color="var(--scene-transmitter)" strength={pulse(age, 0, 1.2, 0.25)} />;
    }),
  );
}

/** A nerve that comes down from above and ends in a small foot. A signal runs along it before each release. */
function Nerve({ x, time, starts }: { x: number; time: number; starts: readonly number[] }) {
  return (
    <>
      <GlowLine d={`M${x - 10} -6C${x - 14} 14 ${x + 2} 20 ${x} 38`} color="var(--glow-secondary)" width={2.4} calm />
      <GlassBody d={`M${x - 3} 34C${x - 4} 42 ${x - 14} 44 ${x - 14} 50C${x - 14} 55 ${x + 14} 55 ${x + 14} 50C${x + 14} 44 ${x + 4} 42 ${x + 3} 34Z`} color="var(--glow-secondary)" light={0.5} />
      {starts.map((start) => {
        const share = clamp01((time - start + 0.7) / 0.7);
        return <GlowBall key={start} x={x - 10 * (1 - share) - 4 * Math.sin(share * Math.PI)} y={-6 + 48 * share} r={2.6} strength={pulse(time, start - 0.7, start + 0.15, 0.2)} />;
      })}
    </>
  );
}

/** Draws the corner picture at one moment. */
export function NeurotransmittersInset({ time }: { time: number }) {
  // The muscle moves aside to make room for the heart.
  const share = ramp(time, RECEPTORS.start + 0.2, RECEPTORS.start + 1.4);
  const x = mix(100, 52, share);
  const size = mix(1, 0.78, share);
  const pull = contraction(time);
  const [half, belly] = [58 - 13 * pull, 21 + 9 * pull];
  const fibres = [-0.62, -0.3, 0, 0.3, 0.62];
  const beat = squeeze(beatsAt(time));
  const heartStarts = [HEART.from, HEART.from + 2.6];
  return (
    <>
      <g transform={`translate(${x.toFixed(2)} ${mix(24, 34, share).toFixed(2)}) scale(${size.toFixed(3)})`}>
        <Nerve x={0} time={time} starts={RELEASES} />
        <g transform="translate(0 94) rotate(-14)">
          <GlassBody d={`M${-half} 0C${-half * 0.6} ${-belly} ${half * 0.6} ${-belly} ${half} 0C${half * 0.6} ${belly} ${-half * 0.6} ${belly} ${-half} 0Z`} color="var(--scene-juice)" light={0.25 + 0.6 * pull}>
            {fibres.map((place) => (
              <GlowLine key={place} d={`M${-half} 0C${-half * 0.6} ${belly * place} ${half * 0.6} ${belly * place} ${half} 0`} color="var(--scene-juice)" width={1} strength={0.4 + 0.5 * pull} calm />
            ))}
          </GlassBody>
          <GlowLine d={`M${-half} 0L${-half - 14} 0M${half} 0L${half + 14} 0`} color="var(--glass-rim)" width={3} calm />
        </g>
        <Drops time={time} starts={RELEASES} x={0} y={56} reach={18} />
      </g>
      {share > 0 && (
        <g transform="translate(148 34) scale(0.78)" opacity={share}>
          <Nerve x={0} time={time} starts={heartStarts} />
          <GlassBody
            transform={`translate(0 98) scale(${(1 - 0.09 * beat).toFixed(3)})`}
            d="M0 30C-10 20-34 8-34-12C-34-27-14-32 0-16C14-32 34-27 34-12C34 8 10 20 0 30Z"
            color="var(--scene-inhibit)"
            light={0.25 + 0.55 * beat}
          />
          <Drops time={time} starts={heartStarts} x={0} y={56} reach={22} />
        </g>
      )}
      {share > 0 && (
        <g opacity={share}>
          {/* What the chemical does here, as a sign and not only in colour. */}
          <GlowLine d="M52 166v16M44 174h16" color="var(--scene-signal)" width={3} />
          <GlowLine d="M140 174h16" color="var(--scene-inhibit)" width={3} />
        </g>
      )}
    </>
  );
}
