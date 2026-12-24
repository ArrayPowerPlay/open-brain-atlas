/**
 * Drawing of "Many shapes of neurons": five distinct neurons (sensory, motor, interneuron, pyramidal, Purkinje),
 * a piece of skin and a muscle. Browsers with WebGL show NeuronTypesStage.tsx instead; this flat SVG stands in
 * for it elsewhere and still teaches all seven steps.
 */
import { lazy } from 'react';
import { neuronTypes, phaseRange } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import styles from '../drawing/drawing.module.css';
import { Label } from '../drawing/Label.tsx';
import { clamp01, mix, pulse, ramp } from '../drawing/motion.ts';
import { Glow, Signal } from '../drawing/Signal.tsx';
import { APPEARING, FAMOUS_RUNS, INTERNEURON_RUNS, MOTOR_RUNS, SENSORY_RUNS, TWITCHES } from './neuronTypesModel.ts';
import type { SceneDrawing, SceneProps } from './types.ts';

type PhaseId = (typeof neuronTypes.phases)[number]['id'];

const passed = (time: number, { start, end }: { start: number; end: number }) => clamp01((time - start) / (end - start));

/** Returns spotlight opacity (0.3–1) for one cell type during a scene moment. */
function focus(phase: PhaseId | 'chain', time: number, inChain = false): number {
  const { start, end } = phaseRange(neuronTypes, phase);
  const active = pulse(time, start, end + 0.4, 0.6);
  const chain = inChain ? pulse(time, phaseRange(neuronTypes, 'chain').start, phaseRange(neuronTypes, 'chain').end + 0.4, 0.6) : 0;
  const lineup = 1 - ramp(time, phaseRange(neuronTypes, 'sensory').start - 0.3, phaseRange(neuronTypes, 'sensory').start + 0.4);
  return mix(0.28, 1, clamp01(Math.max(active, chain, lineup * 0.9)));
}

