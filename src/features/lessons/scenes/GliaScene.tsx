/**
 * Drawing of the "Glia" scene: a lazy 3D glowing stage plus a clean SVG fallback when WebGL is unavailable.
 * Uses a dedicated 380×304 layout when `compact` is true so phones never squash the scene.
 */
import { lazy } from 'react';
import { glia, phaseRange } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { mix, pulse, ramp } from '../drawing/motion.ts';
import type { SceneDrawing, SceneProps } from './types.ts';

/** Fallback SVG content shown without WebGL (rendered inside the player's `<svg>`). */
function GliaFallback({ time, compact }: SceneProps) {
  const { pick } = useI18n();
  const focus = (id: (typeof glia.phases)[number]['id']) => {
    const { start, end } = phaseRange(glia, id);
    return pulse(time, start, end + 0.4, 0.7);
  };
  const neuronOp = mix(0.42, 1, Math.max(focus('together'), focus('synapse-wrap') * 0.6));
  const oligoOp = mix(0.45, 1, Math.max(focus('overview'), focus('oligodendrocyte'), focus('together') * 0.85));
  const astroOp = mix(0.45, 1, Math.max(focus('overview'), focus('astrocyte'), focus('synapse-wrap'), focus('together') * 0.85));
  const microOp = mix(0.45, 1, Math.max(focus('overview'), focus('microglia'), focus('together') * 0.85));
  const microPhase = phaseRange(glia, 'microglia');
  const debrisShare = 1 - ramp(time, microPhase.start + 2.2, microPhase.end - 1.0);
  const microShare = ramp(time, microPhase.start + 1.8, microPhase.end - 2.2);

  if (compact) {
    const pulseX = 68 + ((time * 36) % 210);
    const nutrientY = 66 + ((time * 22) % 86);
    const microX = 272 + 24 * microShare;
    const debrisR = 8 * debrisShare;
    return (
      <g>
        <defs>
          <radialGradient id="glia-bg-compact" cx="50%" cy="46%" r="62%">
            <stop offset="0%" stopColor="#142347" />
            <stop offset="100%" stopColor="#070e1f" />
          </radialGradient>
        </defs>
        <rect width="380" height="304" fill="url(#glia-bg-compact)" rx="10" />

        {/* Blood vessel */}
        <path d="M 24 52 Q 190 36 356 54" stroke="#7c93c9" strokeWidth="18" fill="none" strokeLinecap="round" opacity={astroOp * 0.78} />
        <text x="190" y="28" fill="#d8e6ff" fontSize="11" textAnchor="middle" opacity={focus('astrocyte')}>{pick(glia.labels.vessel)}</text>

        {/* Main neuron + extra axons */}
        <g opacity={neuronOp}>
          <path d="M 62 158 L 278 158" stroke="#5da8e8" strokeWidth="7" fill="none" />
          <circle cx={pulseX} cy="158" r="5" fill="#ffd27d" opacity={0.3 + 0.65 * focus('together')} />
          <path d="M 48 214 Q 185 208 328 216" stroke="#4a8ac7" strokeWidth="5" fill="none" />
          <path d="M 64 258 Q 195 252 332 260" stroke="#4a8ac7" strokeWidth="4" fill="none" />
          <circle cx="52" cy="158" r="19" fill="#3a6ea5" stroke="#92c9ff" strokeWidth="1.8" />
          <circle cx="298" cy="158" r="12" fill="#3a6ea5" stroke="#92c9ff" strokeWidth="1.8" />
          <text x="52" y="128" fill="#d8e6ff" fontSize="11" textAnchor="middle" opacity={focus('overview')}>{pick(glia.labels.neuron)}</text>
        </g>

        {/* Oligodendrocyte + myelin sheaths */}
        <g opacity={oligoOp}>
          <rect x="116" y="148" width="52" height="20" rx="10" fill="#8292e6" fillOpacity="0.62" stroke="#b9c8ff" />
          <rect x="102" y="205" width="48" height="17" rx="8.5" fill="#8292e6" fillOpacity="0.62" stroke="#b9c8ff" />
          <rect x="148" y="249" width="48" height="17" rx="8.5" fill="#8292e6" fillOpacity="0.62" stroke="#b9c8ff" />
          <circle cx="132" cy="192" r="12" fill="#6f7fd4" stroke="#c7d4ff" strokeWidth="1.6" />
          <path d="M 132 181 L 142 168 M 125 198 L 122 206 M 138 200 L 166 249" stroke="#b9c8ff" strokeWidth="3" strokeLinecap="round" />
          <text x="90" y="196" fill="#d8e6ff" fontSize="10.5" textAnchor="end" opacity={Math.max(focus('overview'), focus('oligodendrocyte'))}>
            {pick(glia.labels.oligodendrocyte)}
          </text>
          <text x="142" y="138" fill="#d8e6ff" fontSize="10.5" textAnchor="middle" opacity={focus('oligodendrocyte')}>
            {pick(glia.labels.myelin)}
          </text>
        </g>

        {/* Astrocyte */}
        <g opacity={astroOp}>
          <path d="M 222 100 L 204 56 M 234 100 L 248 56 M 224 118 L 214 155 M 242 116 L 284 146 M 238 122 L 284 170" stroke="#85d7e8" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="230" cy="108" r="15" fill="#469bb3" stroke="#9beeff" strokeWidth="1.8" />
          <circle cx="222" cy={nutrientY} r="4" fill="#2dd4bf" opacity={0.45 + 0.55 * focus('astrocyte')} />
          <text x="230" y="84" fill="#d8e6ff" fontSize="10.5" textAnchor="middle" opacity={Math.max(focus('overview'), focus('astrocyte'))}>
            {pick(glia.labels.astrocyte)}
          </text>
          <text x="292" y="132" fill="#d8e6ff" fontSize="10.5" textAnchor="middle" opacity={focus('synapse-wrap')}>
            {pick(glia.labels.synapse)}
          </text>
        </g>

        {/* Microglia + debris */}
        <g opacity={microOp}>
          <g transform={`translate(${microX} 238)`}>
            <circle cx="0" cy="0" r={10 + 0.5 * Math.sin(time * 2.2)} fill="#7584d6" stroke="#c7d4ff" strokeWidth="1.5" />
            <path d="M -8 -4 L -19 -12 M 8 -6 L 21 -11 M 7 7 L 20 13 M -7 7 L -18 14" stroke="#c7d4ff" strokeWidth="2.4" strokeLinecap="round" />
          </g>
          {debrisR > 0.4 && <circle cx="318" cy="238" r={debrisR} fill="#e89cb2" stroke="#ffd2df" />}
          <text x="282" y="280" fill="#d8e6ff" fontSize="10.5" textAnchor="middle" opacity={Math.max(focus('overview'), focus('microglia'))}>
            {pick(glia.labels.microglia)}
          </text>
        </g>
      </g>
    );
  }

  const debrisR = 12 * debrisShare;
  const microShift = 42 * microShare;
  const pulseX = 140 + ((time * 52) % 440);
  const nutrientY = 82 + ((time * 28) % 112);

  return (
    <g>
      <defs>
        <radialGradient id="glia-bg" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#142347" />
          <stop offset="100%" stopColor="#070e1f" />
        </radialGradient>
      </defs>
      <rect width="800" height="400" fill="url(#glia-bg)" rx="12" />

      {/* Blood vessel */}
      <path d="M 60 66 Q 400 42 740 72" stroke="#7c93c9" strokeWidth="26" fill="none" strokeLinecap="round" opacity={astroOp * 0.75} />
      <text x="415" y="42" fill="#d8e6ff" fontSize="13" opacity={focus('astrocyte')}>{pick(glia.labels.vessel)}</text>

      {/* Main neuron + extra axons */}
      <g opacity={neuronOp}>
        <path d="M 135 205 C 260 205, 420 205, 575 205" stroke="#5da8e8" strokeWidth="10" fill="none" />
        <circle cx={pulseX} cy="205" r="7" fill="#ffd27d" opacity={0.3 + 0.65 * focus('together')} />
        <path d="M 120 285 C 280 278, 420 282, 540 288" stroke="#4a8ac7" strokeWidth="7" fill="none" />
        <path d="M 150 342 C 300 336, 440 338, 560 346" stroke="#4a8ac7" strokeWidth="6" fill="none" />
        <circle cx="115" cy="205" r="28" fill="#3a6ea5" stroke="#92c9ff" strokeWidth="2" />
        <circle cx="628" cy="205" r="18" fill="#3a6ea5" stroke="#92c9ff" strokeWidth="2" />
        <text x="90" y="164" fill="#d8e6ff" fontSize="13" opacity={focus('overview')}>{pick(glia.labels.neuron)}</text>
      </g>

      {/* Oligodendrocyte + myelin sheaths */}
      <g opacity={oligoOp}>
        <rect x="285" y="191" width="76" height="28" rx="14" fill="#8292e6" fillOpacity="0.6" stroke="#b9c8ff" />
        <rect x="245" y="273" width="72" height="24" rx="12" fill="#8292e6" fillOpacity="0.6" stroke="#b9c8ff" />
        <rect x="335" y="330" width="72" height="24" rx="12" fill="#8292e6" fillOpacity="0.6" stroke="#b9c8ff" />
        <circle cx="290" cy="252" r="18" fill="#6f7fd4" stroke="#c7d4ff" strokeWidth="2" />
        <path d="M 290 236 L 320 218 M 278 260 L 265 276 M 302 262 L 365 332" stroke="#b9c8ff" strokeWidth="4" strokeLinecap="round" />
        <text x="235" y="246" fill="#d8e6ff" fontSize="13" textAnchor="end" opacity={Math.max(focus('overview'), focus('oligodendrocyte'))}>
          {pick(glia.labels.oligodendrocyte)}
        </text>
        <text x="323" y="178" fill="#d8e6ff" fontSize="13" textAnchor="middle" opacity={focus('oligodendrocyte')}>
          {pick(glia.labels.myelin)}
        </text>
      </g>

      {/* Astrocyte */}
      <g opacity={astroOp}>
        <path d="M 480 128 L 448 72 M 498 128 L 520 72 M 472 146 L 420 202 M 508 148 L 592 186 M 502 154 L 588 224" stroke="#85d7e8" strokeWidth="6" strokeLinecap="round" />
        <circle cx="488" cy="138" r="22" fill="#469bb3" stroke="#9beeff" strokeWidth="2" />
        <circle cx={462} cy={nutrientY} r="5" fill="#9beeff" opacity={0.4 + 0.55 * focus('astrocyte')} />
        <text x="488" y="106" fill="#d8e6ff" fontSize="13" textAnchor="middle" opacity={Math.max(focus('overview'), focus('astrocyte'))}>
          {pick(glia.labels.astrocyte)}
        </text>
        <text x="598" y="168" fill="#d8e6ff" fontSize="13" textAnchor="middle" opacity={focus('synapse-wrap')}>
          {pick(glia.labels.synapse)}
        </text>
      </g>

      {/* Microglia + debris */}
      <g opacity={microOp}>
        <g transform={`translate(${595 + microShift} 312)`}>
          <circle cx="0" cy="0" r={14 + 0.6 * Math.sin(time * 2.2)} fill="#5e9c96" stroke="#a6f0e6" strokeWidth="2" />
          <path d="M -12 -6 L -28 -18 M 12 -8 L 30 -16 M 10 10 L 28 20 M -10 10 L -26 22" stroke="#a6f0e6" strokeWidth="3" strokeLinecap="round" />
        </g>
        {debrisR > 0.5 && <circle cx="678" cy="312" r={debrisR} fill="#e89cb2" stroke="#ffd2df" />}
        <text x="610" y="352" fill="#d8e6ff" fontSize="13" textAnchor="middle" opacity={Math.max(focus('overview'), focus('microglia'))}>
          {pick(glia.labels.microglia)}
        </text>
      </g>
    </g>
  );
}

export const gliaDrawing: SceneDrawing = {
  Scene: GliaFallback,
  wideSize: { width: 800, height: 400 },
  compactSize: { width: 380, height: 304 },
  Stage3D: lazy(() => import('./GliaStage.tsx')),
};
