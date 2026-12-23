/**
 * Drawing of scene 3: a signal crossing from an axon terminal to the next neuron. Browsers with 3D graphics show
 * SynapseStage.tsx instead; this flat drawing stands in for it elsewhere.
 */
import { lazy } from 'react';
import { phaseRange, synapse } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { Cell } from '../drawing/Cell.tsx';
import { Channel } from '../drawing/Channel.tsx';
import styles from '../drawing/drawing.module.css';
import { channelWall, curve, pointAt, smoothPath, taper, type Point } from '../drawing/geometry.ts';
import { disc } from '../drawing/neuronShape.ts';
import { Ion } from '../drawing/Ion.tsx';
import { Label } from '../drawing/Label.tsx';
import { clamp01, drift, ease, mix, pulse, ramp, scatter } from '../drawing/motion.ts';
import { Glow, Signal } from '../drawing/Signal.tsx';
import {
  CALCIUM_DEPARTURES,
  CALCIUM_OPENS,
  CALCIUM_SECONDS,
  CLEARING,
  CLEARING_SECONDS,
  DOCKING,
  DOCKING_SECONDS,
  IMPULSE,
  LETTING_GO,
  RECEPTORS_OPEN,
  RELEASE_TIMES,
  SODIUM_DEPARTURES,
  SODIUM_ROUTES,
  SODIUM_SECONDS,
} from './synapseModel.ts';
import type { SceneDrawing, SceneProps } from './types.ts';

type LabelId = keyof typeof synapse.labels;
/** Place of a label. Labels of proteins and molecules get their target from the thing itself. */
type LabelPlace = { at: Point; target?: Point; anchor?: 'start' | 'middle' | 'end' };

/** Heights of the two membranes that face each other, before scaling. */
const SENDER_EDGE = 252;
const RECEIVER_EDGE = 326;

/** Horizontal places of the parts along the two membranes, measured from the middle. */
const RELEASE_SITES = [-104, 0, 104];
const CALCIUM_CHANNELS = [-52, 52];
const TRANSPORTERS = [-164, 164];
const RECEPTORS = [-104, 0, 104];

/** Where each kind of protein stands and how large it is, before scaling. Both the drawing and the labels use this. */
const proteinAt = {
  calciumChannel: (x: number) => ({ x, y: SENDER_EDGE - 1, width: 13, height: 38 }),
  reuptake: (x: number) => ({ x, y: SENDER_EDGE - 9, width: 13, height: 38 }),
  receptor: (x: number) => ({ x, y: RECEIVER_EDGE + 4, width: 19, height: 44 }),
};

const arrival = phaseRange(synapse, 'arrival');
const calcium = phaseRange(synapse, 'calcium');
const release = phaseRange(synapse, 'release');
const binding = phaseRange(synapse, 'binding');
const response = phaseRange(synapse, 'response');
const cleanup = phaseRange(synapse, 'cleanup');

/** Molecules in one vesicle. */
const LOAD = 7;

interface Layout {
  /** Moves a place, given from the middle of the synapse, into the drawing. */
  place: (x: number, y: number) => Point;
  /** Size of drawn parts compared with the wide layout. */
  size: number;
  terminal: string[];
  receiver: string[];
  astrocyte: string[];
  astrocyteBody: Point;
  /** End of the arm that reaches into the synapse. */
  astrocyteTip: Point;
  impulse: string;
  /** Where Ca²⁺ waits in the cleft on the right side, before it is scaled; the left side mirrors it. */
  waiting: readonly [x: number, depth: number][];
  labels: Record<LabelId, LabelPlace>;
}

