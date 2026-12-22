/**
 * Drawing of scene 6: a synapse on a dendritic spine whose AMPA receptors come and go, beside its responses.
 */
import { ltpLtd, phaseRange } from '../../../data/neuron/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { Cell } from '../drawing/Cell.tsx';
import { Channel } from '../drawing/Channel.tsx';
import styles from '../drawing/drawing.module.css';
import { curve, pointAt, smoothPath, type Point } from '../drawing/geometry.ts';
import { Ion, ION_RADIUS } from '../drawing/Ion.tsx';
import { Label } from '../drawing/Label.tsx';
import { clamp01, drift, ease, mix, pulse, ramp, scatter } from '../drawing/motion.ts';
import { ResponseChart } from '../drawing/ResponseChart.tsx';
import { Glow } from '../drawing/Signal.tsx';
import {
  AMPA_ROLES,
  CALCIUM_ENTRIES,
  CROSSING,
  drive,
  effect,
  inMembrane,
  receptorOpening,
  responseSize,
  SIGNALS,
  synapseVisibility,
  TESTS,
  unplugged,
  type Test,
} from './plasticityModel.ts';
import type { SceneDrawing, SceneProps } from './types.ts';

type LabelId = 'sender' | 'spine' | 'ampa' | 'nmda' | 'glutamate';

/** Heights of the two membranes that face each other, before scaling. */
const SENDER_EDGE = 190;
const SPINE_EDGE = 268;

/** Horizontal places along the membranes, measured from the middle. The order matches `AMPA_ROLES`. */
const AMPA_PLACES = [-26, 26, -116, 116, -160, 160];
const NMDA_PLACES = [-70, 70];
const RELEASE_SITES = [-92, 0, 92];
/** Glutamate molecules drawn for one signal. */
const MOLECULES = 15;

interface Layout {
  place: (x: number, y: number) => Point;
  size: number;
  terminal: string[];
  spine: string[];
  chart: { x: number; y: number; width: number; height: number };
  /** Where Ca²⁺ gathers in the right half of the spine, below its membrane. The left half mirrors it. */
  calcium: readonly [x: number, depth: number][];
  labels: Record<LabelId, { at: Point; target?: Point; anchor?: 'start' | 'middle' | 'end' }>;
}

/** Builds the outlines for one screen shape. `floor` is the lower edge of the dendrite that carries the spine. */
function createLayout(
  { centre, scaleX, scaleY, top, floor }: { centre: number; scaleX: number; scaleY: number; top: number; floor: number },
  chart: Layout['chart'],
  calcium: Layout['calcium'],
  createLabels: (place: Layout['place']) => Layout['labels'],
): Layout {
  const place = (x: number, y: number): Point => ({ x: centre + x * scaleX, y: top + y * scaleY });
  /** Mirrors half an outline to the other side and closes it. */
  const symmetric = (half: [number, number][]) => {
    const points = [...half, ...half.map(([x, y]): [number, number] => [-x, y]).reverse()];
    return smoothPath(curve(points.map(([x, y]) => place(x, y))), true);
  };
  return {
    place,
    size: Math.sqrt(scaleX * scaleY),
    terminal: [symmetric([[-28, -60], [-30, -10], [-72, 26], [-160, 48], [-206, 96], [-196, 158], [-140, SENDER_EDGE - 2], [-40, SENDER_EDGE]])],
    // A mushroom-shaped head on a thin neck that grows out of the dendrite below.
    spine: [
      symmetric([[-760, floor], [-600, 470], [-190, 462], [-66, 446], [-46, 414], [-84, 384], [-176, 366], [-222, 318], [-196, 276], [-120, SPINE_EDGE], [-40, SPINE_EDGE]]),
    ],
    chart,
    calcium,
    labels: createLabels(place),
  };
}

const WIDE = createLayout({ centre: 306, scaleX: 1.06, scaleY: 1, top: 0, floor: 620 }, { x: 640, y: 92, width: 300, height: 290 }, [[142, 66], [92, 92], [46, 62], [98, 42], [4, 88]], (place) => ({
  sender: { at: { x: 20, y: 40 }, target: place(-130, 52) },
  spine: { at: { x: 20, y: 432 }, target: place(-172, 356) },
  ampa: { at: { x: 604, y: 236 }, target: place(134, 256), anchor: 'end' },
  nmda: { at: { x: 604, y: 236 }, target: place(84, 254), anchor: 'end' },
  glutamate: { at: { x: 146, y: 230 }, target: place(-118, 225), anchor: 'end' },
}));

