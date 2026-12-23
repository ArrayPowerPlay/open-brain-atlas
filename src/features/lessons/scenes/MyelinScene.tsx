/**
 * Drawing of scene 5: one signal in a bare axon and one in a myelinated axon, cut open lengthwise. Browsers with 3D
 * graphics show MyelinStage.tsx instead; this flat drawing stands in for it elsewhere.
 */
import { lazy, memo, useId } from 'react';
import { myelin, phaseRange } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { Cell } from '../drawing/Cell.tsx';
import { Channel } from '../drawing/Channel.tsx';
import styles from '../drawing/drawing.module.css';
import { channelWall, smoothPath, taper, type Point } from '../drawing/geometry.ts';
import { Label } from '../drawing/Label.tsx';
import { clamp01, drift, mix, pulse, ramp } from '../drawing/motion.ts';
import { disc } from '../drawing/neuronShape.ts';
import { Glow } from '../drawing/Signal.tsx';
import { arrived, NODE_COUNT, position, sincePassing, strengthAt, type Axon } from './myelinModel.ts';
import type { SceneDrawing, SceneProps } from './types.ts';

/** A piece of myelin: a rounded block that follows the slope of the axon. */
interface Sleeve {
  centre: Point;
  length: number;
  angle: number;
}

/** One axon with everything that sits on it. */
interface AxonLayout {
  kind: Axon;
  outlines: string[];
  /** Place along the axon (0–1) and position of each group of Na⁺ channels. */
  sites: { place: number; at: Point }[];
  sleeves: Sleeve[];
  bulb: Point;
}

/** The cell that makes the myelin is only part of the 3D view. */
type LabelId = Exclude<keyof typeof myelin.labels, 'arrived' | 'glia'>;

interface Layout {
  /** Where the signal starts and where it arrives. */
  from: number;
  to: number;
  thickness: number;
  axons: AxonLayout[];
  /** Width of a node of Ranvier. */
  gap: number;
  labels: Record<LabelId, { at: Point; target?: Point; anchor?: 'start' | 'middle' | 'end' }>;
}

interface LayoutOptions extends Pick<Layout, 'from' | 'to' | 'thickness' | 'gap'> {
  width: number;
  /** Height of the middle of each axon. */
  heights: Record<Axon, number>;
  /** Groups of channels along the bare axon. */
  bareSites: number;
  /** Places of the labels, measured from what they point at where they point at something. */
  labels: Record<'bare' | 'wrapped', Point> & Record<'channels' | 'sheath' | 'node', { dx: number; y: number; anchor?: 'start' | 'middle' | 'end' }>;
  /** Which group of channels, piece of myelin and node the labels point at, and whether the myelin is met from above. */
  pointsAt: { channels: number; sheath: number; node: number; sheathSide: -1 | 1 };
}

/** Size of a channel in an axon of the given thickness. */
const channelSize = (thickness: number) => ({ width: thickness * 0.2, height: thickness * 0.55 });

/** How far the myelin reaches from the middle of the axon, compared with the thickness of the axon. */
const MYELIN_REACH = 0.975;