/** Builds the outlines for one screen shape. */
function createLayout(
  { centre, scaleX, scaleY, top }: { centre: number; scaleX: number; scaleY: number; top: number },
  astrocyte: { body: Point; radius: number; arms: [number, number][][] },
  waiting: Layout['waiting'],
  createLabels: (place: Layout['place']) => Record<LabelId, LabelPlace>,
): Layout {
  const place = (x: number, y: number): Point => ({ x: centre + x * scaleX, y: top + y * scaleY });
  /** Mirrors half an outline to the other side and closes it below or above the drawing. */
  const symmetric = (half: [number, number][]) => {
    const points = [...half, ...half.map(([x, y]): [number, number] => [-x, y]).reverse()];
    return smoothPath(curve(points.map(([x, y]) => place(x, y))), true);
  };
  const size = Math.sqrt(scaleX * scaleY);
  /** Returns a spot on the wall of a protein. */
  const onWall = (kind: keyof typeof proteinAt, position: number, side: -1 | 1, level: number) => {
    const { x, y, width, height } = proteinAt[kind](position);
    return channelWall(place(x, y), { width: width * size, height: height * size }, side, level);
  };
  const labels = createLabels(place);
  const { body, radius } = astrocyte;
  const arms = astrocyte.arms.map((points) => curve([body, ...points.map(([x, y]) => ({ x, y }))]));
  return {
    place,
    size,
    terminal: [
      symmetric([[-30, -60], [-31, 30], [-62, 74], [-150, 98], [-205, 150], [-206, 206], [-172, 240], [-100, SENDER_EDGE], [-30, SENDER_EDGE]]),
    ],
    receiver: [
      symmetric([[-760, 640], [-620, 452], [-330, 428], [-232, 392], [-196, 344], [-120, RECEIVER_EDGE], [-40, RECEIVER_EDGE]]),
    ],
    astrocyte: [disc(body, radius), ...arms.flatMap((arm) => [
      smoothPath(taper(arm, radius * 1.1, radius * 0.14), true),
      disc(arm.at(-1)!, radius * 0.07),
    ])],
    astrocyteBody: body,
    astrocyteTip: arms[0]!.at(-1)!,
    waiting,
    impulse: smoothPath(curve([place(0, -70), place(0, 40), place(0, 130), place(0, SENDER_EDGE - 30)])),
    labels: {
      ...labels,
      calciumChannel: { ...labels.calciumChannel, target: onWall('calciumChannel', CALCIUM_CHANNELS[0]!, -1, 0.6) },
      receptor: { ...labels.receptor, target: onWall('receptor', RECEPTORS[2]!, 1, 0.6) },
      reuptake: { ...labels.reuptake, target: onWall('reuptake', TRANSPORTERS[0]!, -1, 0.5) },
    },
  };
}

const WIDE = createLayout(
  { centre: 470, scaleX: 1.12, scaleY: 1, top: 0 },
  {
    body: { x: 884, y: 210 },
    radius: 42,
    arms: [
      [[838, 262], [790, 272], [742, 290]],
      [[820, 176], [782, 128], [742, 108]],
      [[872, 140], [894, 88], [878, 34]],
      [[928, 164], [950, 120], [990, 100]],
      [[916, 268], [912, 316], [940, 356]],
    ],
  },
  [[25, 44], [75, 40], [125, 44]],
  (place) => ({
    terminal: { at: { x: 180, y: 84 }, target: place(-150, 118) },
    nextNeuron: { at: { x: 470, y: 440 }, anchor: 'middle' },
    cleft: { at: { x: 212, y: 295 }, target: place(-160, 290), anchor: 'end' },
    calciumChannel: { at: { x: 212, y: 282 }, anchor: 'end' },
    vesicle: { at: { x: 596, y: 56 }, target: place(62, 116) },
    transmitter: { at: { x: 212, y: 295 }, anchor: 'end' },
    receptor: { at: { x: 660, y: 408 }, anchor: 'middle' },
    reuptake: { at: { x: 196, y: 254 }, anchor: 'end' },
    astrocyte: { at: { x: 776, y: 40 }, target: { x: 862, y: 180 }, anchor: 'middle' },
  }),
);

