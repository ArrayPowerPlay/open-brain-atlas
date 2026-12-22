/**
 * Drawing of scene 1: a whole neuron whose parts light up in turn, then a signal passing through it.
 */
import { useId } from 'react';
import { neuronAnatomy, phaseRange } from '../../../data/neuron/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { Cell } from '../drawing/Cell.tsx';
import styles from '../drawing/drawing.module.css';
import { slice, smoothPath, type Point } from '../drawing/geometry.ts';
import { Label } from '../drawing/Label.tsx';
import { clamp01, mix, pulse, ramp } from '../drawing/motion.ts';
import { buildNeuron, type NeuronShape } from '../drawing/neuronShape.ts';
import { Glow, Signal } from '../drawing/Signal.tsx';
import type { SceneDrawing, SceneProps } from './types.ts';

type LabelId = keyof typeof neuronAnatomy.labels;

interface Layout {
  neuron: NeuronShape;
  /** Centre lines of the myelin segments, and how thick they are. */
  sleeves: string[];
  sleeveWidth: number;
  labels: Record<LabelId, { at: Point; target: Point; anchor?: 'start' | 'middle' | 'end' }>;
}

/** Adds myelin and labels to a neuron. */
function createLayout(neuron: NeuronShape, sleeveWidth: number, spans: [number, number][], labels: Layout['labels']): Layout {
  const sleeves = spans.map(([from, to]) => smoothPath(slice(neuron.axonPoints, from, to)));
  return { neuron, sleeves, sleeveWidth, labels };
}

const WIDE = createLayout(
  buildNeuron({
    body: { x: 275, y: 245 },
    scale: 1.02,
    axon: [{ x: 480, y: 262 }, { x: 610, y: 246 }, { x: 760, y: 256 }],
    terminals: [{ x: 868, y: 150 }, { x: 912, y: 222 }, { x: 908, y: 300 }, { x: 850, y: 366 }],
  }),
  27,
  [[0.12, 0.3], [0.42, 0.6], [0.72, 0.9]],
  {
    dendrites: { at: { x: 28, y: 36 }, target: { x: 133, y: 97 } },
    soma: { at: { x: 392, y: 396 }, target: { x: 303, y: 275 } },
    nucleus: { at: { x: 392, y: 140 }, target: { x: 281, y: 238 } },
    hillock: { at: { x: 400, y: 178 }, target: { x: 346, y: 240 } },
    axon: { at: { x: 716, y: 178 }, target: { x: 746, y: 250 }, anchor: 'middle' },
    myelin: { at: { x: 582, y: 178 }, target: { x: 582, y: 240 }, anchor: 'middle' },
    node: { at: { x: 512, y: 326 }, target: { x: 512, y: 266 }, anchor: 'middle' },
    terminals: { at: { x: 800, y: 84 }, target: { x: 866, y: 138 }, anchor: 'middle' },
  },
);

const COMPACT = createLayout(
  buildNeuron({
    body: { x: 190, y: 154 },
    scale: 0.59,
    angle: 90,
    axon: [{ x: 184, y: 252 }, { x: 197, y: 318 }, { x: 190, y: 384 }],
    terminals: [{ x: 92, y: 428 }, { x: 156, y: 455 }, { x: 226, y: 455 }, { x: 290, y: 428 }],
  }),
  20,
  [[0.14, 0.29], [0.43, 0.58], [0.72, 0.87]],
  {
    dendrites: { at: { x: 372, y: 20 }, target: { x: 277, y: 69 }, anchor: 'end' },
    soma: { at: { x: 262, y: 236 }, target: { x: 207, y: 164 } },
    nucleus: { at: { x: 138, y: 246 }, target: { x: 184, y: 154 }, anchor: 'end' },
    hillock: { at: { x: 236, y: 267 }, target: { x: 193, y: 194 } },
    axon: { at: { x: 142, y: 386 }, target: { x: 188, y: 377 }, anchor: 'end' },
    myelin: { at: { x: 228, y: 310 }, target: { x: 200, y: 302 } },
    node: { at: { x: 142, y: 287 }, target: { x: 187, y: 272 }, anchor: 'end' },
    terminals: { at: { x: 300, y: 396 }, target: { x: 288, y: 418 }, anchor: 'middle' },
  },
);

/** Labels that stay in the picture, faded, after their phase. The others appear only while they are explained. */
const LASTING: readonly LabelId[] = ['dendrites', 'soma', 'hillock', 'axon', 'myelin', 'terminals'];

const signal = phaseRange(neuronAnatomy, 'signal');

/** Returns how strongly a part is highlighted (0–1). The part and its phase share one name. */
function highlight(part: 'dendrites' | 'soma' | 'hillock' | 'axon' | 'myelin' | 'terminals', time: number): number {
  const { start, end } = phaseRange(neuronAnatomy, part);
  return pulse(time, start, end + 0.3, 0.6);
}

/** Returns the visibility of a label (0–1): full during its phase, faint afterwards. */
function labelStrength(id: LabelId, time: number): number {
  const phase = id === 'nucleus' ? 'soma' : id === 'node' ? 'myelin' : id;
  const { start, end } = phaseRange(neuronAnatomy, phase);
  const lasting = LASTING.includes(id) ? 0.5 : 0;
  return ramp(time, start + 0.2, start + 0.8) * (1 - (1 - lasting) * ramp(time, end - 0.2, end + 0.4));
}