/** Builds both axons for one screen shape. */
function createLayout({ width, heights, bareSites, labels: places, pointsAt, ...base }: LayoutOptions): Layout {
  const { from, to, thickness, gap } = base;
  /** Returns the middle of an axon at a horizontal position; it is gently curved. */
  const middle = (kind: Axon, x: number): Point => ({
    x,
    y: heights[kind] + Math.sin((x / width) * Math.PI * 2) * thickness * 0.2 * (kind === 'bare' ? 1 : -1),
  });
  const axons = (['bare', 'wrapped'] as const).map((kind): AxonLayout => {
    const line = Array.from({ length: 41 }, (_, step) => middle(kind, mix(-30, to + 4, step / 40)));
    const end = line.at(-1)!;
    const bulb = { x: end.x + thickness * 1.5, y: end.y };
    const count = kind === 'bare' ? bareSites : NODE_COUNT;
    const sites = Array.from({ length: count }, (_, index) => {
      const place = index / (count - 1);
      return { place, at: middle(kind, mix(from, to, place)) };
    });
    // The first piece covers what lies before the first node, so the axon does not seem to begin there.
    const edges = [from - (to - from) / (NODE_COUNT - 1), ...sites.map(({ at }) => at.x)];
    const sleeves = edges.slice(1).map((right, index): Sleeve => {
      const [start, stop] = [middle(kind, edges[index]! + gap / 2), middle(kind, right - gap / 2)];
      return {
        centre: { x: (start.x + stop.x) / 2, y: (start.y + stop.y) / 2 },
        length: stop.x - start.x,
        angle: (Math.atan2(stop.y - start.y, stop.x - start.x) * 180) / Math.PI,
      };
    });
    return {
      kind,
      outlines: [
        smoothPath(taper(line, thickness, thickness), true),
        smoothPath(taper([end, { x: end.x + thickness * 0.4, y: end.y }, bulb], thickness, thickness * 0.55), true),
        disc(bulb, thickness * 0.72),
      ],
      sites,
      sleeves: kind === 'bare' ? [] : sleeves,
      bulb,
    };
  });
  const [bareAxon, wrappedAxon] = axons as [AxonLayout, AxonLayout];
  /** Builds a label beside the spot it points at. */
  const pointing = ({ dx, y, anchor }: LayoutOptions['labels']['node'], target: Point) => ({ at: { x: target.x + dx, y }, target, anchor });
  const channel = bareAxon.sites[pointsAt.channels]!.at;
  const sleeve = wrappedAxon.sleeves[pointsAt.sheath]!.centre;
  const node = wrappedAxon.sites[pointsAt.node]!.at;
  return {
    ...base,
    axons,
    labels: {
      bare: { at: places.bare },
      wrapped: { at: places.wrapped },
      channels: pointing(places.channels, channelWall({ x: channel.x, y: channel.y + thickness / 2 }, channelSize(thickness), 1, 0.6)),
      sheath: pointing(places.sheath, { x: sleeve.x, y: sleeve.y + pointsAt.sheathSide * thickness * 0.76 }),
      // In the gap, but beside the channel in its middle and the ion that waits below it.
      node: pointing(places.node, { x: node.x + gap * 0.28, y: node.y + thickness * 0.86 }),
    },
  };
}

const WIDE = createLayout({
  width: 960,
  from: 62,
  to: 820,
  thickness: 38,
  heights: { bare: 132, wrapped: 342 },
  bareSites: 17,
  gap: 26,
  labels: {
    bare: { x: 24, y: 44 },
    wrapped: { x: 24, y: 254 },
    channels: { dx: 14, y: 214 },
    sheath: { dx: 0, y: 254, anchor: 'middle' },
    node: { dx: 14, y: 432 },
  },
  pointsAt: { channels: 8, sheath: 3, node: 3, sheathSide: -1 },
});

const COMPACT = createLayout({
  width: 380,
  from: 24,
  to: 304,
  thickness: 27,
  heights: { bare: 76, wrapped: 226 },
  bareSites: 10,
  gap: 17,
  labels: {
    bare: { x: 6, y: 20 },
    wrapped: { x: 6, y: 168 },
    channels: { dx: 4, y: 136 },
    sheath: { dx: 0, y: 294, anchor: 'end' },
    node: { dx: 8, y: 294 },
  },
  pointsAt: { channels: 5, sheath: 3, node: 3, sheathSide: 1 },
});

const overview = phaseRange(myelin, 'overview');
const bare = phaseRange(myelin, 'bare');
const jumping = phaseRange(myelin, 'jumping');
const race = phaseRange(myelin, 'race');