const COMPACT = createLayout(
  { centre: 172, scaleX: 0.78, scaleY: 0.7, top: -26 },
  {
    body: { x: 374, y: 142 },
    radius: 23,
    arms: [
      [[362, 168], [346, 180], [328, 184]],
      [[360, 116], [366, 88], [354, 66]],
      [[386, 180], [374, 206], [382, 230]],
    ],
  },
  [[25, 44], [120, 36], [168, 44]],
  (place) => ({
    terminal: { at: { x: 4, y: 18 }, target: place(-130, 116) },
    nextNeuron: { at: { x: 172, y: 296 }, anchor: 'middle' },
    cleft: { at: { x: 4, y: 279 }, target: place(-150, 290) },
    calciumChannel: { at: { x: 54, y: 279 }, anchor: 'middle' },
    vesicle: { at: { x: 376, y: 18 }, target: place(62, 116), anchor: 'end' },
    transmitter: { at: { x: 4, y: 279 } },
    receptor: { at: { x: 376, y: 279 }, anchor: 'end' },
    reuptake: { at: { x: 4, y: 279 } },
    astrocyte: { at: { x: 376, y: 279 }, target: { x: 344, y: 182 }, anchor: 'end' },
  }),
);

/**
 * When each label is visible. That of the calcium channel stays while ions pass, because the one it points at is drawn in
 * front of them. That of the receptor goes just before an ion passes the one it points at.
 */
const LABEL_TIMES: Record<LabelId, [start: number, end: number]> = {
  terminal: [0, calcium.start],
  nextNeuron: [0, cleanup.end + 1],
  cleft: [0, arrival.end - 2.6],
  calciumChannel: [arrival.end - 2.2, calcium.end - 0.2],
  vesicle: [release.start, binding.start],
  transmitter: [release.start + 3.5, response.start],
  receptor: [binding.start, SODIUM_DEPARTURES[4]! + 0.1],
  reuptake: [cleanup.start + 0.4, cleanup.end + 1],
  astrocyte: [cleanup.start + 0.4, cleanup.end + 1],
};

/** Vesicles waiting inside the terminal: they only drift. */
const RESERVE: [number, number][] = [[-128, 142], [-72, 116], [-66, 172], [-150, 192], [62, 116], [128, 146], [74, 170], [148, 196], [0, 146]];

/** Returns how far a docked vesicle has opened into the cleft (0–1). */
const opening = (site: number, time: number) => ramp(time, RELEASE_TIMES[site]!, RELEASE_TIMES[site]! + 1.5);

/** Position of a docked vesicle's centre. It comes closer to the membrane before it fuses. */
const vesicleHeight = (site: number, time: number) =>
  mix(204, 229, ramp(time, RELEASE_TIMES[site]! - 1.2, RELEASE_TIMES[site]!));

/** A closed vesicle with its load; `molecules` is false once they are drawn on their own. */
function Vesicle({ at, size, molecules = true }: { at: Point; size: number; molecules?: boolean }) {
  return (
    <g data-part="vesicle" transform={`translate(${at.x} ${at.y}) scale(${size})`}>
      <circle className={styles.vesicle} r={20} />
      {molecules && Array.from({ length: LOAD }, (_, index) => {
        const { x, y } = insideVesicle(index);
        return <circle key={index} className={styles.transmitter} cx={x} cy={y} r={3.8} />;
      })}
    </g>
  );
}

/** Place of a molecule inside a vesicle, from its centre: one in the middle, the others around it. */
function insideVesicle(index: number): Point {
  if (index === 0) return { x: 0, y: 0 };
  const angle = (index / (LOAD - 1)) * Math.PI * 2;
  return { x: Math.cos(angle) * 11, y: Math.sin(angle) * 11 };
}