/** Draws the flat fallback scene at `time`. */
function Scene({ time, compact }: SceneProps) {
  const { pick } = useI18n();
  const others = ramp(time, APPEARING.start, APPEARING.end);
  const contract = Math.max(...TWITCHES.map((t) => pulse(time, t.start, t.end, 0.4)));
  const scale = compact ? 0.42 : 1;
  const offsetX = compact ? 10 : 0;
  const offsetY = compact ? 18 : 0;

  return (
    <g transform={`translate(${offsetX}, ${offsetY}) scale(${scale})`}>
      {/* Skin and sensory neuron (top-left) */}
      <g opacity={others * focus('sensory', time, true)}>
        <rect x={46} y={62} width={36} height={116} rx={16} className={styles.membrane} />
        <path d="M 82 120 Q 170 112 246 118 T 360 124" fill="none" stroke="var(--scene-body)" strokeWidth={7} strokeLinecap="round" />
        <path d="M 218 116 L 218 78" fill="none" stroke="var(--scene-body)" strokeWidth={6} strokeLinecap="round" />
        {SENSORY_RUNS.map((run) => (
          <Signal key={run.start} path="M 82 120 Q 170 112 246 118 T 360 124" progress={passed(time, run)} width={5} length={0.22} />
        ))}
        <circle cx={218} cy={66} r={18} className={styles.cell} />
        <circle cx={218} cy={66} r={7} className={styles.nucleus} />
      </g>

      {/* Interneurons (center) */}
      <g opacity={others * focus('interneuron', time, true)}>
        <circle cx={430} cy={175} r={18} className={styles.cell} />
        <circle cx={430} cy={175} r={6} className={styles.nucleus} />
        <circle cx={505} cy={128} r={16} className={styles.cell} />
        <circle cx={505} cy={128} r={5} className={styles.nucleus} />
        <circle cx={515} cy={222} r={16} className={styles.cell} />
        <circle cx={515} cy={222} r={5} className={styles.nucleus} />
        <path d="M 360 124 L 412 164 M 446 164 L 490 138 M 510 144 L 514 206 M 498 214 L 444 186" fill="none" stroke="var(--scene-body)" strokeWidth={5} strokeLinecap="round" />
        {INTERNEURON_RUNS.map((run) => (
          <Signal key={run.start} path="M 446 164 L 490 138 L 510 144 L 514 206 L 498 214 L 444 186" progress={passed(time, run)} width={4} length={0.24} />
        ))}
      </g>

      {/* Motor neuron and muscle (bottom-right) */}
      <g opacity={focus('motor', time, true)}>
        <path d="M 442 190 L 490 326" fill="none" stroke="var(--scene-body)" strokeWidth={5} strokeLinecap="round" opacity={others} />
        <path d="M 526 340 Q 650 356 812 340" fill="none" stroke="var(--scene-body)" strokeWidth={7} strokeLinecap="round" />
        {MOTOR_RUNS.map((run) => (
          <Signal key={run.out.start} path="M 526 340 Q 650 356 812 340" progress={passed(time, run.out)} width={5} length={0.22} />
        ))}
        <circle cx={508} cy={340} r={26} className={styles.cell} />
        <circle cx={508} cy={340} r={10} className={styles.nucleus} />
        <g opacity={others} transform={`translate(846, 340) scale(${1 + 0.14 * contract}, ${1 - 0.18 * contract})`}>
          <ellipse cx={0} cy={0} rx={24} ry={66} className={styles.membrane} />
        </g>
        <Glow at={{ x: 508, y: 340 }} radius={58} strength={pulse(time, phaseRange(neuronTypes, 'motor').start, phaseRange(neuronTypes, 'motor').end, 0.7) * 0.6} />
      </g>

      {/* Pyramidal cell (top-right) */}
      <g opacity={others * focus('pyramidal', time)}>
        <polygon points="750,152 726,204 774,204" className={styles.cell} />
        <path d="M 750 152 L 750 56 M 750 95 L 722 76 M 750 112 L 782 90 M 750 204 L 750 256" fill="none" stroke="var(--scene-body)" strokeWidth={6} strokeLinecap="round" />
        <Signal path="M 750 56 L 750 256" progress={passed(time, { start: FAMOUS_RUNS.pyramidal.gather.start, end: FAMOUS_RUNS.pyramidal.out.end })} width={4} length={0.24} />
        <circle cx={750} cy={186} r={7} className={styles.nucleus} />
      </g>

      {/* Purkinje cell (bottom-left) */}
      <g opacity={others * focus('purkinje', time)}>
        <circle cx={196} cy={374} r={20} className={styles.cell} />
        <circle cx={196} cy={374} r={7} className={styles.nucleus} />
        <path d="M 196 354 L 196 290 M 196 322 Q 130 278 104 236 M 196 322 Q 262 278 288 236 M 196 290 Q 156 240 138 214 M 196 290 Q 236 240 254 214" fill="none" stroke="var(--scene-body)" strokeWidth={6} strokeLinecap="round" />
        <path d="M 196 394 L 196 442" fill="none" stroke="var(--scene-body)" strokeWidth={5} strokeLinecap="round" />
        <Signal path="M 196 214 L 196 442" progress={passed(time, { start: FAMOUS_RUNS.purkinje.gather.start, end: FAMOUS_RUNS.purkinje.out.end })} width={4} length={0.24} />
      </g>

      {/* Key labels for non-WebGL fallback */}
      <Label part="skin" at={{ x: 64, y: 210 }} target={{ x: 64, y: 174 }} anchor="middle" text={pick(neuronTypes.labels.skin)} strength={pulse(time, phaseRange(neuronTypes, 'sensory').start, phaseRange(neuronTypes, 'sensory').end, 0.5)} />
      <Label part="sideBody" at={{ x: 218, y: 30 }} target={{ x: 218, y: 48 }} anchor="middle" text={pick(neuronTypes.labels.sideBody)} strength={pulse(time, phaseRange(neuronTypes, 'sensory').start, phaseRange(neuronTypes, 'sensory').end, 0.5)} />
      <Label part="muscle" at={{ x: 846, y: 440 }} target={{ x: 846, y: 406 }} anchor="middle" text={pick(neuronTypes.labels.muscle)} strength={pulse(time, phaseRange(neuronTypes, 'motor').start, phaseRange(neuronTypes, 'motor').end, 0.5)} />
      <Label part="short" at={{ x: 472, y: 80 }} target={{ x: 492, y: 120 }} anchor="middle" text={pick(neuronTypes.labels.short)} strength={pulse(time, phaseRange(neuronTypes, 'interneuron').start, phaseRange(neuronTypes, 'interneuron').end, 0.5)} />
      <Label part="pyramid" at={{ x: 750, y: 280 }} target={{ x: 750, y: 204 }} anchor="middle" text={pick(neuronTypes.labels.pyramid)} strength={pulse(time, phaseRange(neuronTypes, 'pyramidal').start, phaseRange(neuronTypes, 'pyramidal').end, 0.5)} />
      <Label part="fan" at={{ x: 196, y: 196 }} target={{ x: 196, y: 244 }} anchor="middle" text={pick(neuronTypes.labels.fan)} strength={pulse(time, phaseRange(neuronTypes, 'purkinje').start, phaseRange(neuronTypes, 'purkinje').end, 0.5)} />
    </g>
  );
}

export const neuronTypesDrawing: SceneDrawing = {
  Scene,
  wideSize: { width: 960, height: 480 },
  compactSize: { width: 380, height: 304 },
  Stage3D: lazy(() => import('./NeuronTypesStage.tsx')),
};