/** The myelin around one axon, seen in section: layers above and below. It never changes. */
const Sleeves = memo(function Sleeves({ sleeves, thickness }: { sleeves: Sleeve[]; thickness: number }) {
  const layers = [1, 0.66, 0.33].map((share) => thickness + thickness * (2 * MYELIN_REACH - 1) * share);
  return sleeves.map(({ centre, length, angle }) => (
    <g key={centre.x} transform={`translate(${centre.x} ${centre.y}) rotate(${angle})`} className={styles.myelinBlock} data-part="sheath">
      {layers.map((height, index) => (
        <rect
          key={height}
          x={-length / 2 + index * 1.5}
          y={-height / 2}
          width={length - index * 3}
          height={height}
          rx={thickness * 0.3}
        />
      ))}
    </g>
  ));
});

/** Light inside an axon whose strength changes along the way, given as `[x, strength]` stops from left to right. */
function Band({ outlines, stops, opacity = 1 }: { outlines: string[]; stops: [x: number, strength: number][]; opacity?: number }) {
  const id = useId();
  const start = stops[0]![0];
  const length = stops.at(-1)![0] - start;
  return (
    <g opacity={opacity}>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={start} x2={start + length} y1={0} y2={0}>
        {stops.map(([x, strength]) => (
          <stop key={x} offset={(x - start) / length} className={styles.glowStop} stopOpacity={strength} />
        ))}
      </linearGradient>
      {outlines.map((outline) => (
        <path key={outline} d={outline} fill={`url(#${id})`} />
      ))}
    </g>
  );
}

/** The signal inside a bare axon: one front that moves steadily and leaves a fading tail. */
function SteadySignal({ layout, axon, time }: { layout: Layout; axon: AxonLayout; time: number }) {
  const way = position('bare', time);
  const fading = 1 - ramp(sincePassing('bare', 1, time), 0.1, 0.9);
  if (way === undefined || fading <= 0) return null;
  const head = mix(layout.from, layout.to, way);
  const tail = (layout.to - layout.from) * 0.2;
  const start = ramp(sincePassing('bare', 0, time), 0, 0.3);
  return <Band outlines={axon.outlines} opacity={fading * start} stops={[[head - tail, 0], [head - tail * 0.3, 0.85], [head, 1], [head + 18, 0]]} />;
}

/** The signal inside a myelinated axon: a spread from each node that weakens until the next node takes over. */
function JumpingSignal({ layout, axon, time }: { layout: Layout; axon: AxonLayout; time: number }) {
  const way = position('wrapped', time);
  if (way === undefined) return null;
  const step = (layout.to - layout.from) / (NODE_COUNT - 1);
  return axon.sites.map(({ place, at }, index) => {
    const reached = ramp(sincePassing('wrapped', place, time), -0.02, 0.12);
    const next = place + 1 / (NODE_COUNT - 1);
    const fading = 1 - ramp(sincePassing('wrapped', Math.min(1, next), time), 0, 0.55);
    if (reached * fading <= 0) return null;
    const last = index === NODE_COUNT - 1;
    const spread = last ? 0 : clamp01((way - place) * (NODE_COUNT - 1));
    const head = at.x + spread * step;
    const weakened = spread >= 1 ? strengthAt(0.9999 / (NODE_COUNT - 1)) : strengthAt(spread / (NODE_COUNT - 1));
    return (
      <Band
        key={place}
        outlines={axon.outlines}
        opacity={reached * fading}
        stops={[[at.x - 22, 0], [at.x - 8, 1], [at.x + 8, 1], [Math.max(head, at.x + 9), weakened], [Math.max(head, at.x + 9) + 18, 0]]}
      />
    );
  });
}

