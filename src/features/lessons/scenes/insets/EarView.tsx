/**
 * Extra picture of "Hearing and speech": the outer ear with its canal, the eardrum, hammer, anvil and stirrup, and the
 * cochlea, all much larger inside than they are. Sound waves come in from the left. A high note shakes the entrance of the cochlea, a low note its inner end.
 */
import { hearingSpeech, phaseRange } from '../../../../data/lessons/index.ts';
import { pulse, ramp } from '../../drawing/motion.ts';
import { GlassBody, Glow, INK } from './glow.tsx';
import { blendBones, chain, layersOf } from './handShape.ts';

const EAR = phaseRange(hearingSpeech, 'ear');
/** The two notes: when they sound, how close their waves are, and where on the cochlea they shake, as a share of its length. */
const NOTES = [
  { start: EAR.start + 1.4, end: EAR.start + 5, gap: 9, pace: 26, place: 0.05 },
  { start: EAR.start + 5, end: EAR.end + 0.4, gap: 21, pace: 26, place: 0.88 },
];
const MIDDLE = { x: 154, y: 104 };
const TURNS = 2.4;
/** How far the waves run, from the left edge to the eardrum. */
const WAY = 86;

/** Returns a place on the cochlea: 0 is its entrance, 1 its inner end. */
function onSpiral(share: number) {
  const angle = Math.PI + share * TURNS * Math.PI * 2;
  const radius = 35 * (1 - share) ** 0.85 + 4;
  return { x: MIDDLE.x + Math.cos(angle) * radius, y: MIDDLE.y + Math.sin(angle) * radius };
}
/** The cochlea: a tube that winds inwards and gets thinner. It starts behind the oval window, where the stirrup sits. */
const TURNING = Array.from({ length: 73 }, (_, step) => onSpiral(step / 72));
const COCHLEA = layersOf(blendBones([chain(TURNING, TURNING.map((_, step) => 5.6 - 2.9 * (step / 72))), chain([{ x: 117.5, y: 100 }, { x: 117, y: 108 }], [5.5, 5])], 5, 0.4), { left: 100, top: 55, right: 200, bottom: 155 }, 1.5);
/** The outer ear, from its upper edge to the lobe, in one piece with the canal. */
const OUTER_EAR = layersOf(
  blendBones([chain([{ x: 29, y: 74 }, { x: 28, y: 94 }, { x: 32, y: 116 }, { x: 38, y: 134 }], [24, 23, 19.5, 13]), chain([{ x: 44, y: 104 }, { x: 70, y: 102 }, { x: 82, y: 104 }], [15, 11, 12])], 8),
  { left: -15, top: 25, right: 125, bottom: 170 }, 2,
);
/** Folds of the outer ear: the rolled edge, the ridge inside it, and the hollow that leads to the canal. */
const FOLDS = ['M50 80Q48 57 31 56Q14 58 14 78Q15 100 26 118Q31 128 32 138', 'M45 78Q34 66 26 78Q22 92 32 108Q38 116 46 116', 'M52 88Q44 92 45 103Q47 113 56 114'];
const LIGHT = { from: { x: 20, y: 45 }, to: { x: 80, y: 160 } };

/** Hammer, with its handle on the eardrum; anvil; stirrup, with its foot on the oval window. */
const BONES = [
  { d: 'M95.5 106L99.5 90', width: 2 }, { d: 'M100 88L100.6 87', width: 6.5 },
  { d: 'M106 87.5L107 88.5', width: 6 }, { d: 'M107.5 90L107 102', width: 1.8 },
  { d: 'M107.5 103Q110 98 113.4 98.6M107.5 103Q110 108.5 113.4 107.6M113.6 97.6V108.6', width: 1.1 },
];

/** Draws the ear at a moment of the lesson. */
export function EarView({ time }: { time: number }) {
  const loud = NOTES.map(({ start, end }) => pulse(time, start, end, 0.6));
  const shake = NOTES.reduce((sum, { pace, gap }, index) => sum + loud[index]! * Math.sin((time * pace * Math.PI * 2) / gap / 1.6), 0) * 3;
  const drum = `M91 91Q${97 + shake * 1.3} 104 91 117`;
  return (
    <>
      <GlassBody layers={OUTER_EAR} light={LIGHT} lit={0.2} />
      <g fill="none" stroke={INK.rim} strokeLinecap="round">
        {FOLDS.map((d) => <path key={d} d={d} strokeWidth="4.5" opacity="0.1" />)}
        {FOLDS.map((d) => <path key={d} d={d} strokeWidth="1.3" opacity="0.55" />)}
      </g>
      {NOTES.map(({ gap, pace }, note) =>
        loud[note]! > 0 && (
          <g key={gap} fill="none" stroke={INK.shine} strokeWidth="2.6" strokeLinecap="round">
            {Array.from({ length: Math.ceil(WAY / gap) }, (_, wave) => {
              const x = (((time * pace) % gap) + wave * gap) % (Math.ceil(WAY / gap) * gap);
              if (x > WAY) return null;
              // The waves get narrower where the outer ear leads them into the canal.
              const height = 7.5 + 22 * (1 - ramp(x, 14, 56));
              return <path key={wave} d={`M${x + 1} ${103 - height}Q${x + 1 + height * 0.28} 103 ${x + 1} ${103 + height}`} opacity={loud[note]! * 0.85 * Math.min(1, x / 10, (WAY - x) / 8)} />;
            })}
          </g>
        ),
      )}
      {/* The eardrum and the three bones move together. */}
      <path d={drum} fill="none" stroke={INK.signal} strokeWidth="7" strokeLinecap="round" opacity={0.16 + 0.12 * (loud[0]! + loud[1]!)} />
      <path d={drum} fill="none" stroke={INK.signal} strokeWidth="2.6" strokeLinecap="round" />
      <GlassBody layers={COCHLEA} light={{ from: { x: 120, y: 65 }, to: { x: 185, y: 145 } }} lit={0.3} />
      <g transform={`translate(${shake * 0.6} 0)`} strokeLinecap="round" strokeLinejoin="round">
        {BONES.map(({ d, width }) => <path key={d} d={d} fill="none" stroke={INK.rim} strokeWidth={width + 1.8} />)}
        {BONES.map(({ d, width }) => <path key={d} d={d} fill="none" stroke={INK.glass} strokeWidth={width} />)}
        {BONES.map(({ d, width }) => <path key={d} d={d} fill="none" stroke={INK.shine} strokeWidth={width * 0.5} opacity="0.4" />)}
      </g>
      {NOTES.map(({ place }, note) => {
        const at = onSpiral(place);
        return <Glow key={place} {...at} size={21 + 1.5 * Math.sin(time * 7)} strength={pulse(time, NOTES[note]!.start + 0.5, NOTES[note]!.end, 0.6)} />;
      })}
    </>
  );
}