/** A vesicle that has merged with the membrane: a pocket that opens towards the cleft and flattens out. */
function fusedPocket(x: number, y: number, open: number, size: number): string {
  const depth = mix(40, 0, open) * size;
  const mouth = mix(5, 30, open) * size;
  const belly = mix(20, 30, open) * size;
  return `M${x - mouth} ${y + 3}V${y}C${x - belly - 6 * size * (1 - open)} ${y - depth * 0.25} ${x - belly} ${y - depth} ${x} ${y - depth}C${x + belly} ${y - depth} ${x + belly + 6 * size * (1 - open)} ${y - depth * 0.25} ${x + mouth} ${y}V${y + 3}`;
}

/** The molecule that the label follows: it leaves the first vesicle and stays in the cleft until the end. */
const LABELLED = { site: 0, index: 4 };

/** Returns the position and visibility of one released molecule. */
function molecule(layout: Layout, site: number, index: number, time: number): { at: Point; opacity: number } {
  const { place, size } = layout;
  const seed = site * LOAD + index;
  const releaseTime = RELEASE_TIMES[site]! + 0.25 + index * 0.12;
  const offset = insideVesicle(index);
  const centre = place(RELEASE_SITES[site]!, vesicleHeight(site, time));
  const start = { x: centre.x + offset.x * size, y: centre.y + offset.y * size };

  // Into the cleft, spreading out.
  const cloud = place(
    RELEASE_SITES[site]! + (scatter(seed + 7) - 0.5) * 118,
    mix(SENDER_EDGE + 14, RECEIVER_EDGE - 26, scatter(seed + 31)),
  );
  const spill = ramp(time, releaseTime, releaseTime + 1.6);
  const wander = drift(seed, time, 5);
  let at = {
    x: mix(start.x, cloud.x + wander.x, spill),
    // Leaves through the mouth first, then sideways.
    y: mix(start.y, cloud.y + wander.y, ease(spill)),
  };

  // Two of each vesicle's molecules find a receptor.
  if (index < 2) {
    const dock = place(RECEPTORS[site]! + (index === 0 ? -20 : 20), RECEIVER_EDGE - 15);
    const bound =
      ramp(time, DOCKING[site]![index]!, DOCKING[site]![index]! + DOCKING_SECONDS) * (1 - ramp(time, LETTING_GO, LETTING_GO + 0.9));
    at = { x: mix(at.x, dock.x, bound), y: mix(at.y, dock.y, bound) };
  }

  // Finally back into the terminal, or into the astrocyte on the right.
  const leaving = mix(CLEARING.start, CLEARING.end, scatter(seed + 90));
  const gone = ramp(time, leaving, leaving + CLEARING_SECONDS);
  if (gone > 0) {
    const toAstrocyte = site === 2 && index % 2 === 0;
    const door = place(TRANSPORTERS[site === 2 ? 1 : site === 0 ? 0 : index % 2]!, SENDER_EDGE - 4);
    const route = toAstrocyte
      ? [at, { x: mix(at.x, layout.astrocyteTip.x, 0.6), y: at.y }, layout.astrocyteTip]
      : // Two points below the door make the way through it straight, so that nothing passes over its walls.
        [at, ...[32, 16, -42].map((below) => ({ x: door.x, y: door.y + below * size }))];
    at = pointAt(curve(route, 8), gone);
  }
  return { at, opacity: 1 - ramp(time, leaving + CLEARING_SECONDS - 0.5, leaving + CLEARING_SECONDS) };
}

