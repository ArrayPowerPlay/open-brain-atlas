/**
 * Drawing of scene 2: channels in a piece of membrane, beside the voltage they produce. This flat drawing is shown where
 * the browser has no 3D graphics; otherwise ActionPotentialStage.tsx takes its place.
 */
import { lazy, memo } from 'react';
import { actionPotential, phaseRange, sceneDuration } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { Channel } from '../drawing/Channel.tsx';
import styles from '../drawing/drawing.module.css';
import { smoothPath, type Point } from '../drawing/geometry.ts';
import { Ion } from '../drawing/Ion.tsx';
import { Label } from '../drawing/Label.tsx';
import { clamp01, pulse, ramp } from '../drawing/motion.ts';
import { Glow } from '../drawing/Signal.tsx';
import { VoltageGraph } from '../drawing/VoltageGraph.tsx';
import { CHANNEL_WIDTH, channelHeight, COMPACT, ionPosition, membraneAt, WIDE, type Layout } from './actionPotentialLayout.ts';
import { potassiumGate, sodiumGate, sodiumPlug, voltage } from './actionPotentialModel.ts';
import type { SceneDrawing, SceneProps } from './types.ts';

/** The two layers of lipids. They never change while the scene plays. */
const Membrane = memo(function Membrane({ layout }: { layout: Layout }) {
  const { half, lipids } = layout;
  /** Returns the area between the two layers of one piece. */
  const band = (piece: Point[]) =>
    smoothPath([...piece.map(({ x, y }) => ({ x, y: y - half })), ...piece.map(({ x, y }) => ({ x, y: y + half })).reverse()], true);
  return (
    <>
      {lipids.map((piece) => (
        <path key={piece[0]!.x} className={styles.membraneBand} d={band(piece)} />
      ))}
      {lipids.flat().map(({ x, y }) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path
            className={styles.lipidTail}
            d={`M-2.5 ${-half}q-2 ${half * 0.4} 0 ${half * 0.86}M2.5 ${-half}q2 ${half * 0.4} 0 ${half * 0.86}M-2.5 ${half}q-2 ${-half * 0.4} 0 ${-half * 0.86}M2.5 ${half}q2 ${-half * 0.4} 0 ${-half * 0.86}`}
          />
          <circle className={styles.lipid} cy={-half} r={5.6} />
          <circle className={styles.lipid} cy={half} r={5.6} />
        </g>
      ))}
    </>
  );
});

/** Plus and minus signs along the membrane. They fade and swap sides as the voltage crosses zero. */
function Charges({ layout, time }: { layout: Layout; time: number }) {
  const value = voltage(time);
  const strength = clamp01(Math.abs(value) / 60);
  const [outside, inside] = value < 0 ? ['+', '−'] : ['−', '+'];
  return (
    <g className={styles.charge} opacity={strength}>
      {layout.charges.map((x) => (
        <g key={x} transform={`translate(${x} ${membraneAt(layout, x)})`}>
          <text y={-layout.half - 11}>{outside}</text>
          <text y={layout.half + 22}>{inside}</text>
        </g>
      ))}
    </g>
  );
}

const stimulus = phaseRange(actionPotential, 'stimulus');
const depolarization = phaseRange(actionPotential, 'depolarization');
const peak = phaseRange(actionPotential, 'peak');
const repolarization = phaseRange(actionPotential, 'repolarization');
const duration = sceneDuration(actionPotential);

/** Draws the scene at one moment. */
function Scene({ time, compact }: SceneProps) {
  const { pick } = useI18n();
  const layout = compact ? COMPACT : WIDE;
  const { labels } = actionPotential;
  const { half, graph } = layout;
  const height = channelHeight(half);
  const stimulusGlow = pulse(time, stimulus.start + 0.2, depolarization.start + 1, 1);
  const channelLabels = {
    sodium: 1 - 0.55 * ramp(time, peak.end, peak.end + 1),
    potassium: 0.45 + 0.55 * ramp(time, peak.start, peak.start + 1),
  };

  return (
    <>
      <text className={styles.place} x={8} y={layout.outsideLabel}>
        {pick(labels.outside)}
      </text>
      <text className={styles.place} x={8} y={layout.insideLabel}>
        {pick(labels.inside)}
      </text>
      <Glow at={{ x: 30, y: layout.membraneY + half }} radius={compact ? 66 : 110} strength={stimulusGlow} />
      <Membrane layout={layout} />
      <Charges layout={layout} time={time} />
      {layout.channels.map(({ kind, x }) => {
        const y = membraneAt(layout, x);
        const flow =
          kind === 'sodium'
            ? sodiumGate(time) * (1 - sodiumPlug(time))
            : potassiumGate(time) * (1 - 0.4 * ramp(time, repolarization.end, repolarization.end + 1));
        return (
          <g key={x}>
            <Glow
              at={{ x, y }}
              radius={72}
              strength={flow * 0.7}
              color={kind === 'sodium' ? 'var(--scene-sodium)' : 'var(--scene-potassium)'}
            />
            <Channel
              x={x}
              y={y}
              height={height}
              width={CHANNEL_WIDTH}
              open={kind === 'sodium' ? sodiumGate(time) : potassiumGate(time)}
              plug={kind === 'sodium' ? sodiumPlug(time) : undefined}
              tone={kind}
              part={`${kind}Channel`}
            />
          </g>
        );
      })}
      {layout.ions.map((ion, index) => (
        <Ion key={index} kind={ion.kind} at={ionPosition(ion, index, time, layout.wander)} />
      ))}
      {/* In front of the ions: on small screens they pass the names of the channels. */}
      {(['sodium', 'potassium'] as const).map((kind) => (
        <Label
          key={kind}
          part={`${kind}Channel`}
          {...layout.labels[kind]}
          text={pick(kind === 'sodium' ? labels.sodiumChannel : labels.potassiumChannel)}
          strength={channelLabels[kind]}
        />
      ))}
      <Label
        text={pick(labels.stimulus)}
        at={layout.stimulusLabel}
        strength={pulse(time, stimulus.start + 0.3, depolarization.start + 0.6, 0.5)}
      />
      <VoltageGraph
        {...graph}
        voltage={voltage}
        duration={duration}
        time={time}
        labels={{
          title: pick(labels.voltage),
          threshold: pick(labels.threshold),
          time: pick(labels.time),
        }}
      />
    </>
  );
}

export const actionPotentialDrawing: SceneDrawing = {
  Scene,
  wideSize: { width: 960, height: 480 },
  compactSize: { width: 380, height: 304 },
  Stage3D: lazy(() => import('./ActionPotentialStage.tsx')),
};
