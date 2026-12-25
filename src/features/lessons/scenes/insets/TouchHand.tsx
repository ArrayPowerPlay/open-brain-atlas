/**
 * Extra picture of "Touch and pain": the left hand, seen from its back. It is stroked, shows where its receptors are
 * packed, and is pricked by a thorn. Signals run from the fingertip to the wrist.
 */
import { phaseRange, touchPain } from '../../../../data/lessons/index.ts';
import { mix, pulse, ramp } from '../../drawing/motion.ts';
import { cubicPath, GlassLimbs, Glow, INK, onCubic, trip, type Limb } from './glow.tsx';

/** Wrist, palm and fingers. */
const HAND: readonly Limb[] = [
  { d: 'M97 146L97 212', width: 38 },
  { d: 'M82 104L88 142L110 142L116 106Z', width: 32, filled: true },
  { d: 'M75 104L60 66', width: 15 },
  { d: 'M88 96L81 44', width: 17 },
  { d: 'M103 94L104 32', width: 18 },
  { d: 'M118 98L127 46', width: 17 },
  { d: 'M116 138Q138 126 156 98', width: 18 },
];
const NAILS = [[59, 63], [80.5, 41], [104, 29], [127.5, 43], [157, 96]] as const;
/** The nerve from the tip of the index finger to the wrist. */
const NERVE = [{ x: 127, y: 46 }, { x: 119, y: 92 }, { x: 100, y: 118 }, { x: 97, y: 204 }] as const;
const TIP = NERVE[0];

const TOUCH = phaseRange(touchPain, 'touch');
const CROSSING = phaseRange(touchPain, 'crossing');
const MAP = phaseRange(touchPain, 'body-map');
const PAIN = phaseRange(touchPain, 'pain');
/** When the touch begins, how long each stroke takes, and when the thorn arrives. */
const STROKE = { start: TOUCH.start + 1.2, seconds: 1.5, times: 6 };
const PRICK = PAIN.start + 1.3;
/** Trips along the nerve: start and length in seconds. The slow one belongs to the second wave of pain. */
const TOUCHES = Array.from({ length: STROKE.times }, (_, index) => STROKE.start + 0.3 + index * STROKE.seconds);
const FAST = { start: PRICK + 0.15, seconds: 0.8 };
const SLOW = { start: PRICK + 0.35, seconds: 3.2 };

/** Receptors in the fingertips, as places around the middle of each tip. */
const RECEPTORS = NAILS.flatMap(([x, y], finger) =>
  Array.from({ length: 9 }, (_, index) => {
    const angle = index * 2.4 + finger;
    const reach = 1.9 * Math.sqrt(index);
    return { x: x + Math.cos(angle) * reach, y: y + 3 + Math.sin(angle) * reach * 1.25, delay: finger * 0.18 + index * 0.05 };
  }),
);

/** Draws the hand at a moment of the lesson. */
export function TouchHand({ time }: { time: number }) {
  const stroking = pulse(time, STROKE.start - 0.6, STROKE.start + STROKE.seconds * STROKE.times, 0.7);
  const swing = Math.cos(((time - STROKE.start) / STROKE.seconds) * Math.PI * 2);
  const receptors = pulse(time, MAP.start + 1.2, MAP.end, 0.8);
  const thorn = pulse(time, PAIN.start + 0.5, PAIN.end - 0.4, 0.6);
  const near = ramp(time, PRICK - 0.7, PRICK);
  const hurt = pulse(time, PRICK - 0.05, PAIN.end, 0.7);
  const trips = [...TOUCHES.map((start) => ({ start, seconds: 1.1, size: 13, color: INK.signal })), { ...FAST, size: 17, color: INK.pain }, { ...SLOW, size: 14, color: INK.second }];
  return (
    <>
      <GlassLimbs limbs={HAND} lit={0.25 + 0.4 * receptors + 0.2 * hurt} />
      <path d={cubicPath(NERVE)} fill="none" stroke={INK.signal} strokeWidth={1.6} strokeLinecap="round" opacity={0.4 + 0.25 * pulse(time, TOUCH.start, CROSSING.end, 1)} />
      {receptors > 0 && RECEPTORS.map(({ x, y, delay }) => <circle key={`${x},${y}`} cx={x} cy={y} r={1.25} fill={INK.core} stroke={INK.signal} strokeWidth={0.7} opacity={receptors * ramp(time, MAP.start + 1.2 + delay, MAP.start + 1.8 + delay)} />)}
      {receptors > 0 && NAILS.map(([x, y]) => <Glow key={x} x={x} y={y + 3} size={14} strength={receptors * 0.8} core={false} />)}
      <Glow {...TIP} size={20} strength={stroking * 0.45 + hurt * (0.7 + 0.15 * Math.cos((time - PRICK) * 3))} color={hurt > 0 ? INK.pain : INK.signal} core={false} />
      {trips.map(({ start, seconds, size, color }) => {
        const { share, strength } = trip(time, start, seconds);
        return <Glow key={start} {...onCubic(NERVE, share)} size={size} strength={strength} color={color} />;
      })}
      {/* A small soft ball of light that strokes the fingertip. */}
      <g opacity={stroking} transform={`translate(${mix(136, 146, 0.5 + 0.5 * swing)} ${38 + 9 * swing})`}>
        <circle r={11} fill={INK.shine} opacity={0.2} />
        <circle r={7} fill={INK.shine} opacity={0.5} />
        <circle cx={-2} cy={-2} r={2.4} fill={INK.core} />
      </g>
      <g opacity={thorn} transform={`translate(${mix(26, 0, near)} ${mix(-15, 0, near)})`}>
        <path d="M130 41Q152 33 176 10Q184 18 178 28Q156 40 130 41Z" fill={INK.pain} opacity={0.85} />
        <path d="M134 39.5Q156 32 176 15" fill="none" stroke={INK.core} strokeWidth={1.4} opacity={0.75} strokeLinecap="round" />
      </g>
    </>
  );
}
