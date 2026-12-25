/**
 * Extra picture of "Touch and pain": the left hand, seen from its back. It is stroked, shows where its receptors are
 * packed, and is pricked by a thorn. Signals run from the fingertip to the wrist.
 */
import { phaseRange, touchPain } from '../../../../data/lessons/index.ts';
import { mix, pulse, ramp } from '../../drawing/motion.ts';
import { pointAt, smoothPath } from '../../drawing/geometry.ts';
import { GlassBody, Glow, INK, trip } from './glow.tsx';
import { CREASES, FINGERS, KNUCKLES, LAYERS, NAILS, NERVE, PRICK_AT, RECEPTORS, strokePlace, TENDONS } from './touchHandShape.ts';

const TIPS = FINGERS.map(({ joints }) => joints.at(-1)!);
const TIP = TIPS[3]!;
const NERVE_PATH = smoothPath(NERVE);
const LIGHT = { from: { x: 55, y: 20 }, to: { x: 140, y: 190 } };
/** A soft light on the upper left side of every finger bone, away from the joints. */
const SHINES = FINGERS.flatMap(({ joints, radii }) => joints.slice(1).map((to, index) => [0.32, 0.72].map((share) => ({ x: mix(joints[index]!.x, to.x, share) - radii[index]! * 0.4, y: mix(joints[index]!.y, to.y, share) }))));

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

/** Draws the hand at a moment of the lesson. */
export function TouchHand({ time }: { time: number }) {
  const stroking = pulse(time, STROKE.start - 0.6, STROKE.start + STROKE.seconds * STROKE.times, 0.7);
  const swing = Math.cos(((time - STROKE.start) / STROKE.seconds) * Math.PI * 2);
  const receptors = pulse(time, MAP.start + 1.2, MAP.end, 0.8);
  const thorn = pulse(time, PAIN.start + 0.5, PAIN.end - 0.4, 0.6);
  const near = ramp(time, PRICK - 0.7, PRICK);
  const hurt = pulse(time, PRICK - 0.05, PAIN.end, 0.7);
  const ball = strokePlace(0.5 + 0.5 * swing, 6.4);
  const trips = [...TOUCHES.map((start) => ({ start, seconds: 1.1, size: 13, color: INK.signal })), { ...FAST, size: 17, color: INK.pain }, { ...SLOW, size: 14, color: INK.second }];
  return (
    <>
      <defs>
        <linearGradient id="touch-arm" x1="0" y1="0" x2="0" y2="1"><stop offset="0.76" stopColor="#fff" /><stop offset="1" stopColor="#000" /></linearGradient>
        <mask id="touch-fade" maskUnits="userSpaceOnUse" x="0" y="-10" width="200" height="214"><rect y="-10" width="200" height="214" fill="url(#touch-arm)" /></mask>
      </defs>
      <g mask="url(#touch-fade)">
        <GlassBody layers={LAYERS} light={LIGHT} lit={0.15 + 0.4 * receptors + 0.2 * hurt} />
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {TENDONS.map(({ from, to }) => (
            <g key={to.x} stroke={INK.rim}>
              <path d={`M${from.x} ${from.y}L${to.x} ${to.y}`} strokeWidth="5" opacity="0.045" />
              <path d={`M${mix(from.x, to.x, 0.35)} ${mix(from.y, to.y, 0.35)}L${to.x} ${to.y}`} strokeWidth="2.6" opacity="0.07" />
              <path d={`M${mix(from.x, to.x, 0.55)} ${mix(from.y, to.y, 0.55)}L${to.x} ${to.y}`} strokeWidth="1" opacity="0.14" />
            </g>
          ))}
          {SHINES.map((line, bone) => (
            <g key={bone} stroke={INK.rim}>
              <path d={smoothPath(line)} strokeWidth="4" opacity="0.1" />
              <path d={smoothPath(line)} strokeWidth="1.6" opacity="0.22" />
            </g>
          ))}
          {KNUCKLES.map((d) => <path key={d} d={d} stroke={INK.rim} strokeWidth="1.1" opacity="0.28" />)}
          {CREASES.map((d) => <path key={d} d={d} stroke={INK.rim} strokeWidth="0.9" opacity="0.5" />)}
        </g>
        {NAILS.map(({ name, at, turn, width, length }) => (
          <path
            key={name} transform={`translate(${at.x} ${at.y}) rotate(${turn})`}
            d={`M${-width} ${length * 0.35}V${-length * 0.35}Q${-width} ${-length} 0 ${-length}T${width} ${-length * 0.35}V${length * 0.35}Q${width} ${length} 0 ${length}T${-width} ${length * 0.35}Z`}
            fill={INK.rim} fillOpacity="0.3" stroke={INK.rim} strokeWidth="0.8" strokeOpacity="0.75"
          />
        ))}
        <path d={NERVE_PATH} fill="none" stroke={INK.signal} strokeWidth={4} strokeLinecap="round" opacity={0.1} />
        <path d={NERVE_PATH} fill="none" stroke={INK.signal} strokeWidth={1.4} strokeLinecap="round" opacity={0.5 + 0.25 * pulse(time, TOUCH.start, CROSSING.end, 1)} />
      </g>
      {receptors > 0 && RECEPTORS.map(({ x, y, finger, order }) => {
        const start = MAP.start + 1.2 + finger * 0.18 + order * 0.05;
        return <circle key={`${x},${y}`} cx={x} cy={y} r={1.1} fill={INK.core} stroke={INK.signal} strokeWidth={0.6} opacity={receptors * ramp(time, start, start + 0.6)} />;
      })}
      {receptors > 0 && TIPS.map((tip) => <Glow key={tip.x} {...tip} size={14} strength={receptors * 0.8} core={false} />)}
      <Glow {...TIP} size={20} strength={stroking * 0.45 + hurt * (0.7 + 0.15 * Math.cos((time - PRICK) * 3))} color={hurt > 0 ? INK.pain : INK.signal} core={false} />
      {trips.map(({ start, seconds, size, color }) => {
        const { share, strength } = trip(time, start, seconds);
        return <Glow key={start} {...pointAt(NERVE, share)} size={size} strength={strength} color={color} />;
      })}
      {/* A small soft ball of light that strokes the fingertip. */}
      <g opacity={stroking} transform={`translate(${ball.x} ${ball.y})`}>
        <circle r={11} fill={INK.shine} opacity={0.2} />
        <circle r={7} fill={INK.shine} opacity={0.5} />
        <circle cx={-2} cy={-2} r={2.4} fill={INK.core} />
      </g>
      <g opacity={thorn} transform={`translate(${PRICK_AT.x - 130 + mix(26, 0, near)} ${PRICK_AT.y - 41 + mix(-15, 0, near)})`}>
        <path d="M130 41Q152 33 176 10Q184 18 178 28Q156 40 130 41Z" fill={INK.pain} opacity={0.6} stroke={INK.pain} strokeWidth={1.2} strokeLinejoin="round" />
        <path d="M130 41Q158 34 180 18Q181 23 178 28Q156 40 130 41Z" fill={INK.pain} opacity={0.5} />
        <path d="M134 39.5Q156 32 176 15" fill="none" stroke={INK.core} strokeWidth={1.4} opacity={0.75} strokeLinecap="round" />
      </g>
    </>
  );
}
