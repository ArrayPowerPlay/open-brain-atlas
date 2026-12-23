/**
 * Drawing of scene 1: a whole neuron whose parts light up in turn, then a signal passing through it. Browsers with 3D
 * graphics show AnatomyStage.tsx instead; this flat drawing stands in for it elsewhere.
 */
import { lazy, useId } from 'react';
import { neuronAnatomy, phaseRange } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { Cell } from '../drawing/Cell.tsx';
import styles from '../drawing/drawing.module.css';
import { between, pointAt, slice, smoothPath, type Point } from '../drawing/geometry.ts';
import { Label } from '../drawing/Label.tsx';
import { clamp01, mix, pulse, ramp } from '../drawing/motion.ts';
import { buildNeuron, disc, type NeuronShape } from '../drawing/neuronShape.ts';
import { Glow, Signal } from '../drawing/Signal.tsx';
import { INCOMING, TRIP } from './anatomyModel.ts';
import type { SceneDrawing, SceneProps } from './types.ts';

type LabelId = keyof typeof neuronAnatomy.labels;

interface Layout {
  neuron: NeuronShape;
  /** Centre lines of the myelin segments, and how thick they are. */
  sleeves: string[];
  sleeveWidth: number;
  /** Area of the gap that is labelled. */
  node: string;
  labels: Record<LabelId, { at: Point; target: Point; anchor?: 'start' | 'middle' | 'end' }>;
}

/** Where a layout writes each label; what it points at follows from the neuron itself. */
type LabelPlaces = Record<LabelId, { at: Point; anchor?: 'start' | 'middle' | 'end' }>;

/** Adds myelin and labels to a neuron. `spans` are the myelin segments as shares (0–1) of the axon, with gaps in between. */
function createLayout(neuron: NeuronShape, sleeveWidth: number, spans: [number, number][], places: LabelPlaces): Layout {
  const { body, scale, axonPoints } = neuron;
  const sleeves = spans.map(([from, to]) => smoothPath(slice(axonPoints, from, to)));
  const [first, second, last] = spans as [[number, number], [number, number], [number, number]];
  /** Returns the point halfway between two shares of the axon. */
  const onAxon = (from: number, to: number) => pointAt(axonPoints, (from + to) / 2);
  const node = onAxon(first[1], second[0]);
  // The round ends of the last segment reach half its width further.
  const axonEnd = pointAt(axonPoints, 1);
  const lastEnd = pointAt(axonPoints, last[1]);
  const covered = (sleeveWidth / 2 + 2) / Math.hypot(axonEnd.x - lastEnd.x, axonEnd.y - lastEnd.y);
  const targets: Record<LabelId, Point> = {
    dendrites: pointAt(neuron.dendritePoints[0]!, 0.3),
    soma: { x: body.x + 4 * scale, y: body.y + 33 * scale },
    nucleus: { x: body.x + 6 * scale, y: body.y - 7 * scale },
    hillock: { x: body.x + 70 * scale, y: body.y - 4 * scale },
    axon: between(lastEnd, axonEnd, (covered + 1) / 2),
    myelin: onAxon(...second),
    node,
    terminals: neuron.terminalTips[0]!,
  };
  const labels = Object.fromEntries(
    (Object.keys(places) as LabelId[]).map((id) => [id, { ...places[id], target: targets[id] }]),
  ) as Layout['labels'];
  return { neuron, sleeves, sleeveWidth, node: disc(node, sleeveWidth * 0.4), labels };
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
    dendrites: { at: { x: 28, y: 36 } },
    soma: { at: { x: 392, y: 396 } },
    nucleus: { at: { x: 392, y: 140 } },
    hillock: { at: { x: 400, y: 178 } },
    axon: { at: { x: 716, y: 178 }, anchor: 'middle' },
    myelin: { at: { x: 582, y: 178 }, anchor: 'middle' },
    node: { at: { x: 512, y: 326 }, anchor: 'middle' },
    terminals: { at: { x: 800, y: 84 }, anchor: 'middle' },
  },
);

