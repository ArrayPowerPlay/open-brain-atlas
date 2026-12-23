/**
 * Drawing of scene 4: four inputs acting on one neuron, beside the voltage at the start of its axon. Browsers
 * with 3D graphics show ExcitationStage.tsx instead; this flat drawing stands in for it elsewhere.
 */
import { lazy, memo } from 'react';
import { excitationInhibition, phaseRange, sceneDuration } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { Cell } from '../drawing/Cell.tsx';
import styles from '../drawing/drawing.module.css';
import { curve, pointAt, smoothPath, type Point } from '../drawing/geometry.ts';
import { Label } from '../drawing/Label.tsx';
import { clamp01, pulse, ramp } from '../drawing/motion.ts';
import { buildNeuron, type NeuronShape } from '../drawing/neuronShape.ts';
import { Glow, Signal } from '../drawing/Signal.tsx';
import { VoltageGraph } from '../drawing/VoltageGraph.tsx';
import { ARRIVALS, EFFECT_SECONDS, excitement, inputGlow, inputProgress, JOURNEY, SPIKE_TIME, voltage } from './summationModel.ts';
import type { SceneDrawing, SceneProps } from './types.ts';

/** An input fibre that ends in a bulb touching the neuron. */
interface Input {
  kind: 'excitatory' | 'inhibitory';
  end: Point;
  points: Point[];
  path: string;
}

type LabelId = 'excitatory' | 'inhibitory' | 'trigger' | 'verdict';

interface Layout {
  neuron: NeuronShape;
  /** Three excitatory inputs, then the inhibitory one, as numbered in the model. */
  inputs: Input[];
  bulb: number;
  graph: { x: number; y: number; width: number; height: number };
  labels: Record<LabelId, { at: Point; target?: Point; anchor?: 'start' | 'middle' | 'end' }>;
}

interface LayoutOptions extends Omit<Layout, 'labels'> {
  labels: Record<LabelId, { at: Point; anchor?: 'start' | 'middle' | 'end' }>;
  /** Which input the labels point at, and how far along its fibre (0–1). */
  pointsAt: Record<Input['kind'], { input: number; share: number }>;
}

/** Lets the labels point at the parts themselves, wherever those are. */
function createLayout({ labels, pointsAt, ...base }: LayoutOptions): Layout {
  /** Returns the spot on the fibre of the input that stands for its kind. */
  const onFibre = (kind: Input['kind']) => pointAt(base.inputs[pointsAt[kind].input]!.points, pointsAt[kind].share);
  return {
    ...base,
    labels: {
      excitatory: { ...labels.excitatory, target: onFibre('excitatory') },
      inhibitory: { ...labels.inhibitory, target: onFibre('inhibitory') },
      trigger: { ...labels.trigger, target: pointAt(base.neuron.axonPoints, 0.08) },
      verdict: labels.verdict,
    },
  };
}

/** Builds an input from the points its fibre passes. */
function createInput(kind: Input['kind'], ...points: [number, number][]): Input {
  const line = curve(points.map(([x, y]) => ({ x, y })));
  return { kind, end: line.at(-1)!, points: line, path: smoothPath(line) };
}

const WIDE = createLayout({
  neuron: buildNeuron({ body: { x: 300, y: 236 }, scale: 0.9, axon: [{ x: 450, y: 244 }, { x: 522, y: 236 }], terminals: [{ x: 576, y: 180 }, { x: 596, y: 238 }, { x: 574, y: 294 }] }),
  inputs: [
    createInput('excitatory', [-10, 60], [60, 78], [112, 96], [168, 128]),
    createInput('excitatory', [-10, 262], [50, 246], [98, 240], [148, 236]),
    createInput('excitatory', [-10, 344], [60, 340], [130, 326], [210, 308]),
    createInput('inhibitory', [452, 490], [436, 420], [388, 342], [335, 280]),
  ],
  bulb: 15,
  graph: { x: 626, y: 60, width: 318, height: 350 },
  labels: {
    excitatory: { at: { x: 16, y: 160 } },
    inhibitory: { at: { x: 440, y: 372 } },
    trigger: { at: { x: 372, y: 132 } },
    verdict: { at: { x: 462, y: 208 }, anchor: 'middle' },
  },
  pointsAt: { excitatory: { input: 1, share: 0.75 }, inhibitory: { input: 3, share: 0.5 } },
});

const COMPACT = createLayout({
  neuron: buildNeuron({ body: { x: 100, y: 130 }, scale: 0.42, angle: 90, axon: [{ x: 100, y: 198 }, { x: 98, y: 222 }], terminals: [{ x: 66, y: 256 }, { x: 98, y: 264 }, { x: 132, y: 256 }] }),
  inputs: [
    createInput('excitatory', [222, 14], [200, 30], [176, 46], [150, 68]),
    createInput('excitatory', [104, -10], [102, 14], [98, 34], [100, 59]),
    createInput('excitatory', [-10, 58], [18, 66], [44, 78], [68, 89]),
    createInput('inhibitory', [-10, 184], [24, 178], [50, 164], [78, 148]),
  ],
  bulb: 12,
  graph: { x: 230, y: 4, width: 146, height: 294 },
  labels: {
    excitatory: { at: { x: 4, y: 18 } },
    inhibitory: { at: { x: 4, y: 216 } },
    trigger: { at: { x: 218, y: 206 }, anchor: 'end' },
    verdict: { at: { x: 100, y: 294 }, anchor: 'middle' },
  },
  pointsAt: { excitatory: { input: 2, share: 0.45 }, inhibitory: { input: 3, share: 0.45 } },
});

