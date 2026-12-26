/**
 * Extra picture of "Moving your hand": above, the right hand closes around a cup, seen the way its owner sees it, like the
 * brain, which is seen from behind. Below, a close-up of a muscle in the forearm, where the muscles sit that bend the
 * fingers: a motor neuron releases its messenger on a muscle fibre, which shortens. At the end signals run back up the arm.
 */
import { useMemo } from 'react';
import { handMovement, phaseRange } from '../../../../data/lessons/index.ts';
import { useI18n } from '../../../../i18n/index.ts';
import type { InsetDrawingProps } from '../../brain3d/story.ts';
import { curve, pointAt, smoothPath, type Point } from '../../drawing/geometry.ts';
import { mix, pulse, ramp, scatter } from '../../drawing/motion.ts';
import { GlassBody, Glow, INK, Name, trip } from './glow.tsx';
import { CLOSE, CUP, toScreen, VIEW } from './gripPose.ts';
import { gripShape } from './gripShape.ts';
import { blendBones, chain, layersOf } from './handShape.ts';
import { ARRIVE, RELEASE } from './timing.ts';

const FEEDBACK = phaseRange(handMovement, 'feedback');
const RETURNS = [0, 1, 2].map((round) => FEEDBACK.start + 1.4 + round * 1.8);
/** The command: along the arm to the muscle, and then, in the close-up, to the end of the nerve. */
const ALONG_ARM = { start: ARRIVE - 0.9, seconds: 0.6 };
const TO_ENDING = { start: ARRIVE - 0.45, seconds: 0.75 };

/** The place in the forearm that the close-up shows, and the frame of the close-up. */
const SPOT = { x: 177, y: 76, radius: 8 };
const LENS = { left: 3, top: 136, right: 197, bottom: 247 };
const ARM_NERVE: readonly Point[] = [{ x: 199, y: 81 }, { x: 190, y: 79 }, SPOT];

/** The rim of the cup, its floor and the level of the tea, as ellipses. */
const ring = (z: number, radius: number) => {
  const { x, y } = toScreen([0, 0, z]);
  return { cx: x, cy: y, rx: radius * VIEW.scale, ry: (toScreen([0, -radius, z]).y - y) };
};
const RIM = ring(CUP.top, CUP.wide);
const FLOOR = ring(CUP.bottom, CUP.narrow);
const TEA = ring(CUP.top - 1.6, CUP.wide - 0.22);
/** Returns the outline of a round body between two rings, open at the top. */
const wall = (top: typeof RIM, bottom: typeof RIM) =>
  `M${top.cx - top.rx} ${top.cy}L${bottom.cx - bottom.rx} ${bottom.cy}A${bottom.rx} ${bottom.ry} 0 0 0 ${bottom.cx + bottom.rx} ${bottom.cy}L${top.cx + top.rx} ${top.cy}`;
const HAND_LIGHT = { from: { x: 20, y: 15 }, to: { x: 170, y: 130 } };

/** The end of the nerve: a thin fibre that widens into a foot on the muscle. */
const ENDING_LINE: readonly Point[] = [{ x: -12, y: 168 }, { x: 40, y: 167 }, { x: 78, y: 170 }, { x: 100, y: 178 }];
const ENDING_WAY = curve(ENDING_LINE);
const ENDING = layersOf(blendBones([chain(ENDING_WAY, ENDING_WAY.map((_, place) => 3.3 + 5.2 * ramp(place, 26, 48))), chain([{ x: 88, y: 184 }, { x: 112, y: 184 }], [4.6, 4.6])], 6, 0.4), { left: -30, top: 150, right: 135, bottom: 202 }, 2);
const FIBRE_Y = 205.5;

/** Returns the muscle fibre between two ends. */
const fibreOf = (left: number, right: number, half: number) =>
  layersOf(blendBones([[{ from: { x: left + half, y: FIBRE_Y }, to: { x: right - half, y: FIBRE_Y }, start: half, end: half }]], 1), { left: 5, top: 181, right: 195, bottom: 231 }, 2);