/** Calcium ions: from the cleft, through a channel, to the docked vesicles. */
function CalciumIons({ layout, time }: { layout: Layout; time: number }) {
  return Array.from({ length: 6 }, (_, index) => {
    const channel = CALCIUM_CHANNELS[index % 2]!;
    const row = Math.floor(index / 2);
    const share = ease(clamp01((time - CALCIUM_DEPARTURES[index]!) / CALCIUM_SECONDS));
    const side = index % 2 === 0 ? -1 : 1;
    const route = curve([
      layout.place(side * layout.waiting[row]![0], SENDER_EDGE + layout.waiting[row]![1]),
      layout.place(channel, SENDER_EDGE + 22),
      layout.place(channel, SENDER_EDGE - 26),
      layout.place(channel + [-26, 26, 0][row]! , SENDER_EDGE - [54, 54, 100][row]!),
    ], 8);
    const wander = drift(index + 60, time, 3 * (1 - pulse(share, 0, 1, 0.2)));
    const at = pointAt(route, share);
    return (
      <Ion
        key={index}
        kind="calcium"
        at={{ x: at.x + wander.x, y: at.y + wander.y }}
        opacity={ramp(time, calcium.start + 0.6, calcium.start + 1.2) * (1 - ramp(time, release.end - 1.2, release.end))}
      />
    );
  });
}

/** Sodium ions that enter the next neuron while the receptors are open. */
function SodiumIons({ layout, time }: { layout: Layout; time: number }) {
  return Array.from({ length: 6 }, (_, index) => {
    const receptor = RECEPTORS[SODIUM_ROUTES[index]!]!;
    const second = SODIUM_ROUTES.indexOf(SODIUM_ROUTES[index]!) < index;
    const route = curve([
      layout.place(receptor + (second ? 36 : -36), RECEIVER_EDGE - 42),
      layout.place(receptor, RECEIVER_EDGE - 24),
      layout.place(receptor, RECEIVER_EDGE + 26),
      layout.place(receptor + (second ? 26 : -26), RECEIVER_EDGE + (second ? 58 : 66)),
    ], 8);
    const at = pointAt(route, ease(clamp01((time - SODIUM_DEPARTURES[index]!) / SODIUM_SECONDS)));
    const wander = drift(index + 80, time, 2);
    return (
      <Ion
        key={index}
        kind="sodium"
        at={{ x: at.x + wander.x, y: at.y + wander.y }}
        opacity={ramp(time, response.start, response.start + 0.6) * (1 - ramp(time, cleanup.start + 0.6, cleanup.start + 1.8))}
      />
    );
  });
}

