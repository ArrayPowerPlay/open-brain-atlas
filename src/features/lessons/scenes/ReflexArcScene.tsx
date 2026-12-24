/**
 * Scene drawing for "Reflex: faster than thought". Browsers with WebGL load the 3D ReflexStage lazily;
 * environments without WebGL see this clean flat SVG diagram that still explains every step.
 */
import { lazy } from 'react';
import { phaseRange, reflexArc } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { clamp01, ease, pulse, ramp } from '../drawing/motion.ts';
import {
  BRAIN_PAIN,
  MODULATION_TRIP,
  MOTOR_TRIP,
  PAIN_TRIP,
  RELAY_EXCITE,
  RELAY_INHIBIT,
  SENSORY_TRIP,
  STIMULUS,
  WITHDRAW,
} from './reflexModel.ts';
import type { SceneDrawing, SceneProps } from './types.ts';

/** Returns the place at a share (0–1) of a cubic curve, given as the numbers of its four points. */
function along([ax, ay, bx, by, cx, cy, dx, dy]: readonly [number, number, number, number, number, number, number, number], share: number) {
  const rest = 1 - share;
  const [a, b, c, d] = [rest ** 3, 3 * rest ** 2 * share, 3 * rest * share ** 2, share ** 3];
  return { x: a * ax + b * bx + c * cx + d * dx, y: a * ay + b * by + c * cy + d * dy };
}

