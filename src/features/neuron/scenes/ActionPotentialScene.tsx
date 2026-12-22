/**
 * Drawing of scene 2: channels in a piece of membrane, beside the voltage they produce.
 */
import { memo } from 'react';
import { actionPotential, phaseRange, sceneDuration } from '../../../data/neuron/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { Channel } from '../drawing/Channel.tsx';
import styles from '../drawing/drawing.module.css';
import { curve, pointAt, smoothPath, type Point } from '../drawing/geometry.ts';
import { Ion, type IonKind } from '../drawing/Ion.tsx';
import { Label } from '../drawing/Label.tsx';
import { clamp01, drift, ease, pulse, ramp, scatter } from '../drawing/motion.ts';
import { Glow } from '../drawing/Signal.tsx';
import { VoltageGraph } from '../drawing/VoltageGraph.tsx';
import {
  CROSSING_SECONDS,
  POTASSIUM_CROSSINGS,
  potassiumGate,
  SODIUM_CROSSINGS,
  sodiumGate,
  sodiumPlug,
  voltage,
} from './actionPotentialModel.ts';
import type { SceneDrawing, SceneProps } from './types.ts';

/** One ion: where it floats and, if it crosses, when and by which way. */
interface IonPlan {
  kind: IonKind;
  home: Point;
  departure?: number;
  route?: readonly Point[];
}

/** Distance from the middle of a channel to its outer edge. */
const CHANNEL_WIDTH = 28;

interface Layout {
  width: number;
  membraneY: number;
  /** Half the thickness of the membrane. */
  half: number;
  channels: { kind: 'sodium' | 'potassium'; x: number }[];
  ions: IonPlan[];
  /** Lipids of each piece of membrane between two channels. */
  lipids: Point[][];
  labels: Record<'sodium' | 'potassium', { at: Point; target?: Point; anchor?: 'start' | 'end' }>;
  graph: { x: number; y: number; width: number; height: number };
}

/** Height of the gently curved membrane at a horizontal position. */
const membraneAt = (layout: Pick<Layout, 'membraneY' | 'width'>, x: number) =>
  layout.membraneY + Math.sin((x / layout.width) * Math.PI) * -8;

/** Spreads places over an area without obvious rows; the same input always gives the same places. */
function spread(count: number, columns: number, area: { x: number; y: number; width: number; height: number }, seed: number): Point[] {
  const rows = Math.ceil(count / columns);
  const cellWidth = area.width / columns;
  const cellHeight = area.height / rows;
  return Array.from({ length: count }, (_, index) => {
    const row = Math.floor(index / columns);
    const slack = { x: Math.max(0, cellWidth - 34), y: Math.max(0, cellHeight - 34) };
    return {
      x: area.x + ((index % columns) + 0.5) * cellWidth + (scatter(seed + index) - 0.5) * slack.x,
      y: area.y + (row + 0.5) * cellHeight + (scatter(seed + index + 50) - 0.5) * slack.y,
    };
  });
}

interface LayoutOptions extends Pick<Layout, 'width' | 'membraneY' | 'half' | 'channels' | 'graph' | 'labels'> {
  /** Heights of the areas outside and inside where ions float. */
  outside: { y: number; height: number };
  inside: { y: number; height: number };
  columns: number;
  rows: number;
}

/** Places lipids and ions, and plans every crossing. */
function createLayout({ outside, inside, columns, rows, ...base }: LayoutOptions): Layout {
  const count = columns * rows;
  const area = { x: 6, width: base.width - 12 };
  const above = spread(count, columns, { ...area, ...outside }, 1);
  const below = spread(count, columns, { ...area, ...inside }, 200);
  /** Every fourth place holds the ion that is rarer on that side. */
  const isRare = (index: number) => index % 4 === 2;

  const crossing = Math.min(8, Math.floor(count / 2));
  const [above1, above2] = [above.filter((_, index) => !isRare(index)), above.filter((_, index) => isRare(index))];
  const [below1, below2] = [below.filter((_, index) => !isRare(index)), below.filter((_, index) => isRare(index))];

  /** Plans the crossings of one kind: ions near a channel go through it and end at one of the free places. */
  function plan(homes: Point[], kind: 'sodium' | 'potassium', departures: readonly number[], places: Point[]): IonPlan[] {
    const direction = kind === 'sodium' ? 1 : -1;
    const reach = base.half + 16;
    const channels = base.channels.filter((channel) => channel.kind === kind);
    const freeHomes = [...homes];
    const freePlaces = [...places];
    const travellers = departures.map((departure, order): IonPlan => {
      const { x } = channels[order % channels.length]!;
      const y = membraneAt(base, x);
      const home = takeNearest(freeHomes, { x, y });
      const route = curve([
        home,
        { x, y: y - direction * reach },
        { x, y: y + direction * reach },
        takeNearest(freePlaces, { x, y }),
      ]);
      return { kind, home, departure, route };
    });
    return [...travellers, ...freeHomes.map((home) => ({ kind, home }))];
  }

  // Na⁺ gathers in a staggered row just inside; later K⁺ takes the places that Na⁺ has left outside.
  const landings = base.channels
    .filter(({ kind }) => kind === 'sodium')
    .flatMap(({ x }) => [-1.5, -0.5, 0.5, 1.5].map((step) => ({ x: x + step * 33, y: inside.y - (Math.abs(step) < 1 ? 6 : 20) })));
  const sodium = plan(above1, 'sodium', SODIUM_CROSSINGS.slice(0, crossing), landings);
  const vacated = sodium.filter(({ departure }) => departure !== undefined).map(({ home }) => home);
  const potassium = plan(below1, 'potassium', POTASSIUM_CROSSINGS.slice(0, crossing), vacated);

  return {
    ...base,
    ions: [
      ...sodium,
      ...potassium,
      ...above2.map((home): IonPlan => ({ kind: 'potassium', home })),
      ...below2.map((home): IonPlan => ({ kind: 'sodium', home })),
    ],
    lipids: fillWithLipids(base),
  };
}