interface HighlightProps {
  outlines: readonly string[];
  strength: number;
  /** Centre and size of an area where the colour fades out, so that parts blend into the cell body. */
  fadeAt?: Point;
  fadeRadius?: number;
}

/** Outlines painted in the highlight colour. */
function Highlight({ outlines, strength, fadeAt, fadeRadius = 0 }: HighlightProps) {
  const id = useId();
  if (strength <= 0) return null;
  return (
    <g opacity={strength * 0.85}>
      {fadeAt && (
        <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={fadeAt.x} cy={fadeAt.y} r={fadeRadius}>
          <stop offset="0.5" className={styles.glowStop} stopOpacity="0" />
          <stop offset="1" className={styles.glowStop} />
        </radialGradient>
      )}
      {outlines.map((outline) => (
        <path key={outline} d={outline} fill={fadeAt ? `url(#${id})` : 'var(--scene-signal)'} />
      ))}
    </g>
  );
}

/** Draws the scene at one moment. */
function Scene({ time, compact }: SceneProps) {
  const { pick } = useI18n();
  const clip = useId();
  const { neuron, sleeves, sleeveWidth, labels } = compact ? COMPACT : WIDE;
  const { body, scale, parts } = neuron;

  // The trip: along the dendrites, into the cell body, along the axon, into the terminals.
  const trip = time - signal.start;
  const alongDendrites = clamp01((trip - 0.2) / 1.7);
  const alongAxon = clamp01((trip - 2) / 2.9);
  const alongTerminals = clamp01((trip - 4.3) / 1.5);
  // At first the cell appears from its centre outwards.
  const reveal = ramp(time, -0.3, 2.4);
  // Small incoming signals while dendrites are explained.
  const arriving = clamp01((time - phaseRange(neuronAnatomy, 'dendrites').start - 1) / 2.4);
  const greeting = clamp01((time - 1.6) / 2.4);

  return (
    <>
      <clipPath id={clip}>
        <circle cx={body.x} cy={body.y} r={mix(30, 720, reveal) * scale} />
      </clipPath>
      <g clipPath={reveal < 1 ? `url(#${clip})` : undefined}>
        <Cell outlines={neuron.outlines} light={body} lightRadius={130 * scale} />
        <Highlight outlines={parts.dendrites} strength={highlight('dendrites', time)} fadeAt={body} fadeRadius={66 * scale} />
        <Highlight outlines={[parts.hillock]} strength={highlight('hillock', time)} fadeAt={body} fadeRadius={58 * scale} />
        <Highlight outlines={[parts.axon]} strength={highlight('axon', time)} />
        <Highlight outlines={parts.terminals} strength={highlight('terminals', time)} />
        {neuron.dendriteLines.map((path) => (
          <g key={path}>
            <Signal path={path} progress={greeting < 1 ? greeting : arriving} width={3 * Math.sqrt(scale)} length={0.2} />
            <Signal path={path} progress={alongDendrites} width={3.5 * Math.sqrt(scale)} length={0.25} />
          </g>
        ))}
        <Highlight outlines={[parts.body]} strength={highlight('soma', time)} />
        <Glow at={body} radius={105 * scale} strength={pulse(trip, 1.2, 3.2, 0.7)} />
        <circle className={styles.nucleus} cx={body.x} cy={body.y} r={19 * scale} />
        <circle className={styles.nucleolus} cx={body.x + 5 * scale} cy={body.y - 4 * scale} r={6 * scale} />
        <Signal path={neuron.axonLine} progress={alongAxon} width={5 * Math.sqrt(scale)} length={0.2} />
        {sleeves.map((line) => (
          <g key={line}>
            <path className={styles.myelinEdge} d={line} strokeWidth={sleeveWidth + 4} />
            <path className={styles.myelin} d={line} strokeWidth={sleeveWidth} />
            <path className={styles.myelinLit} d={line} strokeWidth={sleeveWidth} opacity={highlight('myelin', time) * 0.8} />
            <path className={styles.myelinEdge} d={line} strokeWidth={sleeveWidth * 0.55} opacity={0.45} />
            <path className={styles.myelin} d={line} strokeWidth={sleeveWidth * 0.55 - 2.5} opacity={0.8} />
          </g>
        ))}
        {/* The signal still shows faintly through the myelin. */}
        <g opacity={0.55}>
          <Signal path={neuron.axonLine} progress={alongAxon} width={5 * Math.sqrt(scale)} length={0.2} />
        </g>
        {neuron.terminalLines.map((path) => (
          <Signal key={path} path={path} progress={alongTerminals} width={3.5 * Math.sqrt(scale)} length={0.4} />
        ))}
        <Highlight outlines={parts.terminals} strength={0.9 * ramp(trip, 5.1, 5.8)} />
      </g>
      {(Object.keys(labels) as LabelId[]).map((id) => (
        <Label key={id} {...labels[id]} text={pick(neuronAnatomy.labels[id])} strength={labelStrength(id, time)} />
      ))}
    </>
  );
}

export const neuronAnatomyDrawing: SceneDrawing = {
  Scene,
  wideSize: { width: 960, height: 480 },
  compactSize: { width: 380, height: 470 },
};