const rest = phaseRange(excitationInhibition, 'rest');
const summation = phaseRange(excitationInhibition, 'summation');
const spike = phaseRange(excitationInhibition, 'spike');
const inhibition = phaseRange(excitationInhibition, 'inhibition');
const balance = phaseRange(excitationInhibition, 'balance');
const duration = sceneDuration(excitationInhibition);

/** The fibres and bulbs of all inputs. They never change while the scene plays. */
const Inputs = memo(function Inputs({ inputs, bulb }: Pick<Layout, 'inputs' | 'bulb'>) {
  return inputs.map(({ kind, end, path }) => (
    <g key={path} className={styles[kind]} data-part={kind}>
      <path className={styles.inputFibre} d={path} strokeWidth={bulb * 0.45} />
      <circle className={styles.bouton} cx={end.x} cy={end.y} r={bulb} />
      <text className={styles.sign} x={end.x} y={end.y + 6}>
        {kind === 'excitatory' ? '+' : '−'}
      </text>
    </g>
  ));
});

/** Draws the scene at one moment. */
function Scene({ time, compact }: SceneProps) {
  const { pick } = useI18n();
  const layout = compact ? COMPACT : WIDE;
  const { neuron, inputs, bulb, labels } = layout;
  const { labels: texts } = excitationInhibition;
  const level = excitement(time);
  const fired = time - SPIKE_TIME;
  const verdictTime = ARRIVALS.at(-1)!.time + EFFECT_SECONDS - 0.4;
  const start = neuron.axonPoints[0]!;

  return (
    <>
      {/* Green like every receiving neuron: blue and orange mean inhibition and excitation here. */}
      <Cell outlines={neuron.outlines} light={neuron.body} lightRadius={130 * neuron.scale} tone="target" part={neuron.outlineParts} />
      <Glow
        at={neuron.body}
        radius={125 * neuron.scale}
        strength={Math.abs(level) * 0.95}
        color={level < 0 ? 'var(--scene-inhibit)' : undefined}
      />
      <circle className={styles.nucleus} cx={neuron.body.x} cy={neuron.body.y} r={19 * neuron.scale} />
      <circle className={styles.nucleolus} cx={neuron.body.x + 5} cy={neuron.body.y - 4} r={6 * neuron.scale} />
      <Glow at={start} radius={48 * neuron.scale} strength={pulse(fired, 0, 1.4, 0.2)} />
      <Signal path={neuron.axonLine} progress={clamp01(fired / JOURNEY.axon)} width={5 * neuron.scale} length={0.3} />
      {neuron.terminalLines.map((path) => (
        <Signal key={path} path={path} progress={clamp01((fired - JOURNEY.terminals) / (JOURNEY.end - JOURNEY.terminals))} width={4 * neuron.scale} length={0.5} />
      ))}

      {inputs.map(({ kind, end }, input) => (
        <Glow
          key={input}
          at={end}
          radius={bulb * 3}
          strength={inputGlow(input, time)}
          color={kind === 'inhibitory' ? 'var(--scene-inhibit)' : undefined}
        />
      ))}
      <Inputs inputs={inputs} bulb={bulb} />
      {inputs.map(({ kind, path }, input) => (
        <g key={path} className={kind === 'inhibitory' ? styles.inhibiting : undefined}>
          <Signal path={path} progress={inputProgress(input, time) ?? 0} width={3} length={0.3} />
        </g>
      ))}

      <Label
        {...labels.excitatory}
        part="excitatory"
        text={pick(texts.excitatory)}
        strength={1 - 0.6 * pulse(time, inhibition.start, balance.start, 0.5)}
      />
      <Label
        {...labels.inhibitory}
        part="inhibitory"
        text={pick(texts.inhibitory)}
        strength={0.4 + 0.6 * Math.max(1 - ramp(time, rest.end - 0.5, rest.end), ramp(time, inhibition.start, inhibition.start + 0.5))}
      />
      <Label
        {...labels.trigger}
        part="axon"
        text={pick(texts.trigger)}
        strength={pulse(time, summation.start + 0.3, SPIKE_TIME + 0.4, 0.5) + pulse(time, balance.start + 0.3, verdictTime, 0.5)}
      />
      <g opacity={pulse(time, SPIKE_TIME + 0.3, spike.end, 0.4)}>
        <text className={styles.verdict} {...labels.verdict.at} textAnchor={labels.verdict.anchor}>
          {pick(texts.fires)}
        </text>
      </g>
      <g opacity={ramp(time, verdictTime, verdictTime + 0.5)}>
        <text className={styles.verdict} {...labels.verdict.at} textAnchor={labels.verdict.anchor}>
          {pick(texts.silent)}
        </text>
      </g>
      <VoltageGraph
        {...layout.graph}
        voltage={voltage}
        duration={duration}
        time={time}
        labels={{
          title: pick(texts.voltage),
          threshold: pick(texts.threshold),
          time: pick(texts.time),
        }}
      />
    </>
  );
}

export const excitationInhibitionDrawing: SceneDrawing = {
  Scene,
  wideSize: { width: 960, height: 480 },
  compactSize: { width: 380, height: 304 },
  Stage3D: lazy(() => import('./ExcitationStage.tsx')),
};