/** Na⁺ channels above and below one site. An ion waits outside each and rushes in while it is open; later another takes its place. */
function Site({ at, thickness, age, time }: { at: Point; thickness: number; age: number; time: number }) {
  const open = pulse(age, -0.05, 0.75, 0.18);
  const entry = clamp01(age / 0.7);
  const half = thickness / 2;
  return [-1, 1].map((side) => {
    const wander = drift(at.x + side, time, thickness * 0.07 * (1 - pulse(entry, 0, 1, 0.1)));
    return (
    <g key={side}>
      <Channel x={at.x} y={at.y + side * half} {...channelSize(thickness)} open={open} tone="sodium" part="channels" />
      <circle
        data-part="sodium"
        className={styles.sodiumDot}
        cx={at.x + wander.x}
        cy={at.y + wander.y + side * mix(half + thickness * 0.5, half * 0.25, entry < 1 ? entry : 0)}
        r={thickness * 0.1}
        opacity={entry < 1 ? 1 - ramp(entry, 0.7, 1) : ramp(age, 1.4, 2)}
      />
    </g>
    );
  });
}

/** Draws the scene at one moment. */
function Scene({ time, compact }: SceneProps) {
  const { pick } = useI18n();
  const layout = compact ? COMPACT : WIDE;
  const { axons, thickness, labels } = layout;
  const { labels: texts } = myelin;
  /** While one axon is explained, the other steps back. */
  const focus: Record<Axon, number> = {
    bare: 1 - 0.65 * pulse(time, jumping.start, race.start + 0.4, 0.6),
    wrapped: 1 - 0.65 * pulse(time, bare.start, jumping.start + 0.4, 0.6),
  };
  const strengths: Record<LabelId, number> = {
    bare: focus.bare,
    wrapped: focus.wrapped,
    channels: pulse(time, bare.start + 0.3, jumping.start, 0.5),
    sheath: ramp(time, 1.2, 1.8) * (1 - ramp(time, overview.end - 0.3, overview.end + 0.2)) + pulse(time, jumping.start + 0.3, race.start, 0.5),
    node: ramp(time, 2.2, 2.8) * (1 - ramp(time, overview.end - 0.3, overview.end + 0.2)) + pulse(time, jumping.start + 0.3, race.start, 0.5),
  };

  return (
    <>
      {axons.map((axon) => {
        const { kind, outlines, sites, sleeves, bulb } = axon;
        const goal = arrived(kind, time);
        return (
          <g key={kind} opacity={focus[kind]}>
            {kind === 'wrapped' &&
              sites.map(({ place, at }) => (
                <rect
                  key={place}
                  className={styles.region}
                  data-part="node"
                  x={at.x - layout.gap / 2}
                  y={at.y - thickness * MYELIN_REACH}
                  width={layout.gap}
                  height={thickness * MYELIN_REACH * 2}
                />
              ))}
            <Sleeves sleeves={sleeves} thickness={thickness} />
            <Cell outlines={outlines} light={{ x: 440, y: bulb.y }} lightRadius={620} part="axon" />
            {kind === 'bare' ? (
              <SteadySignal layout={layout} axon={axon} time={time} />
            ) : (
              <JumpingSignal layout={layout} axon={axon} time={time} />
            )}
            <Glow at={bulb} radius={thickness * 1.5} strength={goal} />
            {sites.map(({ place, at }) => (
              <g key={place}>
                <Glow at={at} radius={thickness * 1.25} strength={0.75 * pulse(sincePassing(kind, place, time), -0.05, 0.8, 0.2)} />
                <Site at={at} thickness={thickness} age={sincePassing(kind, place, time)} time={time} />
              </g>
            ))}
            <g opacity={goal}>
              <text className={styles.verdict} x={bulb.x + thickness * 0.72} y={bulb.y - thickness * 1.35} textAnchor="end">
                {pick(texts.arrived)}
              </text>
            </g>
          </g>
        );
      })}
      {(Object.keys(labels) as LabelId[]).map((id) => (
        <Label key={id} part={id} {...labels[id]} text={pick(texts[id])} strength={strengths[id]} />
      ))}
    </>
  );
}

export const myelinDrawing: SceneDrawing = {
  Scene,
  wideSize: { width: 960, height: 470 },
  compactSize: { width: 380, height: 304 },
  Stage3D: lazy(() => import('./MyelinStage.tsx')),
};