const COMPACT = createLayout(
  buildNeuron({
    body: { x: 118, y: 150 },
    scale: 0.48,
    axon: [{ x: 206, y: 162 }, { x: 256, y: 152 }, { x: 306, y: 158 }],
    terminals: [{ x: 342, y: 94 }, { x: 362, y: 136 }, { x: 360, y: 184 }, { x: 338, y: 224 }],
  }),
  16,
  [[0.08, 0.24], [0.41, 0.57], [0.74, 0.87]],
  {
    dendrites: { at: { x: 4, y: 22 } },
    soma: { at: { x: 176, y: 288 } },
    nucleus: { at: { x: 190, y: 38 } },
    hillock: { at: { x: 176, y: 84 } },
    axon: { at: { x: 300, y: 262 }, anchor: 'middle' },
    myelin: { at: { x: 246, y: 116 }, anchor: 'middle' },
    node: { at: { x: 222, y: 212 }, anchor: 'middle' },
    terminals: { at: { x: 376, y: 62 }, anchor: 'end' },
  },
);

/** Labels that stay in the picture, faded, after their phase. The others appear only while they are explained. */
const LASTING: readonly LabelId[] = ['dendrites', 'soma', 'hillock', 'axon', 'myelin', 'terminals'];

/** Returns how much of a stretch of time has passed (0–1). */
const passed = (time: number, { start, end }: { start: number; end: number }) => clamp01((time - start) / (end - start));

/** Returns how strongly a part is highlighted (0–1). The part and its phase share one name. */
function highlight(part: 'dendrites' | 'soma' | 'hillock' | 'axon' | 'myelin' | 'terminals', time: number): number {
  const { start, end } = phaseRange(neuronAnatomy, part);
  // The light breathes slowly, so that the picture stays alive while the text is read.
  const breath = 0.88 + 0.12 * Math.cos((time - start) * 2.2);
  return pulse(time, start, end + 0.3, 0.6) * breath;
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
  const { neuron, sleeves, sleeveWidth, node, labels } = compact ? COMPACT : WIDE;
  const { body, scale, parts } = neuron;

  // The trip: along the dendrites, into the cell body, along the axon, into the terminals.
  const alongDendrites = passed(time, TRIP.dendrites);
  const alongAxon = passed(time, TRIP.axon);
  const alongTerminals = passed(time, TRIP.terminals);
  // At first the cell appears from its centre outwards.
  const reveal = ramp(time, -0.3, 2.4);
  // Small incoming signals while dendrites are explained.
  const arriving = passed(time, INCOMING);
  const greeting = clamp01((time - 1.6) / 2.4);

  return (
    <>
      <clipPath id={clip}>
        <circle cx={body.x} cy={body.y} r={mix(30, 720, reveal) * scale} />
      </clipPath>
      <g clipPath={reveal < 1 ? `url(#${clip})` : undefined}>
        <Cell outlines={neuron.outlines} light={body} lightRadius={130 * scale} part={neuron.outlineParts} />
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
        <Glow at={body} radius={105 * scale} strength={pulse(time, TRIP.body.start, TRIP.body.end, 0.7)} />
        <circle className={styles.nucleus} data-part="nucleus" cx={body.x} cy={body.y} r={19 * scale} />
        <circle className={styles.nucleolus} cx={body.x + 5 * scale} cy={body.y - 4 * scale} r={6 * scale} />
        <Signal path={neuron.axonLine} progress={alongAxon} width={5 * Math.sqrt(scale)} length={0.2} />
        <path className={styles.region} data-part="node" d={node} />
        {sleeves.map((line) => (
          <g key={line} data-part="myelin">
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
        <Highlight outlines={parts.terminals} strength={0.9 * ramp(time, TRIP.arrival.start, TRIP.arrival.end)} />
      </g>
      {(Object.keys(labels) as LabelId[]).map((id) => (
        <Label key={id} part={id} {...labels[id]} text={pick(neuronAnatomy.labels[id])} strength={labelStrength(id, time)} />
      ))}
    </>
  );
}

export const neuronAnatomyDrawing: SceneDrawing = {
  Scene,
  wideSize: { width: 960, height: 480 },
  compactSize: { width: 380, height: 304 },
  Stage3D: lazy(() => import('./AnatomyStage.tsx')),
};