/** Flat SVG fallback diagram that teaches all 6 steps without WebGL or Three.js. */
function FallbackDrawing({ time, compact }: SceneProps) {
  const { pick } = useI18n();
  const pull = ease(ramp(time, WITHDRAW.start, WITHDRAW.start + 1.2));
  const sensActive = pulse(time, STIMULUS.start, SENSORY_TRIP.end + 0.5, 0.5);
  const relayEx = pulse(time, RELAY_EXCITE.start, RELAY_EXCITE.end + 0.5, 0.5);
  const relayIn = pulse(time, RELAY_INHIBIT.start, RELAY_INHIBIT.end + 0.5, 0.5);
  const motorActive = pulse(time, MOTOR_TRIP.start, WITHDRAW.end, 0.5);
  const painActive = pulse(time, PAIN_TRIP.start, BRAIN_PAIN.end, 0.5);
  const modActive = pulse(time, MODULATION_TRIP.start, phaseRange(reflexArc, 'modulation').end, 0.5);
  // Continuous gentle pulse dot positions along the scene timeline so every moment draws cleanly.
  const breath = 0.08 * Math.sin(time * 2.1);
  const sensShare = clamp01((time - SENSORY_TRIP.start) / (SENSORY_TRIP.end - SENSORY_TRIP.start));
  const sensDot = sensShare < 0.35 ? along([130, 326, 190, 314, 240, 316, 296, 318], sensShare / 0.35) : along([296, 318, 400, 270, 470, 150, 645, 245], (sensShare - 0.35) / 0.65);
  const motorShare = clamp01((time - MOTOR_TRIP.start) / (MOTOR_TRIP.end - MOTOR_TRIP.start));
  const motorDot = along([650, 296, 560, 300, 500, 215, 420, 236], motorShare);
  const painShare = clamp01((time - PAIN_TRIP.start) / (PAIN_TRIP.end - PAIN_TRIP.start));
  const painDot = { x: 660 + 78 * painShare, y: 232 - 120 * painShare };
  const modShare = clamp01((time - MODULATION_TRIP.start) / (MODULATION_TRIP.end - MODULATION_TRIP.start));
  const modDot = { x: 792 - 62 * modShare, y: 118 + 130 * modShare };

  const sx = compact ? 0.395 : 1;
  const sy = compact ? 0.63 : 1;

  return (
    <g data-part="reflex-fallback" transform={`scale(${sx} ${sy})`}>
      {/* Hot stimulus */}
      <ellipse cx="145" cy="365" rx="68" ry="18" fill="var(--scene-signal)" opacity={clamp01(0.4 + sensActive * 0.5 + breath)} />
      <text x="145" y="405" textAnchor="middle" fill="var(--color-text)" fontSize="20">{pick(reflexArc.labels.heat)}</text>

      {/* Upper arm, then forearm and hand, which turn around the elbow */}
      <path d="M 282 292 C 340 262, 420 215, 490 196 L 506 268 C 450 284, 370 326, 306 344 Z" fill="var(--glass-body)" fillOpacity="0.45" stroke="var(--glass-rim)" strokeWidth="2.5" />
      <g transform={`rotate(${24 * pull} 296 318)`}>
        <path
          d="M 96 334 C 120 296, 150 304, 176 306 C 215 300, 260 288, 300 290 A 28 28 0 0 1 300 346 C 250 344, 205 330, 178 330 C 160 332, 130 338, 104 350 Z"
          fill="var(--glass-body)"
          fillOpacity="0.45"
          stroke="var(--glass-rim)"
          strokeWidth="2.5"
        />
        <path d="M 130 326 C 190 314, 240 316, 296 318" fill="none" stroke={sensActive > 0.15 ? 'var(--scene-signal)' : 'var(--glass-rim)'} strokeWidth={3 + sensActive * 3} opacity={0.55 + sensActive * 0.45} />
      </g>

      {/* Flexor & extensor muscles */}
      <ellipse cx="392" cy="246" rx={56 - pull * 8} ry={13 + pull * 6} transform="rotate(-24 392 246)" fill={motorActive > 0.2 ? 'var(--scene-signal)' : 'var(--glow-primary)'} opacity={0.45 + motorActive * 0.45} />
      <text x="360" y="196" textAnchor="middle" fill="var(--color-text)" fontSize="19">{pick(reflexArc.labels.flexor)}</text>
      <ellipse cx="412" cy="284" rx="54" ry={12 - pull * 3} transform="rotate(-24 412 284)" fill="var(--glow-primary)" opacity={0.4 + relayIn * 0.3} />
      <text x="420" y="372" textAnchor="middle" fill="var(--color-text)" fontSize="19">{pick(reflexArc.labels.extensor)}</text>

      {/* Spinal cord cross-section */}
      <ellipse cx="695" cy="285" rx="115" ry="92" fill="var(--glass-body)" fillOpacity="0.35" stroke="var(--glass-rim)" strokeWidth="2.5" />
      <path
        d="M 695 255 C 718 228, 755 215, 760 258 C 765 280, 740 285, 758 312 C 765 342, 725 352, 695 316 C 665 352, 625 342, 632 312 C 650 285, 625 280, 630 258 C 635 215, 672 228, 695 255 Z"
        fill="var(--glow-primary)"
        fillOpacity={0.28 + Math.max(relayEx, relayIn) * 0.3}
        stroke="var(--glass-rim)"
        strokeWidth="1.8"
      />
      <text x="695" y="405" textAnchor="middle" fill="var(--color-text)" fontSize="20">{pick(reflexArc.labels.spinalCord)}</text>

      {/* Brain emblem */}
      <g transform="translate(765 92)">
        <ellipse cx="-24" cy="0" rx="34" ry="26" fill="var(--glass-body)" fillOpacity={0.35 + painActive * 0.35 + modActive * 0.25} stroke="var(--glass-rim)" strokeWidth="2.2" />
        <ellipse cx="22" cy="-2" rx="36" ry="28" fill="var(--glass-body)" fillOpacity={0.35 + painActive * 0.35 + modActive * 0.25} stroke="var(--glass-rim)" strokeWidth="2.2" />
        <text x="0" y="-42" textAnchor="middle" fill="var(--color-text)" fontSize="20">{pick(reflexArc.labels.brain)}</text>
      </g>

      {/* Sensory path */}
      <path d="M 296 318 C 400 270, 470 150, 645 245" fill="none" stroke={sensActive > 0.15 ? 'var(--scene-signal)' : 'var(--glass-rim)'} strokeWidth={3 + sensActive * 3} opacity={0.55 + sensActive * 0.45} />
      <text x="520" y="158" textAnchor="middle" fill="var(--color-text)" fontSize="19">{pick(reflexArc.labels.sensory)}</text>

      {/* Flexor motor path */}
      <path d="M 650 296 C 560 300, 500 215, 420 236" fill="none" stroke={motorActive > 0.15 ? 'var(--scene-signal)' : 'var(--glass-rim)'} strokeWidth={2.5 + motorActive * 3} opacity={0.5 + motorActive * 0.5} />

      {/* Extensor motor path (inhibited) */}
      <path d="M 650 322 C 560 340, 510 250, 436 274" fill="none" stroke="var(--glow-primary)" strokeWidth={2.5 + relayIn * 2} strokeDasharray="8 6" opacity={0.5 + relayIn * 0.45} />

      {/* Interneurons */}
      <circle cx="688" cy="264" r="10" fill={relayEx > 0.2 ? 'var(--scene-signal)' : 'var(--glass-rim)'} opacity={clamp01(0.55 + relayEx * 0.45)} />
      <text x="688" y="248" textAnchor="middle" fill="var(--scene-signal-core)" fontSize="18" fontWeight="bold">+</text>
      <circle cx="702" cy="305" r="10" fill="var(--glow-primary)" opacity={clamp01(0.55 + relayIn * 0.45)} />
      <text x="702" y="330" textAnchor="middle" fill="var(--color-text)" fontSize="18" fontWeight="bold">−</text>

      {/* Ascending pain path */}
      <path d="M 660 232 C 668 175, 702 135, 738 112" fill="none" stroke={painActive > 0.15 ? 'var(--scene-signal)' : 'var(--glass-rim)'} strokeWidth={2.5 + painActive * 3} opacity={0.45 + painActive * 0.55} />
      <text x="625" y="142" textAnchor="middle" fill="var(--color-text)" fontSize="18">{pick(reflexArc.labels.ascending)}</text>

      {/* Descending modulation path */}
      <path d="M 792 118 C 805 175, 765 215, 730 248" fill="none" stroke={modActive > 0.15 ? 'var(--glow-primary)' : 'var(--glass-rim)'} strokeWidth={2.5 + modActive * 3} strokeDasharray="7 5" opacity={0.45 + modActive * 0.55} />
      <text x="862" y="182" textAnchor="middle" fill="var(--color-text)" fontSize="18">{pick(reflexArc.labels.descending)}</text>

      {/* Travelling signal dots for each pathway */}
      <circle cx={sensDot.x} cy={sensDot.y} r="9" fill="var(--scene-signal)" opacity={pulse(time, SENSORY_TRIP.start, SENSORY_TRIP.end, 0.35)} />
      <circle cx={motorDot.x} cy={motorDot.y} r="9" fill="var(--scene-signal)" opacity={pulse(time, MOTOR_TRIP.start, MOTOR_TRIP.end, 0.35)} />
      <circle cx={painDot.x} cy={painDot.y} r="8" fill="var(--scene-signal)" opacity={pulse(time, PAIN_TRIP.start, PAIN_TRIP.end, 0.35)} />
      <circle cx={modDot.x} cy={modDot.y} r="8" fill="var(--glow-primary)" opacity={pulse(time, MODULATION_TRIP.start, MODULATION_TRIP.end, 0.35)} />
    </g>
  );
}

export const reflexArcDrawing: SceneDrawing = {
  Scene: FallbackDrawing,
  wideSize: { width: 960, height: 480 },
  compactSize: { width: 380, height: 304 },
  Stage3D: lazy(() => import('./ReflexStage.tsx')),
};
