/**
 * Extra picture of "Hearing and speech": sound waves, the eardrum, three small bones and the cochlea. A
 * high note shakes the entrance of the cochlea, a low note its inner end.
 */
import { hearingSpeech, phaseRange } from '../../../../data/lessons/index.ts';
import { pulse } from '../../drawing/motion.ts';
import { GlassLimbs, Glow, INK } from './glow.tsx';

const EAR = phaseRange(hearingSpeech, 'ear');
/** The two notes: when they sound, how close their waves are, and where on the cochlea they shake, as a share of its length. */
const NOTES = [
  { start: EAR.start + 1.4, end: EAR.start + 5, gap: 9, pace: 26, place: 0.05 },
  { start: EAR.start + 5, end: EAR.end + 0.4, gap: 21, pace: 26, place: 0.88 },
];
const MIDDLE = { x: 144, y: 104 };
const TURNS = 2.4;

/** Returns a place on the cochlea: 0 is its entrance, 1 its inner end. */
function onSpiral(share: number) {
  const angle = Math.PI + share * TURNS * Math.PI * 2;
  const radius = 42 * (1 - share) ** 0.85 + 4;
  return { x: MIDDLE.x + Math.cos(angle) * radius, y: MIDDLE.y + Math.sin(angle) * radius };
}
const SPIRAL = `M${Array.from({ length: 97 }, (_, step) => onSpiral(step / 96)).map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;
const COCHLEA = [{ d: SPIRAL, width: 9 }];

/** Draws the ear at a moment of the lesson. */
export function EarView({ time }: { time: number }) {
  const loud = NOTES.map(({ start, end }) => pulse(time, start, end, 0.6));
  const shake = NOTES.reduce((sum, { pace, gap }, index) => sum + loud[index]! * Math.sin((time * pace * Math.PI * 2) / gap / 1.6), 0) * 3;
  return (
    <>
      {/* The canal that leads to the eardrum. */}
      <g fill="none" stroke={INK.rim} strokeLinecap="round">
        <path d="M6 52Q22 78 60 84M6 156Q22 130 60 124" strokeWidth="7" opacity="0.14" />
        <path d="M6 52Q22 78 60 84M6 156Q22 130 60 124" strokeWidth="2.2" opacity="0.85" />
      </g>
      {NOTES.map(({ gap, pace }, note) =>
        loud[note]! > 0 && (
          <g key={gap} fill="none" stroke={INK.shine} strokeWidth="2.6" strokeLinecap="round">
            {Array.from({ length: Math.ceil(54 / gap) }, (_, wave) => {
              const x = (((time * pace) % gap) + wave * gap) % 54;
              const height = 33 - x * 0.3;
              return <path key={wave} d={`M${x + 1} ${104 - height}Q${x + 9} 104 ${x + 1} ${104 + height}`} opacity={loud[note]! * 0.85 * Math.min(1, x / 10, (54 - x) / 8)} />;
            })}
          </g>
        ),
      )}
      {/* The eardrum and the three bones move together. */}
      <path d={`M61 84Q${68 + shake * 1.6} 104 61 124`} fill="none" stroke={INK.signal} strokeWidth="8" strokeLinecap="round" opacity={0.16 + 0.12 * (loud[0]! + loud[1]!)} />
      <path d={`M61 84Q${68 + shake * 1.6} 104 61 124`} fill="none" stroke={INK.signal} strokeWidth="3" strokeLinecap="round" />
      <g transform={`translate(${shake * 0.7} 0)`}>
        <GlassLimbs limbs={[{ d: 'M71 104L77 92', width: 5 }, { d: 'M79 92L86 98', width: 5 }, { d: 'M87 99L93 104', width: 5 }]} lit={0.6} />
      </g>
      <GlassLimbs limbs={COCHLEA} lit={0.35} />
      {NOTES.map(({ place }, note) => {
        const at = onSpiral(place);
        return <Glow key={place} {...at} size={21 + 1.5 * Math.sin(time * 7)} strength={pulse(time, NOTES[note]!.start + 0.5, NOTES[note]!.end, 0.6)} />;
      })}
    </>
  );
}
