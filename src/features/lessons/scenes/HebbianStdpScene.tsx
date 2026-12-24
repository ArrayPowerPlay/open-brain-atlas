/**
 * Drawing of scene 7: neuron A and neuron B with their synapse, beside the timing of their spikes and the change
 * that follows. Spikes and curve share one horizontal axis, so B's spike always stands above the point on the curve.
 * Browsers with 3D graphics show HebbianStage.tsx instead; this flat drawing stands in for it elsewhere.
 */
import { lazy, memo } from 'react';
import { hebbianStdp, phaseRange } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { Cell } from '../drawing/Cell.tsx';
import styles from '../drawing/drawing.module.css';
import { smoothPath, type Point } from '../drawing/geometry.ts';
import { Label } from '../drawing/Label.tsx';
import { clamp01, pulse, ramp } from '../drawing/motion.ts';
import { LINE, TextLines, wrapText } from '../drawing/TextLines.tsx';
import { buildNeuron, type NeuronShape } from '../drawing/neuronShape.ts';
import { Glow, Signal } from '../drawing/Signal.tsx';
import { change, interval, LONGEST, PAIRS, strength, SWEEP, TRAVEL } from './stdpModel.ts';
import type { SceneDrawing, SceneProps } from './types.ts';

type LabelId = 'sender' | 'receiver' | 'synapse';

/** Area of the graph, with the heights of both rows of spikes and of the curve. */
interface Panel {
  x: number;
  width: number;
  title: number;
  rows: { sender: number; receiver: number; size: number };
  curveTitle: number;
  /** Height of the line "no change", and how far a change of 1 reaches from it. */
  zero: number;
  unit: number;
  floor: number;
}

interface Layout {
  sender: NeuronShape;
  receiver: NeuronShape;
  synapse: Point;
  /** Radius of the synapse at its first strength. */
  bulb: number;
  panel: Panel;
  labels: Record<LabelId, { at: Point; anchor?: 'start' | 'middle' | 'end' }>;
  verdict: Point;
}

const WIDE: Layout = {
  sender: buildNeuron({ body: { x: 142, y: 168 }, scale: 0.56, axon: [{ x: 236, y: 180 }, { x: 288, y: 222 }, { x: 318, y: 262 }] }),
  receiver: buildNeuron({ body: { x: 402, y: 288 }, scale: 0.56, axon: [{ x: 484, y: 294 }, { x: 560, y: 286 }] }),
  synapse: { x: 324, y: 272 },
  bulb: 13,
  panel: { x: 614, width: 326, title: 52, rows: { sender: 84, receiver: 122, size: 24 }, curveTitle: 180, zero: 322, unit: 116, floor: 412 },
  labels: {
    sender: { at: { x: 142, y: 40 }, anchor: 'middle' },
    receiver: { at: { x: 410, y: 440 }, anchor: 'middle' },
    synapse: { at: { x: 160, y: 356 }, anchor: 'middle' },
  },
  verdict: { x: 312, y: 140 },
};

const COMPACT: Layout = {
  sender: buildNeuron({ body: { x: 78, y: 70 }, scale: 0.3, axon: [{ x: 126, y: 72 }, { x: 146, y: 90 }, { x: 150, y: 116 }] }),
  receiver: buildNeuron({ body: { x: 150, y: 206 }, scale: 0.3, angle: 90, axon: [{ x: 150, y: 256 }, { x: 148, y: 320 }] }),
  synapse: { x: 150, y: 124 },
  bulb: 10,
  panel: { x: 230, width: 146, title: 14, rows: { sender: 24, receiver: 48, size: 17 }, curveTitle: 92, zero: 186, unit: 58, floor: 254 },
  labels: {
    sender: { at: { x: 220, y: 20 }, anchor: 'end' },
    receiver: { at: { x: 4, y: 290 } },
    synapse: { at: { x: 222, y: 98 }, anchor: 'end' },
  },
  verdict: { x: 42, y: 188 },
};

const hebb = phaseRange(hebbianStdp, 'hebb');
const before = phaseRange(hebbianStdp, 'before');
const after = phaseRange(hebbianStdp, 'after');
const variety = phaseRange(hebbianStdp, 'variety');

/** Below this width the numbers of the graph would touch. */
const NARROW = 240;

/** Returns the horizontal place of an interval. */
const along = ({ x, width }: Panel, gap: number) => x + width / 2 + (gap / LONGEST) * (width / 2 - 14);

/** Samples a curve between two intervals. */
const sample = (panel: Panel, from: number, to: number, value: (gap: number) => number): Point[] =>
  Array.from({ length: 121 }, (_, step) => {
    const gap = from + ((to - from) * step) / 120;
    return { x: along(panel, gap), y: panel.zero - value(gap) * panel.unit };
  });