/** Draws the scene at one moment. */
function Scene({ time, compact }: SceneProps) {
  const { pick } = useI18n();
  const layout = compact ? COMPACT : WIDE;
  const { place, size, labels } = layout;
  const calciumOpen = ramp(time, CALCIUM_OPENS, CALCIUM_OPENS + 0.6) * (1 - ramp(time, release.start, release.start + 0.8));
  /** Returns place and size of a protein in this layout. */
  const protein = (kind: keyof typeof proteinAt, position: number) => {
    const { x, y, width, height } = proteinAt[kind](position);
    return { ...place(x, y), width: width * size, height: height * size };
  };
  /** Draws one of the two calcium channels. The label points at the first one. */
  const calciumChannel = (x: number) => (
    <Channel {...protein('calciumChannel', x)} open={calciumOpen} tone="calcium" part="calciumChannel" />
  );
  /** Draws a label with the visibility it has now. */
  const label = (id: LabelId) => {
    const [start, end] = LABEL_TIMES[id];
    const appear = start === 0 ? 1 : ramp(time, start + 0.2, start + 0.7);
    return (
      <Label
        key={id}
        part={id}
        {...labels[id]}
        {...(id === 'transmitter' && { target: molecule(layout, LABELLED.site, LABELLED.index, time).at })}
        text={pick(synapse.labels[id])}
        strength={appear * (1 - ramp(time, end - 0.2, end + 0.2))}
      />
    );
  };
  const reuptake = ramp(time, LETTING_GO + 0.4, LETTING_GO + 1) * (1 - ramp(time, cleanup.end - 0.7, cleanup.end));

  return (
    <>
      <rect
        className={styles.region}
        data-part="cleft"
        {...place(-200, SENDER_EDGE)}
        width={place(200, 0).x - place(-200, 0).x}
        height={place(0, RECEIVER_EDGE).y - place(0, SENDER_EDGE).y}
      />
      <Cell outlines={layout.astrocyte} light={layout.astrocyteBody} lightRadius={160} tone="glia" part="astrocyte" />
      <circle className={styles.gliaNucleus} cx={layout.astrocyteBody.x} cy={layout.astrocyteBody.y} r={15 * size} />
      <Cell outlines={layout.receiver} light={place(0, RECEIVER_EDGE + 10)} lightRadius={260 * size} tone="target" part="nextNeuron" />
      <Glow
        at={place(0, RECEIVER_EDGE + 40)}
        radius={210 * size}
        within={layout.receiver}
        strength={0.75 * pulse(time, SODIUM_DEPARTURES[0]! + 0.8, cleanup.start + 2.4, 1.2)}
      />
      <Cell outlines={layout.terminal} light={place(0, 170)} lightRadius={220 * size} part="terminal" />
      <Glow within={layout.terminal} at={place(0, 180)} radius={230 * size} strength={0.8 * pulse(time, IMPULSE.end - 1, CALCIUM_OPENS + 1.2, 1)} />
      <Signal path={layout.impulse} progress={clamp01((time - IMPULSE.start) / (IMPULSE.end - IMPULSE.start))} width={6 * size} length={0.35} />

      {RESERVE.map(([x, y], index) => {
        const home = place(x, y);
        const wander = drift(index + 20, time, 2.5);
        return <Vesicle key={index} at={{ x: home.x + wander.x, y: home.y + wander.y }} size={size} />;
      })}
      {RELEASE_SITES.map((x, site) => {
        const open = opening(site, time);
        const edge = place(x, SENDER_EDGE);
        return open > 0 ? (
          <g key={x} className={styles.cell}>
            {open < 1 && <path className={styles.vesicleMouth} d={fusedPocket(edge.x, edge.y, open, size)} />}
          </g>
        ) : (
          <Vesicle key={x} at={place(x, vesicleHeight(site, time))} size={size} molecules={false} />
        );
      })}

      {calciumChannel(CALCIUM_CHANNELS[1]!)}
      {TRANSPORTERS.map((x) => (
        <Channel key={x} {...protein('reuptake', x)} open={reuptake * 0.5} tone="transporter" part="reuptake" />
      ))}
      {RECEPTORS.map((x, index) => (
        <Channel
          key={x}
          {...protein('receptor', x)}
          open={
            ramp(time, RECEPTORS_OPEN + index * 0.15, RECEPTORS_OPEN + 0.7 + index * 0.15) * (1 - ramp(time, LETTING_GO, LETTING_GO + 0.8))
          }
          tone="receptor"
          part="receptor"
        />
      ))}

      {/* Behind the molecules, so that the end of the line does not hide the small one it follows. */}
      {label('transmitter')}
      {RELEASE_SITES.flatMap((_, site) =>
        Array.from({ length: LOAD }, (__, index) => {
          const { at, opacity } = molecule(layout, site, index, time);
          if (opacity <= 0) return null;
          return <circle key={`${site}-${index}`} data-part="transmitter" className={styles.transmitter} cx={at.x} cy={at.y} r={4.6 * Math.sqrt(size)} opacity={opacity} />;
        }),
      )}

      <SodiumIons layout={layout} time={time} />

      {(Object.keys(labels) as LabelId[]).filter((id) => id !== 'transmitter' && id !== 'calciumChannel').map(label)}
      {/* In front of the leader lines, so that none of them runs through a symbol. */}
      <CalciumIons layout={layout} time={time} />
      {/* In front of the ions: they are wider than a channel and would hide what the label points at on their way through. */}
      {calciumChannel(CALCIUM_CHANNELS[0]!)}
      {label('calciumChannel')}
    </>
  );
}

export const synapseDrawing: SceneDrawing = {
  Scene,
  wideSize: { width: 960, height: 480 },
  compactSize: { width: 380, height: 304 },
  Stage3D: lazy(() => import('./SynapseStage.tsx')),
};
