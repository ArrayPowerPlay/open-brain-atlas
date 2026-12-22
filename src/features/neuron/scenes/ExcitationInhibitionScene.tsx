/**
 * Drawing of scene 4: four inputs acting on one neuron, beside the voltage at the start of its axon.
 */
import { memo } from 'react';
import { excitationInhibition, phaseRange, sceneDuration } from '../../../data/neuron/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { Cell } from '../drawing/Cell.tsx';
import styles from '../drawing/drawing.module.css';
import { curve, smoothPath, type Point } from '../drawing/geometry.ts';
import { Label } from '../drawing/Label.tsx';
import { clamp01, pulse, ramp } from '../drawing/motion.ts';
import { buildNeuron, type NeuronShape } from '../drawing/neuronShape.ts';
import { Glow, Signal } from '../drawing/Signal.tsx';
import { VoltageGraph } from '../drawing/VoltageGraph.tsx';
import { ARRIVALS, excitement, inputGlow, inputProgress, SPIKE_TIME, voltage } from './summationModel.ts';
import type { SceneDrawing, SceneProps } from './types.ts';

/** An input fibre that ends in a bulb touching the neuron. */
interface Input {
  kind: 'excitatory' | 'inhibitory';
  end: Point;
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

/** Builds an input from the points its fibre passes. */
function createInput(kind: Input['kind'], ...points: [number, number][]): Input {
  const line = curve(points.map(([x, y]) => ({ x, y })));
  return { kind, end: line.at(-1)!, path: smoothPath(line) };
}

const WIDE: Layout = {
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
    excitatory: { at: { x: 16, y: 160 }, target: { x: 137, y: 224 } },
    inhibitory: { at: { x: 440, y: 372 }, target: { x: 364, y: 300 } },
    trigger: { at: { x: 372, y: 132 }, target: { x: 368, y: 228 } },
    verdict: { at: { x: 462, y: 208 }, anchor: 'middle' },
  },
};

const COMPACT: Layout = {
  neuron: buildNeuron({ body: { x: 196, y: 142 }, scale: 0.6, axon: [{ x: 288, y: 147 }, { x: 326, y: 142 }], terminals: [{ x: 354, y: 112 }, { x: 366, y: 143 }, { x: 352, y: 174 }] }),
  inputs: [
    createInput('excitatory', [-10, 26], [36, 36], [70, 48], [108, 70]),
    createInput('excitatory', [-10, 160], [30, 148], [60, 144], [94, 142]),
    createInput('excitatory', [-10, 214], [40, 208], [88, 198], [137, 187]),
    createInput('inhibitory', [330, 300], [312, 250], [274, 208], [222, 173]),
  ],
  bulb: 13,
  graph: { x: 6, y: 312, width: 364, height: 210 },
  labels: {
    excitatory: { at: { x: 8, y: 95 }, target: { x: 84, y: 133 } },
    inhibitory: { at: { x: 372, y: 224 }, target: { x: 246, y: 184 }, anchor: 'end' },
    trigger: { at: { x: 372, y: 60 }, target: { x: 242, y: 136 }, anchor: 'end' },
    verdict: { at: { x: 372, y: 90 }, anchor: 'end' },
  },
};

const summation = phaseRange(excitationInhibition, 'summation');
const spike = phaseRange(excitationInhibition, 'spike');
const inhibition = phaseRange(excitationInhibition, 'inhibition');
const balance = phaseRange(excitationInhibition, 'balance');
const duration = sceneDuration(excitationInhibition);

/** The fibres and bulbs of all inputs. They never change while the scene plays. */
const Inputs = memo(function Inputs({ inputs, bulb }: Pick<Layout, 'inputs' | 'bulb'>) {
  return inputs.map(({ kind, end, path }) => (
    <g key={path} className={styles[kind]}>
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
  const verdictTime = ARRIVALS.at(-1)!.time + 1.2;
  const start = neuron.axonPoints[0]!;

  return (
    <>
      <Cell outlines={neuron.outlines} light={neuron.body} lightRadius={130 * neuron.scale} />
      <Glow
        at={neuron.body}
        radius={125 * neuron.scale}
        strength={Math.abs(level) * 0.95}
        color={level < 0 ? 'var(--scene-inhibit)' : undefined}
      />
      <circle className={styles.nucleus} cx={neuron.body.x} cy={neuron.body.y} r={19 * neuron.scale} />
      <circle className={styles.nucleolus} cx={neuron.body.x + 5} cy={neuron.body.y - 4} r={6 * neuron.scale} />
      <Glow at={start} radius={48 * neuron.scale} strength={pulse(fired, 0, 1.4, 0.2)} />
      <Signal path={neuron.axonLine} progress={clamp01(fired / 2.2)} width={5 * neuron.scale} length={0.3} />
      {neuron.terminalLines.map((path) => (
        <Signal key={path} path={path} progress={clamp01((fired - 1.6) / 1.2)} width={4 * neuron.scale} length={0.5} />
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
        text={pick(texts.excitatory)}
        strength={1 - 0.6 * pulse(time, inhibition.start, balance.start, 0.5)}
      />
      <Label
        {...labels.inhibitory}
        text={pick(texts.inhibitory)}
        strength={0.4 + 0.6 * Math.max(1 - ramp(time, 4, 4.5), ramp(time, inhibition.start, inhibition.start + 0.5))}
      />
      <Label
        {...labels.trigger}
        text={pick(texts.trigger)}
        strength={pulse(time, summation.start + 0.3, spike.start + 0.4, 0.5) + pulse(time, balance.start + 0.3, verdictTime, 0.5)}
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
  compactSize: { width: 380, height: 530 },
};