const COMPACT = createLayout({ centre: 120, scaleX: 0.52, scaleY: 0.72, top: -12, floor: 620 }, { x: 246, y: 66, width: 130, height: 166 }, [[163, 52], [98, 52], [33, 52], [98, 99], [33, 99]], (place) => ({
  sender: { at: { x: 192, y: 16 }, target: place(66, 40) },
  spine: { at: { x: 120, y: 234 }, anchor: 'middle' },
  ampa: { at: { x: 376, y: 296 }, target: place(66, 292), anchor: 'end' },
  nmda: { at: { x: 376, y: 296 }, target: place(74, 294), anchor: 'end' },
  glutamate: { at: { x: 234, y: 44 }, target: place(202, 226) },
}));

const before = phaseRange(ltpLtd, 'before');
const strong = phaseRange(ltpLtd, 'strong');
const insertion = phaseRange(ltpLtd, 'insertion');
const stronger = phaseRange(ltpLtd, 'stronger');
const weak = phaseRange(ltpLtd, 'weak');

/** Vesicles waiting inside the sending neuron: for looks only. */
const VESICLES: [number, number][] = [[-140, 98], [-92, 132], [-50, 78], [0, 124], [50, 80], [96, 134], [142, 100], [-150, 146], [150, 148]];

/** Glutamate on its way across the gap, for every signal that is in progress. */
function Glutamate({ layout, time }: { layout: Layout; time: number }) {
  const { place, size } = layout;
  const targets = [...AMPA_PLACES.slice(0, 4), ...NMDA_PLACES];
  return SIGNALS.flatMap((signal, number) => {
    const age = time - signal;
    if (age <= 0 || age >= 1.4) return [];
    return Array.from({ length: MOLECULES }, (_, index) => {
      const seed = number * MOLECULES + index;
      const site = RELEASE_SITES[index % RELEASE_SITES.length]!;
      const target = targets[index % targets.length]!;
      const spread = (scatter(seed) - 0.5) * 40;
      const way = ease(clamp01(age / (CROSSING * mix(0.8, 1.2, scatter(seed + 5)))));
      const at = place(mix(site + spread * 0.3, target + spread * 0.7, way), mix(SENDER_EDGE, SPINE_EDGE - 14 - scatter(seed + 9) * 14, way));
      return (
        <circle
          key={seed}
          className={styles.transmitter}
          cx={at.x}
          cy={at.y}
          r={4.4 * Math.sqrt(size)}
          opacity={ramp(age, 0, 0.12) * (1 - ramp(age, 0.9, 1.4))}
        />
      );
    });
  });
}

/** Na⁺ that passes the AMPA receptors with every signal, drawn as small dots because there are many. */
function Sodium({ layout, time }: { layout: Layout; time: number }) {
  const { place, size } = layout;
  return SIGNALS.flatMap((signal, number) =>
    AMPA_ROLES.map((role, index) => {
      const share = clamp01((time - signal - CROSSING) / 0.9);
      const present = inMembrane(role, index % 2, signal);
      if (share <= 0 || share >= 1 || present < 0.95) return null;
      const at = place(AMPA_PLACES[index]!, mix(SPINE_EDGE - 30, SPINE_EDGE + 62, ease(share)));
      return (
        <circle key={`${number}-${index}`} className={styles.sodiumDot} cx={at.x} cy={at.y} r={5 * Math.sqrt(size)} opacity={pulse(share, 0, 1, 0.25)} />
      );
    }),
  );
}

/** Ca²⁺ that enters through the NMDA receptors and spreads inside the spine. */
function Calcium({ layout, time }: { layout: Layout; time: number }) {
  const { place, calcium } = layout;
  return CALCIUM_ENTRIES.map((entry, index) => {
    const door = NMDA_PLACES[index % 2]!;
    const side = index % 2 === 0 ? -1 : 1;
    const [x, depth] = calcium[Math.floor(index / 2) % calcium.length]!;
    const share = ease(clamp01((time - entry) / 1.3));
    const route = curve([
      place(door + side * 44, SPINE_EDGE - 50),
      place(door, SPINE_EDGE - 22),
      place(door, SPINE_EDGE + 26),
      place(x * side, SPINE_EDGE + depth),
    ], 8);
    const wander = drift(index + 40, time, 3 * (1 - pulse(share, 0, 1, 0.2)));
    const at = pointAt(route, share);
    // During strong activity the ions stay until the new receptors are in place.
    const leaves = entry < strong.end ? insertion.start + 2.6 : entry + 2.4;
    return (
      <Ion
        key={entry}
        kind="calcium"
        at={{ x: at.x + wander.x, y: at.y + wander.y }}
        opacity={ramp(time, entry - 0.35, entry) * (1 - ramp(time, leaves, leaves + 1.2))}
      />
    );
  });
}

