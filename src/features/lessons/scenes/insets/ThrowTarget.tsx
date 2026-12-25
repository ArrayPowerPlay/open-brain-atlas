/**
 * Extra picture of "Learning a movement": a target and the balls that are thrown at it. The first one misses, the later
 * ones land closer and closer. A dotted line shows how far off a throw was.
 */
import { mix, pulse, ramp } from '../../drawing/motion.ts';
import { Glow, INK } from './glow.tsx';
import { FLIGHT, THROWS } from './timing.ts';

const MIDDLE = { x: 92, y: 80 };

/** Returns evenly spaced dots from a ball to the middle. Browsers do not paint a dashed stroke the same way every time. */
function dotsFrom(x: number, y: number) {
  const count = Math.max(1, Math.round(Math.hypot(x - MIDDLE.x, y - MIDDLE.y) / 9));
  return Array.from({ length: count }, (_, index) => ({ x: mix(x, MIDDLE.x, (index + 0.5) / count), y: mix(y, MIDDLE.y, (index + 0.5) / count) }));
}

/** Draws the target at a moment of the lesson. */
export function ThrowTarget({ time }: { time: number }) {
  return (
    <>
      {/* Next to nothing, but it changes all the time and covers everything: so the browser repaints the picture as a whole.
          When only the box around a ball is painted anew, its edge can leave a hairline on the rings. */}
      <rect width="200" height="200" fill={INK.rim} opacity={0.004 + 0.002 * Math.sin(time * 1.3)} />
      <circle cx={MIDDLE.x} cy={MIDDLE.y} r="78" fill={INK.rim} opacity="0.1" />
      {[72, 54, 36, 18].map((radius, ring) => (
        <circle key={radius} cx={MIDDLE.x} cy={MIDDLE.y} r={radius} fill={ring === 3 ? INK.signal : INK.shine} fillOpacity={ring === 3 ? 0.55 : 0.1} stroke={ring === 3 ? INK.signal : INK.rim} strokeWidth="2" strokeOpacity="0.8" />
      ))}
      {THROWS.map(({ start, x, y, until }) => {
        const share = Math.min(1, Math.max(0, (time - start) / FLIGHT));
        if (time <= start - 0.5) return null;
        const landed = start + FLIGHT;
        const here = { x: mix(38, x, share), y: mix(172, y, share) - Math.sin(share * Math.PI) * 46 };
        const shown = ramp(time, start - 0.5, start);
        const error = until > landed ? pulse(time, landed + 0.2, until, 0.5) : 0;
        return (
          <g key={start} opacity={shown}>
            {error > 0 && <g fill={INK.pain} opacity={error}>{dotsFrom(x, y).map((dot) => <circle key={dot.x} cx={dot.x} cy={dot.y} r="1.9" />)}</g>}
            <Glow {...here} size={mix(26, 15, share)} strength={0.55 + 0.45 * (1 - ramp(time, landed, landed + 1.5))} color={INK.second} core={false} />
            <circle cx={here.x} cy={here.y} r={mix(12, 6.5, share)} fill={INK.second} stroke={INK.core} strokeWidth="1.4" />
            {time > landed && <circle cx={x} cy={y} r={6.5 + ramp(time, landed, landed + 0.9) * 17} fill="none" stroke={INK.second} strokeWidth="2" opacity={0.8 * (1 - ramp(time, landed, landed + 0.9))} />}
          </g>
        );
      })}
    </>
  );
}