/** Texts of the graph. */
type PanelTexts = Record<'spikes' | 'change' | 'senderFirst' | 'receiverFirst' | 'stronger' | 'weaker', string>;

/** The parts of the graph that never change: axes, numbers, names and the whole curve. */
const PanelFrame = memo(function PanelFrame({ panel, texts }: { panel: Panel; texts: PanelTexts }) {
  const { x, width, title, rows, curveTitle, zero, floor } = panel;
  const middle = along(panel, 0);
  const narrow = width < NARROW;
  /** Closes a piece of the curve along the line "no change". */
  const area = (from: number, to: number) => `${smoothPath(sample(panel, from, to, change))}V${zero}H${along(panel, from)}Z`;
  return (
    <>
      <text className={styles.chartTitle} x={x} y={title}>
        {texts.spikes}
      </text>
      {(['sender', 'receiver'] as const).map((row) => (
        <g key={row}>
          <line className={styles.gridLine} x1={x + 20} x2={x + width} y1={rows[row] + rows.size / 2} y2={rows[row] + rows.size / 2} />
          <text className={styles.place} x={x} y={rows[row] + rows.size / 2 + 5}>
            {row === 'sender' ? 'A' : 'B'}
          </text>
        </g>
      ))}
      <text className={styles.chartTitle} x={x} y={curveTitle}>
        {texts.change}
      </text>
      <path className={styles.gainArea} d={area(0, LONGEST)} />
      <path className={styles.lossArea} d={area(-LONGEST, 0)} />
      <line className={styles.axis} x1={x} x2={x + width} y1={zero} y2={zero} />
      <line className={styles.gridLine} x1={middle} x2={middle} y1={curveTitle + 12} y2={floor} />
      <path className={styles.curve} d={smoothPath(sample(panel, -LONGEST, LONGEST, change))} />
      <text className={styles.chartTitle} x={x + width} y={curveTitle + 26} textAnchor="end">
        {texts.stronger}
      </text>
      <text className={styles.chartTitle} x={x} y={floor - 4}>
        {texts.weaker}
      </text>
      {/* A narrow graph has room for the ends and the zero only. The last number, which carries the unit, ends with the graph. */}
      {(narrow ? [-60, 0, 60] : [-50, -20, 0, 20, 50]).map((gap, index, { length }) => {
        const last = index === length - 1;
        const flush = narrow && last;
        return (
          <g key={gap}>
            <line className={styles.axis} x1={along(panel, gap)} x2={along(panel, gap)} y1={zero - 3} y2={zero + 3} />
            <text className={styles.axisText} x={flush ? x + width : along(panel, gap)} y={floor + 18} textAnchor={flush ? 'end' : 'middle'}>
              {`${gap === 0 ? '' : gap < 0 ? '−' : '+'}${Math.abs(gap)}${last ? ' ms' : ''}`}
            </text>
          </g>
        );
      })}
      <text className={styles.axisText} x={narrow ? x : along(panel, -35)} y={floor + 38} textAnchor={narrow ? 'start' : 'middle'}>
        ← {texts.receiverFirst}
      </text>
      <text className={styles.axisText} x={narrow ? x + width : along(panel, 35)} y={floor + 38} textAnchor={narrow ? 'end' : 'middle'}>
        {texts.senderFirst} →
      </text>
    </>
  );
});

/** Returns how brightly a neuron shines because of its spikes (0–1). */
const firing = (neuron: 'sender' | 'receiver', time: number) =>
  Math.max(0, ...PAIRS.map((pair) => pulse(time, pair[neuron] - 0.08, pair[neuron] + 0.7, 0.2)));

/** One neuron with its letter, its glow and the signal along its axon. */
function Neuron({ shape, letter, glow, spikes, travel, time }: { shape: NeuronShape; letter: string; glow: number; spikes: number[]; travel: number; time: number }) {
  const { body, scale } = shape;
  return (
    <>
      <Cell outlines={shape.outlines} light={body} lightRadius={130 * scale} part={`neuron${letter}`} />
      <Glow at={body} radius={135 * scale} strength={glow} />
      {spikes.map((spike) => (
        <Signal key={spike} path={shape.axonLine} progress={clamp01((time - spike) / travel)} width={6 * scale} length={0.4} />
      ))}
      <text className={styles.bodyLetter} x={body.x} y={body.y + 6}>
        {letter}
      </text>
    </>
  );
}

