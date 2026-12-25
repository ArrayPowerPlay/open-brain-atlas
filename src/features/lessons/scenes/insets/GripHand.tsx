/**
 * Extra picture of "Moving your hand": above, the right hand of somebody who faces us closes around a cup; below, a motor
 * neuron releases its messenger on a muscle fibre, which shortens. At the end signals run back up the arm.
 */
import { handMovement, phaseRange } from '../../../../data/lessons/index.ts';
import { mix, pulse, ramp, scatter } from '../../drawing/motion.ts';
import { GlassLimbs, Glow, INK, trip } from './glow.tsx';
import { ARRIVE, RELEASE } from './timing.ts';

const FEEDBACK = phaseRange(handMovement, 'feedback');
/** After the messenger has crossed over, the muscle shortens and the hand closes. */
const CLOSE = { start: RELEASE + 0.7, end: RELEASE + 2.7 };
/** Four fingers in front of the cup: height, thickness, and how far they reach when open and closed. */
const FINGERS = [{ y: 42, width: 13, open: 66, closed: 124 }, { y: 57, width: 14, open: 70, closed: 131 }, { y: 72, width: 13.5, open: 68, closed: 127 }, { y: 86, width: 12, open: 63, closed: 116 }];
const RETURNS = [0, 1, 2].map((round) => FEEDBACK.start + 1.4 + round * 1.8);

/** Draws hand and muscle at a moment of the lesson. */
export function GripHand({ time }: { time: number }) {
  const close = ramp(time, CLOSE.start, CLOSE.end);
  const command = trip(time, ARRIVE - 0.9, 0.9);
  const active = pulse(time, RELEASE + 0.3, FEEDBACK.start + 1.6, 0.9);
  const left = mix(30, 44, close);
  const right = mix(184, 168, close);
  return (
    <>
      {/* The cup. */}
      <path d="M140 44q27 -2 25 20t-31 22" fill="none" stroke={INK.rim} strokeWidth="6" opacity="0.7" strokeLinecap="round" />
      <path d="M84 24L148 24L139 102Q116 109 93 102Z" fill={INK.glass} stroke={INK.rim} strokeWidth="2" strokeLinejoin="round" />
      <path d="M92 32L98 96" stroke={INK.shine} strokeWidth="5" strokeLinecap="round" opacity="0.3" />
      <ellipse cx="116" cy="24" rx="32" ry="6.5" fill={INK.signal} fillOpacity="0.4" stroke={INK.rim} strokeWidth="2" />
      {/* Arm, palm and fingers. */}
      <GlassLimbs
        lit={0.3 + 0.5 * close}
        limbs={[
          { d: 'M-14 74L36 68', width: 34 },
          { d: 'M44 50L44 80L56 80L56 50Z', width: 24, filled: true },
          ...FINGERS.map(({ y, width, open, closed }) => ({ d: `M54 ${y}Q${mix(open - 4, 88, close)} ${y - mix(9, 3, close)} ${mix(open + 20, closed, close)} ${mix(y - 10, y, close)}`, width })),
        ]}
      />
      {FINGERS.map(({ y, closed }, finger) => <Glow key={y} x={closed} y={y} size={9} strength={pulse(time, CLOSE.end - 0.4, FEEDBACK.end + 1, 0.8) * (0.6 + 0.25 * Math.sin(time * 2.4 + finger))} core={false} />)}
      {RETURNS.map((start) => {
        const { share, strength } = trip(time, start, 1.5);
        return <Glow key={start} x={mix(118, 2, share)} y={mix(58, 72, share)} size={14} strength={strength} />;
      })}
      {/* The end of the motor neuron, its messenger, and the muscle fibre. */}
      <GlassLimbs limbs={[{ d: `M-10 128Q60 122 108 137`, width: 7 }, { d: 'M94 139L122 139', width: 13 }]} lit={0.3 + 0.5 * command.strength} />
      <Glow x={mix(0, 108, command.share)} y={mix(126, 138, command.share)} size={17} strength={command.strength} />
      {Array.from({ length: 16 }, (_, index) => {
        const start = RELEASE + scatter(index) * 1.3;
        const { share, strength } = trip(time, start, 1.1);
        const x = 90 + scatter(index + 40) * 36;
        return <circle key={index} cx={x + Math.sin(share * 5 + index) * 2} cy={mix(147, 163, share)} r="2.1" fill={INK.transmitter} opacity={strength} />;
      })}
      <GlassLimbs limbs={[{ d: `M${left} 178L${right} 178`, width: mix(20, 26, close) }]} lit={0.3 + active} color={active > 0.02 ? INK.signal : INK.shine} />
      <g stroke={INK.rim} strokeWidth="2" opacity="0.55" strokeLinecap="round">
        {Array.from({ length: 15 }, (_, index) => {
          const x = mix(left, right, (index + 0.5) / 15);
          const half = mix(6.5, 9, close);
          return <path key={index} d={`M${x} ${178 - half}L${x} ${178 + half}`} />;
        })}
      </g>
    </>
  );
}