/** Draws hand and muscle at a moment of the lesson. */
export function GripHand({ time, compact }: InsetDrawingProps) {
  const { pick } = useI18n();
  // Before and after the grip the hand is at rest, so its shape is worked out only while it moves.
  const moving = Math.min(CLOSE.end + 0.1, Math.max(CLOSE.start, time));
  const hand = useMemo(() => gripShape(moving), [moving]);
  const close = ramp(time, CLOSE.start, CLOSE.end);
  const fibre = useMemo(() => fibreOf(mix(16, 32, close), mix(184, 168, close), mix(9.5, 12.5, close)), [close]);
  const arm = trip(time, ALONG_ARM.start, ALONG_ARM.seconds);
  const command = trip(time, TO_ENDING.start, TO_ENDING.seconds);
  const active = pulse(time, RELEASE + 0.3, FEEDBACK.start + 1.6, 0.9);
  const [left, right, half] = [mix(16, 32, close), mix(184, 168, close), mix(9.5, 12.5, close)];
  const touch = pulse(time, CLOSE.end - 0.4, FEEDBACK.end + 1, 0.8);
  return (
    <>
      <defs>
        <linearGradient id="grip-arm" x1="0" y1="0" x2="1" y2="0"><stop offset="0.82" stopColor="#fff" /><stop offset="0.96" stopColor="#000" /></linearGradient>
        <mask id="grip-fade" maskUnits="userSpaceOnUse" x="-20" y="-20" width="226" height="170"><rect x="-20" y="-20" width="226" height="170" fill="url(#grip-arm)" /></mask>
        <radialGradient id="grip-root" gradientUnits="userSpaceOnUse" cx={hand.thumbRoot.x + 10} cy={hand.thumbRoot.y + 11} r="55"><stop offset="0.54" stopColor="#000" /><stop offset="0.9" stopColor="#fff" /></radialGradient>
        <mask id="grip-thumb" maskUnits="userSpaceOnUse" x="-20" y="-30" width="240" height="180"><rect x="-20" y="-30" width="240" height="180" fill="url(#grip-root)" /></mask>
        <linearGradient id="grip-tea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={INK.signal} stopOpacity="0.5" /><stop offset="1" stopColor={INK.signal} stopOpacity="0.14" /></linearGradient>
        <linearGradient id="grip-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={INK.shine} stopOpacity="0.22" /><stop offset="1" stopColor={INK.shine} stopOpacity="0.05" /></linearGradient>
        <clipPath id="grip-lens"><rect x={LENS.left} y={LENS.top} width={LENS.right - LENS.left} height={LENS.bottom - LENS.top} rx="12" /></clipPath>
      </defs>
      {/* What is behind the cup: arm, palm and fingers. */}
      <g mask="url(#grip-fade)">
        <GlassBody layers={hand.behind} light={HAND_LIGHT} lit={0.15 + 0.25 * close} />
        <path d={smoothPath(ARM_NERVE)} fill="none" stroke={INK.signal} strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
      </g>
      {RETURNS.map((start) => {
        const { share, strength } = trip(time, start, 1.5);
        return <Glow key={start} {...pointAt(hand.ways[1]!, share)} size={12} strength={strength} />;
      })}
      {/* The way from the arm to the close-up. */}
      <path d={`M${SPOT.x - SPOT.radius} ${SPOT.y}L${LENS.left + 6} ${LENS.top + 2}H${LENS.right - 6}L${SPOT.x + SPOT.radius} ${SPOT.y}Z`} fill="url(#grip-cone)" />
      {/* The cup with tea. */}
      <path d={`${wall(RIM, FLOOR)}A${RIM.rx} ${RIM.ry} 0 0 0 ${RIM.cx - RIM.rx} ${RIM.cy}Z`} fill={INK.glass} opacity="0.62" />
      <path d={`${wall(TEA, { ...FLOOR, rx: FLOOR.rx - 2.5, cy: FLOOR.cy - 3 })}Z`} fill="url(#grip-tea)" />
      <ellipse {...TEA} fill={INK.signal} fillOpacity="0.32" stroke={INK.signal} strokeWidth="1" strokeOpacity="0.7" />
      <path d={wall(RIM, FLOOR)} fill="none" stroke={INK.shine} strokeWidth="6" opacity="0.12" />
      <path d={wall(RIM, FLOOR)} fill="none" stroke={INK.rim} strokeWidth="1.6" strokeLinejoin="round" />
      <ellipse {...RIM} fill={INK.rim} fillOpacity="0.06" stroke={INK.rim} strokeWidth="1.8" />
      <path d={`M${RIM.cx + RIM.rx - 9} ${RIM.cy + 14}L${FLOOR.cx + FLOOR.rx - 8} ${FLOOR.cy - 9}`} stroke={INK.rim} strokeWidth="4" strokeLinecap="round" opacity="0.22" />
      {/* What is in front of it: the tips of the fingers and the thumb. */}
      {hand.tips.map(({ name, layers, strength }) => strength > 0 && <g key={name} opacity={strength}><GlassBody layers={layers} light={HAND_LIGHT} lit={0.15 + 0.25 * close} /></g>)}
      <g mask="url(#grip-thumb)"><GlassBody layers={hand.thumb} light={HAND_LIGHT} lit={0.15 + 0.25 * close} /></g>
      <g stroke={INK.rim} strokeLinecap="round" strokeLinejoin="round">
        {hand.creases.map(({ id, d, strength }) => strength > 0 && <path key={id} d={d} fill="none" strokeWidth="0.9" opacity={0.5 * strength} />)}
        {hand.nails.map(({ id, d, strength }) => strength > 0 && <path key={id} d={d} fill={INK.rim} fillOpacity="0.3" strokeWidth="0.8" strokeOpacity="0.75" opacity={strength} />)}
      </g>
      {hand.touching.map(({ x, y }, digit) => <Glow key={digit} x={x} y={y} size={10} strength={touch * (0.55 + 0.2 * Math.sin(time * 2.4 + digit))} core={false} />)}
      {RETURNS.map((start) => {
        const { share, strength } = trip(time, start, 1.5);
        return <Glow key={start} {...pointAt(hand.ways[0]!, share)} size={13} strength={strength} />;
      })}
      <Glow {...pointAt(ARM_NERVE, arm.share)} size={14} strength={arm.strength} />
      <circle cx={SPOT.x} cy={SPOT.y} r={SPOT.radius} fill={INK.signal} fillOpacity={0.12 + 0.3 * active} stroke={INK.rim} strokeWidth="1.6" />
      {/* The close-up. */}
      <rect x={LENS.left} y={LENS.top} width={LENS.right - LENS.left} height={LENS.bottom - LENS.top} rx="12" fill={INK.glass} fillOpacity="0.4" stroke={INK.rim} strokeWidth="1.2" strokeOpacity="0.55" />
      <g clipPath="url(#grip-lens)">
        <GlassBody layers={fibre} light={{ from: { x: 30, y: 186 }, to: { x: 175, y: 226 } }} lit={0.2 + 0.5 * active} />
        <g fill="none" strokeLinecap="round">
          {Array.from({ length: 17 }, (_, index) => {
            const x = mix(left + 8, right - 8, (index + 0.5) / 17);
            return <path key={index} d={`M${x} ${FIBRE_Y - half + 2.2}Q${x + 2.6} ${FIBRE_Y} ${x} ${FIBRE_Y + half - 2.2}`} stroke={active > 0.02 ? INK.signal : INK.rim} strokeWidth="1.8" opacity={0.35 + 0.35 * active} />;
          })}
        </g>
        <GlassBody layers={ENDING} light={{ from: { x: 20, y: 161 }, to: { x: 120, y: 191 } }} lit={0.2 + 0.6 * command.strength} />
        <Glow {...pointAt(ENDING_WAY, command.share)} size={15} strength={command.strength} />
        {Array.from({ length: 16 }, (_, index) => {
          const { share, strength } = trip(time, RELEASE + scatter(index) * 1.3, 1.1);
          const x = 84 + scatter(index + 40) * 32;
          return <circle key={index} cx={x + Math.sin(share * 5 + index) * 2} cy={mix(187, FIBRE_Y - half, share)} r="1.9" fill={INK.transmitter} opacity={strength} />;
        })}
      </g>
      <Name x={LENS.left + (compact ? 5 : 9)} y={compact ? 156 : 153} compact={compact} text={pick(handMovement.labels.nerveEnding)} />
      <Name x={LENS.left + (compact ? 5 : 9)} y={compact ? 239 : 237} compact={compact} text={pick(handMovement.labels.muscleFibre)} />
    </>
  );
}