/** Draws the scene at one moment. */
function Scene({ time, compact }: SceneProps) {
  const { pick } = useI18n();
  const layout = compact ? COMPACT : WIDE;
  const { sender, receiver, synapse, bulb, panel, labels, verdict } = layout;
  const { labels: texts } = hebbianStdp;
  const now = strength(time);
  const gap = interval(time);
  const { rows } = panel;
  const glow = { sender: firing('sender', time), receiver: firing('receiver', time) };
  const spot = { x: along(panel, gap), y: panel.zero - change(gap) * panel.unit };
  const opposite = ramp(time, variety.start + 1.5, variety.start + 2.5);
  const swept = pulse(time, SWEEP.start, variety.start + 1, 0.4);

  return (
    <>
      <Neuron shape={receiver} letter="B" glow={glow.receiver} spikes={PAIRS.map((pair) => pair.receiver)} travel={1.3} time={time} />
      <Neuron shape={sender} letter="A" glow={glow.sender} spikes={PAIRS.map((pair) => pair.sender)} travel={TRAVEL} time={time} />
      <Glow
        at={synapse}
        radius={bulb * 3.2}
        strength={Math.max(0, ...PAIRS.map((pair) => pulse(time, pair.sender + TRAVEL - 0.15, pair.sender + TRAVEL + 0.8, 0.2)))}
      />
      <circle className={styles.synapseBulb} data-part="synapse" cx={synapse.x} cy={synapse.y} r={bulb * now} />
      <circle className={now > 1 ? styles.synapseRingInside : styles.synapseRing} cx={synapse.x} cy={synapse.y} r={bulb} opacity={ramp(Math.abs(now - 1), 0.04, 0.12)} />

      <Label {...labels.sender} text={pick(texts.sender)} />
      <Label {...labels.receiver} text={pick(texts.receiver)} />
      <Label {...labels.synapse} target={synapse} part="synapse" text={pick(texts.synapse)} strength={1 - 0.5 * ramp(time, hebb.end, hebb.end + 0.5)} />
      {([['stronger', before], ['weaker', after]] as const).map(([word, phase]) => (
        <text
          key={word}
          className={styles.verdict}
          x={verdict.x}
          y={verdict.y}
          textAnchor="middle"
          opacity={pulse(time, phase.start + 2.8, phase.end + 0.2, 0.4)}
        >
          {pick(texts[word])}
        </text>
      ))}

      <g opacity={0.45 + 0.55 * ramp(time, hebb.end - 0.2, hebb.end + 0.6)}>
        <PanelFrame
          panel={panel}
          texts={{
            spikes: pick(texts.spikes),
            change: pick(texts.change),
            senderFirst: pick(texts.senderFirst),
            receiverFirst: pick(texts.receiverFirst),
            stronger: pick(texts.stronger),
            weaker: pick(texts.weaker),
          }}
        />
        <g opacity={swept}>
          <path className={styles.trace} d={smoothPath(sample(panel, -LONGEST, Math.max(gap, -LONGEST + 0.1), change))} />
        </g>
        <g opacity={opposite}>
          <path className={styles.curveOpposite} d={smoothPath(sample(panel, -LONGEST, LONGEST, (value) => -change(value)))} />
          <TextLines
            className={styles.chartTitle}
            lines={wrapText(pick(texts.opposite), panel.width / 2 - 10)}
            x={along(panel, 0) - 8}
            y={panel.curveTitle + 26}
            anchor="end"
          />
        </g>
        {(['sender', 'receiver'] as const).map((row) => {
          const x = along(panel, row === 'sender' ? 0 : gap);
          return (
            <g key={row}>
              <line className={styles.spike} x1={x} x2={x} y1={rows[row]} y2={rows[row] + rows.size} />
              <g opacity={glow[row]}>
                <line className={styles.spikeLit} x1={x} x2={x} y1={rows[row]} y2={rows[row] + rows.size} />
              </g>
            </g>
          );
        })}
        {/* From B's spike to the point on the curve, leaving out the words in between. */}
        {[
          [rows.receiver + rows.size + 4, panel.curveTitle - LINE],
          [panel.curveTitle + 32, spot.y - 8],
        ].map(([from, to]) => to! > from! && <line key={from} className={styles.guide} x1={spot.x} x2={spot.x} y1={from} y2={to} />)}
        <circle className={styles.traceDot} cx={spot.x} cy={spot.y} r={7} />
      </g>
    </>
  );
}

export const hebbianStdpDrawing: SceneDrawing = {
  Scene,
  wideSize: { width: 960, height: 480 },
  compactSize: { width: 380, height: 304 },
  Stage3D: lazy(() => import('./HebbianStage.tsx')),
};