/** Removes the place nearest to a point from the list and returns it. */
function takeNearest(places: Point[], { x, y }: Point): Point {
  const distance = (place: Point) => Math.hypot(place.x - x, place.y - y);
  const nearest = places.reduce((best, place) => (distance(place) < distance(best) ? place : best));
  places.splice(places.indexOf(nearest), 1);
  return nearest;
}

/** Fills the membrane with evenly spaced lipids that touch the channels on both sides. */
function fillWithLipids(layout: Pick<Layout, 'membraneY' | 'width' | 'channels'>): Point[][] {
  const room = CHANNEL_WIDTH + 7;
  const starts = [0, ...layout.channels.map(({ x }) => x + room)];
  const ends = [...layout.channels.map(({ x }) => x - room), layout.width];
  return starts.map((start, index) => {
    const end = ends[index]!;
    const count = Math.round((end - start) / 12.5);
    return Array.from({ length: count + 1 }, (_, step) => {
      const x = start + ((end - start) * step) / count;
      return { x, y: membraneAt(layout, x) };
    });
  });
}

const WIDE = createLayout({
  width: 580,
  membraneY: 236,
  half: 27,
  channels: [
    { kind: 'sodium', x: 110 },
    { kind: 'potassium', x: 232 },
    { kind: 'sodium', x: 354 },
    { kind: 'potassium', x: 476 },
  ],
  outside: { y: 30, height: 104 },
  inside: { y: 346, height: 100 },
  columns: 8,
  rows: 2,
  graph: { x: 626, y: 60, width: 318, height: 350 },
  labels: {
    sodium: { at: { x: 130, y: 164 }, target: { x: 122, y: 186 } },
    potassium: { at: { x: 456, y: 164 }, target: { x: 464, y: 186 }, anchor: 'end' },
  },
});

const COMPACT = createLayout({
  width: 380,
  membraneY: 152,
  half: 23,
  channels: [
    { kind: 'sodium', x: 112 },
    { kind: 'potassium', x: 268 },
  ],
  outside: { y: 24, height: 50 },
  inside: { y: 248, height: 42 },
  columns: 8,
  rows: 1,
  graph: { x: 6, y: 326, width: 364, height: 170 },
  labels: {
    sodium: { at: { x: 90, y: 96 }, anchor: 'end' },
    potassium: { at: { x: 290, y: 96 } },
  },
});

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

/** Returns where an ion is: floating at home, on its way, or floating where it arrived. */
function ionPosition({ home, departure, route }: IonPlan, seed: number, time: number): Point {
  const wander = drift(seed, time, 4);
  const share = departure === undefined ? 0 : clamp01((time - departure) / CROSSING_SECONDS);
  const base = route && share > 0 ? pointAt(route, ease(share)) : home;
  // No wandering inside the narrow pore.
  const freedom = 1 - pulse(share, 0.15, 0.85, 0.2);
  return { x: base.x + wander.x * freedom, y: base.y + wander.y * freedom };
}

/** Plus and minus signs along the membrane. They fade and swap sides as the voltage crosses zero. */
function Charges({ layout, time }: { layout: Layout; time: number }) {
  const value = voltage(time);
  const strength = clamp01(Math.abs(value) / 60);
  const [outside, inside] = value < 0 ? ['+', '−'] : ['−', '+'];
  const spots = [
    8,
    ...layout.channels.slice(1).map(({ x }, index) => (x + layout.channels[index]!.x) / 2),
    layout.width - 8,
  ];
  return (
    <g className={styles.charge} opacity={strength}>
      {spots
        .flatMap((x) => (x === 8 ? [22, 44] : x === layout.width - 8 ? [x - 36, x - 14] : [x - 11, x + 11]))
        .map((x) => (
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
  const height = half * 2 + 34;
  const stimulusGlow = pulse(time, stimulus.start + 0.2, depolarization.start + 1, 1);
  const channelLabels = {
    sodium: 1 - 0.55 * ramp(time, peak.end, peak.end + 1),
    potassium: 0.45 + 0.55 * ramp(time, peak.start, peak.start + 1),
  };

  return (
    <>
      <text className={styles.place} x={8} y={compact ? 16 : 22}>
        {pick(labels.outside)}
      </text>
      <text className={styles.place} x={8} y={compact ? 308 : 470}>
        {pick(labels.inside)}
      </text>
      <Glow at={{ x: 30, y: layout.membraneY + half }} radius={110} strength={stimulusGlow} />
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
            />
          </g>
        );
      })}
      {(['sodium', 'potassium'] as const).map((kind) => (
        <Label
          key={kind}
          {...layout.labels[kind]}
          text={pick(kind === 'sodium' ? labels.sodiumChannel : labels.potassiumChannel)}
          strength={channelLabels[kind]}
        />
      ))}
      {layout.ions.map((ion, index) => (
        <Ion key={index} kind={ion.kind} at={ionPosition(ion, index, time)} />
      ))}
      <Label
        text={pick(labels.stimulus)}
        at={{ x: 12, y: layout.membraneY + half + 48 }}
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
  compactSize: { width: 380, height: 498 },
};