/** Draws the scene at one moment. */
function Scene({ time, compact }: SceneProps) {
  const { pick } = useI18n();
  const layout = compact ? COMPACT : WIDE;
  const { place, size, labels } = layout;
  const { labels: texts } = ltpLtd;
  const open = receptorOpening(time);
  const free = unplugged(time);
  const level = Math.min(1, drive(time) / 2.2);
  // On the compact drawing the spine's name stands where Ca²⁺ gathers later, so it goes away completely.
  const basics = 1 - (compact ? 1 : 0.55) * ramp(time, before.end, before.end + 0.5);
  const strengths: Record<LabelId, number> = {
    sender: basics,
    spine: basics,
    glutamate: pulse(time, TESTS.before + 0.1, before.end, 0.3),
    ampa: pulse(time, 0.3, 4, 0.4) + pulse(time, insertion.start + 0.3, stronger.start + 0.6, 0.4),
    nmda: pulse(time, 4.1, strong.end, 0.3) + pulse(time, weak.start + 1, weak.end - 2, 0.4),
  };
  const height = 46 * size;

  return (
    <>
      <g opacity={synapseVisibility(time)}>
        <Cell outlines={layout.spine} light={place(0, SPINE_EDGE + 40)} lightRadius={230 * size} tone="target" />
        <Glow at={place(0, SPINE_EDGE + 44)} radius={225 * size} within={layout.spine} strength={level} />
        <Cell outlines={layout.terminal} light={place(0, 110)} lightRadius={220 * size} />
        <Glow
          at={place(0, 110)}
          radius={220 * size}
          within={layout.terminal}
          strength={0.8 * Math.min(1, SIGNALS.reduce((sum, signal) => sum + pulse(time, signal - 0.35, signal + 0.4, 0.3), 0))}
        />
        {VESICLES.map(([x, y], index) => {
          const home = place(x, y);
          const wander = drift(index + 20, time, 2.5);
          return (
            <g key={index} transform={`translate(${home.x + wander.x} ${home.y + wander.y}) scale(${size * 0.82})`}>
              <circle className={styles.vesicle} r={20} />
              {[0, 1, 2, 3, 4].map((dot) => (
                <circle
                  key={dot}
                  className={styles.transmitter}
                  cx={dot === 0 ? 0 : Math.cos(dot * 1.57) * 10}
                  cy={dot === 0 ? 0 : Math.sin(dot * 1.57) * 10}
                  r={4}
                />
              ))}
            </g>
          );
        })}

        {AMPA_ROLES.map((role, index) => {
          const present = inMembrane(role, index % 2, time);
          if (present <= 0) return null;
          const x = AMPA_PLACES[index]!;
          // Receptors come from, and return to, the inside of the spine.
          const spot = place(mix(x * 0.62, x, present), mix(SPINE_EDGE + 78, SPINE_EDGE + 4 + Math.max(0, Math.abs(x) - 120) * 0.12, present));
          return (
            <g key={index} opacity={ramp(present, 0, 0.25)}>
              <Channel {...spot} height={height} width={17 * size} open={open * ramp(present, 0.95, 1)} tone="sodium" />
            </g>
          );
        })}
        {NMDA_PLACES.map((x, index) => {
          const spot = place(x, SPINE_EDGE + 4);
          const away = drift(index + 70, time, 3 * free);
          return (
            <g key={x}>
              <Channel {...spot} height={height * 1.12} width={21 * size} open={0.35 + 0.65 * Math.max(open, free)} tone="calcium" />
              <Ion
                kind="magnesium"
                at={{
                  x: spot.x + away.x + free * 24 * size * (index === 0 ? 1 : -1),
                  y: spot.y - height * 0.56 - ION_RADIUS.magnesium * 0.35 - free * 26 * size + away.y,
                }}
              />
            </g>
          );
        })}
        <Glutamate layout={layout} time={time} />
        <Sodium layout={layout} time={time} />
      </g>

      {(Object.keys(labels) as LabelId[]).map((id) => (
        <Label key={id} {...labels[id]} text={pick(texts[id])} strength={strengths[id]} />
      ))}
      {/* In front of the leader lines, so that none of them runs through a symbol. */}
      <g opacity={synapseVisibility(time)}>
        <Calcium layout={layout} time={time} />
      </g>
      <ResponseChart
        {...layout.chart}
        title={pick(texts.response)}
        shape={effect}
        seconds={2.4}
        responses={(Object.keys(TESTS) as Test[]).map((test) => ({
          name: pick(texts[test]),
          size: responseSize(test),
          age: time - TESTS[test] - CROSSING,
        }))}
      />
    </>
  );
}

export const ltpLtdDrawing: SceneDrawing = {
  Scene,
  wideSize: { width: 960, height: 480 },
  compactSize: { width: 380, height: 304 },
};
