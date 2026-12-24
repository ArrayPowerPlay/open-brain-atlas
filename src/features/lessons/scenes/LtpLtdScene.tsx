/**
 * Drawing of scene 6: a synapse on a dendritic spine whose AMPA receptors come and go, beside its responses. Browsers
 * with 3D graphics show LtpLtdStage.tsx instead; this flat drawing stands in for it elsewhere.
 */
import { lazy } from 'react';
import { ltpLtd, phaseRange } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { Cell } from '../drawing/Cell.tsx';
import { Channel } from '../drawing/Channel.tsx';
import styles from '../drawing/drawing.module.css';
import { channelWall, curve, pointAt, smoothPath, type Point } from '../drawing/geometry.ts';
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
  inMembrane,
  isSingle,
  openSeconds,
  receptorOpening,
  RESPONSE_SECONDS,
  responseSize,
  SIGNALS,
  singleEffect,
  SODIUM_SECONDS,
  sodiumDepartures,
  synapseVisibility,
  TESTS,
  unplugged,
  type AmpaRole,
  type Test,
} from './plasticityModel.ts';
import type { SceneDrawing, SceneProps } from './types.ts';

type LabelId = 'sender' | 'spine' | 'ampa' | 'nmda' | 'glutamate';

/** Heights of the two membranes that face each other, before scaling. */
const SENDER_EDGE = 190;
const SPINE_EDGE = 268;

/** Horizontal places of the receptors along the spine, measured from the middle. */
interface ReceptorPlaces {
  /** In the order of `AMPA_ROLES`. */
  ampa: readonly number[];
  nmda: readonly number[];
}
const RELEASE_SITES = [-92, 0, 92];
/** Size of the receptors, before scaling. */
const AMPA_SIZE = { width: 17, height: 46 };
const NMDA_SIZE = { width: 21, height: 51.5 };
/** Height of the middle of the receptors: slightly below the membrane's edge, and lower towards its bent sides. */
const receptorY = (x: number) => SPINE_EDGE + 4 + Math.max(0, Math.abs(x) - 120) * 0.12;

/** Glutamate molecules drawn for one signal. */
const MOLECULES = 15;

interface Layout {
  place: (x: number, y: number) => Point;
  size: number;
  receptors: ReceptorPlaces;
  terminal: string[];
  spine: string[];
  chart: { x: number; y: number; width: number; height: number };
  /** Where Ca²⁺ gathers in the right half of the spine, below its membrane. The left half mirrors it. */
  calcium: readonly [x: number, depth: number][];
  labels: Record<LabelId, LabelPlace>;
  /** Place of the AMPA label once LTP has added receptors: it then points at a new one. */
  newAmpa: LabelPlace;
}

/** Place of a label. */
interface LabelPlace {
  at: Point;
  target?: Point;
  anchor?: 'start' | 'middle' | 'end';
}

/** How a layout places its labels. The two receptors are met at a height from -1 (upper end) to 1 (lower end). */
interface LabelOptions {
  sender: LabelPlace;
  spine: LabelPlace;
  glutamate: LabelPlace;
  ampa: { at: Point; level: number };
  newAmpa: { at: Point; level: number };
  nmda: { at: Point; level: number };
}

/** Builds the outlines for one screen shape. `floor` is the lower edge of the dendrite that carries the spine. */
function createLayout(
  { centre, scaleX, scaleY, top, floor }: { centre: number; scaleX: number; scaleY: number; top: number; floor: number },
  receptors: ReceptorPlaces,
  chart: Layout['chart'],
  calcium: Layout['calcium'],
  createLabels: (place: Layout['place']) => LabelOptions,
): Layout {
  const place = (x: number, y: number): Point => ({ x: centre + x * scaleX, y: top + y * scaleY });
  /** Mirrors half an outline to the other side and closes it. */
  const symmetric = (half: [number, number][]) => {
    const points = [...half, ...half.map(([x, y]): [number, number] => [-x, y]).reverse()];
    return smoothPath(curve(points.map(([x, y]) => place(x, y))), true);
  };
  const size = Math.sqrt(scaleX * scaleY);
  const { ampa, newAmpa, nmda, ...others } = createLabels(place);
  /** Lets a label point at the right wall of a receptor. */
  const aim = ({ at, level }: LabelOptions['ampa'], x: number, { width, height }: typeof AMPA_SIZE): LabelPlace => ({
    at,
    target: channelWall(place(x, receptorY(x)), { width: width * size, height: height * size }, 1, level),
  });
  return {
    place,
    size,
    receptors,
    terminal: [symmetric([[-28, -60], [-30, -10], [-72, 26], [-160, 48], [-206, 96], [-196, 158], [-140, SENDER_EDGE - 2], [-40, SENDER_EDGE]])],
    // A mushroom-shaped head on a thin neck that grows out of the dendrite below.
    spine: [
      symmetric([[-760, floor], [-600, 470], [-190, 462], [-66, 446], [-46, 414], [-84, 384], [-176, 366], [-222, 318], [-196, 276], [-120, SPINE_EDGE], [-40, SPINE_EDGE]]),
    ],
    chart,
    calcium,
    labels: { ...others, ampa: aim(ampa, receptors.ampa[3]!, AMPA_SIZE), nmda: aim(nmda, receptors.nmda[1]!, NMDA_SIZE) },
    newAmpa: aim(newAmpa, receptors.ampa[5]!, AMPA_SIZE),
  };
}

const WIDE = createLayout({ centre: 306, scaleX: 1.06, scaleY: 1, top: 0, floor: 620 }, { ampa: [-26, 26, -116, 116, -160, 160], nmda: [-70, 70] }, { x: 640, y: 92, width: 300, height: 290 }, [[142, 66], [92, 92], [46, 62], [98, 42], [4, 88]], (place) => ({
  sender: { at: { x: 20, y: 40 }, target: place(-130, 52) },
  spine: { at: { x: 20, y: 432 }, target: place(-172, 356) },
  ampa: { at: { x: 440, y: 340 }, level: 0.7 },
  newAmpa: { at: { x: 498, y: 352 }, level: 0.7 },
  nmda: { at: { x: 412, y: 336 }, level: 0.75 },
  glutamate: { at: { x: 540, y: 60 } },
}));

// The places are further apart than on the wide drawing, because Na⁺ and Mg²⁺ are as large as there.
const COMPACT = createLayout({ centre: 120, scaleX: 0.52, scaleY: 0.72, top: -12, floor: 620 }, { ampa: [-34, 34, -140, 140, -178, 178], nmda: [-92, 92] }, { x: 240, y: 66, width: 136, height: 166 }, [[110, 50], [182, 50], [36.5, 50], [36.5, 103]], (place) => ({
  sender: { at: { x: 192, y: 16 }, target: place(66, 40) },
  spine: { at: { x: 120, y: 234 }, anchor: 'middle' },
  ampa: { at: { x: 268, y: 296 }, level: 0.7 },
  newAmpa: { at: { x: 268, y: 296 }, level: 0.7 },
  nmda: { at: { x: 268, y: 296 }, level: 0.8 },
  glutamate: { at: { x: 234, y: 42 } },
}));

const receptors = phaseRange(ltpLtd, 'receptors');
const before = phaseRange(ltpLtd, 'before');
const strong = phaseRange(ltpLtd, 'strong');
const insertion = phaseRange(ltpLtd, 'insertion');
const stronger = phaseRange(ltpLtd, 'stronger');

/** Vesicles waiting inside the sending neuron: for looks only. */
const VESICLES: [number, number][] = [[-140, 98], [-92, 132], [-50, 78], [0, 124], [50, 80], [96, 134], [142, 100], [-150, 146], [150, 148]];
/** The vesicle whose glutamate is labelled. */
const LABELLED_VESICLE = 6;

/** Returns where a vesicle floats at a moment. */
function vesicleAt({ place }: Layout, index: number, time: number): Point {
  const home = place(...VESICLES[index]!);
  const wander = drift(index + 20, time, 2.5);
  return { x: home.x + wander.x, y: home.y + wander.y };
}

/** Glutamate on its way across the gap, for every signal that is in progress. */
function Glutamate({ layout, time }: { layout: Layout; time: number }) {
  const { place, size, receptors: places } = layout;
  const targets = [...places.ampa.slice(0, 4), ...places.nmda];
  return SIGNALS.flatMap((signal, number) => {
    const age = time - signal;
    // It stays at the receptors as long as they are open.
    const gone = CROSSING + openSeconds(signal) + 0.2;
    if (age <= 0 || age >= gone) return [];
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
          data-part="glutamate"
          className={styles.transmitter}
          cx={at.x}
          cy={at.y}
          r={4.4 * Math.sqrt(size)}
          opacity={ramp(age, 0, 0.12) * (1 - ramp(age, gone - 0.5, gone))}
        />
      );
    });
  });
}

/**
 * Na⁺ that passes the AMPA receptors. After a single signal the ions carry their symbol; during a series of signals,
 * where Ca²⁺ is what matters, they are small dots.
 */
function Sodium({ layout, time }: { layout: Layout; time: number }) {
  const { place, size, receptors: places } = layout;
  return SIGNALS.flatMap((signal, number) =>
    AMPA_ROLES.flatMap((role, index) => {
      if (inMembrane(role, index % 2, signal) < 0.95) return [];
      const x = places.ampa[index]!;
      if (isSingle(signal)) {
        const side = x < 0 ? -1 : 1;
        // The two in the middle come from between the Mg²⁺ of the NMDA receptors, the others from outside of them.
        const from = index < 2 ? 0 : side * 22;
        const route = curve([[x + from, SPINE_EDGE - 36], [x + from * 0.6, SPINE_EDGE - 20], [x, SPINE_EDGE + 6], [x, SPINE_EDGE + 40]].map(([at, y]) => place(at!, y!)), 8);
        return sodiumDepartures(signal, index).map((departure) => {
          const share = clamp01((time - departure) / SODIUM_SECONDS);
          return share > 0 && share < 1 ? (
            <Ion key={departure + index} kind="sodium" at={pointAt(route, ease(share))} opacity={pulse(share, 0, 1, 0.2)} />
          ) : null;
        });
      }
      const share = clamp01((time - signal - CROSSING) / 0.9);
      if (share <= 0 || share >= 1) return [];
      const at = place(x, mix(SPINE_EDGE - 30, SPINE_EDGE + 62, ease(share)));
      return [
        <circle key={`${number}-${index}`} className={styles.sodiumDot} cx={at.x} cy={at.y} r={5 * Math.sqrt(size)} opacity={pulse(share, 0, 1, 0.25)} />,
      ];
    }),
  );
}

/** Ca²⁺ that enters through the NMDA receptors and spreads inside the spine. */
function Calcium({ layout, time }: { layout: Layout; time: number }) {
  const { place, calcium, receptors: places } = layout;
  return CALCIUM_ENTRIES.map((entry, index) => {
    const door = places.nmda[index % 2]!;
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
  const { place, size, labels, receptors: places } = layout;
  const { labels: texts } = ltpLtd;
  const open = receptorOpening(time);
  const free = unplugged(time);
  const level = Math.min(1, drive(time) / 2.2);
  // On the compact drawing the spine's name stands where Ca²⁺ gathers later, so it goes away completely.
  const basics = (1 - (compact ? 1 : 0.55) * ramp(time, before.end, before.end + 0.5)) * synapseVisibility(time);
  /** When the receptors have closed after the first single signal. */
  const sodiumStops = TESTS.before + CROSSING + openSeconds(TESTS.before) + 0.2;
  const strengths: Record<LabelId, number> = {
    sender: basics,
    spine: basics,
    glutamate: pulse(time, before.start + 0.3, before.end, 0.3),
    // Again while Na⁺ flows in, and when the new receptors are in place and Ca²⁺, which would hide the line, has gone.
    ampa:
      pulse(time, receptors.start + 0.4, receptors.start + 3.4, 0.4) +
      pulse(time, before.start + 0.1, sodiumStops, 0.4) +
      pulse(time, insertion.end - 1.1, stronger.end, 0.4),
    // Only as long as Mg²⁺ plugs them. Later Ca²⁺ gathers around the spot.
    nmda: pulse(time, receptors.start + 3.4, before.start + 0.1, 0.4) + pulse(time, sodiumStops, before.end, 0.4),
  };

  const added = time > insertion.start;
  /** The AMPA receptor that its label points at: the outermost one on the right. */
  const labelled = added ? 5 : 3;
  /** Draws one AMPA receptor. */
  const ampaReceptor = (role: AmpaRole, index: number) => {
    const present = inMembrane(role, index % 2, time);
    if (present <= 0) return null;
    const x = places.ampa[index]!;
    // Receptors come from, and return to, the inside of the spine.
    const spot = place(mix(x * 0.62, x, present), mix(SPINE_EDGE + 78, receptorY(x), present));
    return (
      <g key={index} opacity={ramp(present, 0, 0.25)}>
        <Channel {...spot} height={AMPA_SIZE.height * size} width={AMPA_SIZE.width * size} open={open * ramp(present, 0.95, 1)} tone="sodium" part="ampa" />
      </g>
    );
  };

  return (
    <>
      <g opacity={synapseVisibility(time)}>
        <Cell outlines={layout.spine} light={place(0, SPINE_EDGE + 40)} lightRadius={230 * size} tone="target" part="spine" />
        <Glow at={place(0, SPINE_EDGE + 44)} radius={225 * size} within={layout.spine} strength={level} />
        <Cell outlines={layout.terminal} light={place(0, 110)} lightRadius={220 * size} part="sender" />
        <Glow
          at={place(0, 110)}
          radius={220 * size}
          within={layout.terminal}
          strength={0.8 * Math.min(1, SIGNALS.reduce((sum, signal) => sum + pulse(time, signal - 0.35, signal + 0.4, 0.3), 0))}
        />
        {VESICLES.map((_, index) => {
          const at = vesicleAt(layout, index, time);
          return (
            <g key={index} data-part="vesicle" transform={`translate(${at.x} ${at.y}) scale(${size * 0.82})`}>
              <circle className={styles.vesicle} r={20} />
              {[0, 1, 2, 3, 4].map((dot) => (
                <circle
                  key={dot}
                  data-part="glutamate"
                  className={styles.transmitter}
                  cx={dot === 0 ? 0 : Math.cos(dot * 1.57) * 10}
                  cy={dot === 0 ? 0 : Math.sin(dot * 1.57) * 10}
                  r={4}
                />
              ))}
            </g>
          );
        })}

        {AMPA_ROLES.map((role, index) => index !== labelled && ampaReceptor(role, index))}
        <Glutamate layout={layout} time={time} />
        {places.nmda.map((x) => (
          <Channel
            key={x}
            {...place(x, receptorY(x))}
            height={NMDA_SIZE.height * size}
            width={NMDA_SIZE.width * size}
            open={0.35 + 0.65 * Math.max(open, free)}
            tone="calcium"
            part="nmda"
          />
        ))}
        {/* In front of the glutamate, whose dots would hide the symbols. */}
        {places.nmda.map((x, index) => {
          const spot = place(x, receptorY(x));
          const away = drift(index + 70, time, 3 * free);
          return (
            <Ion
              key={x}
              kind="magnesium"
              at={{
                x: spot.x + away.x + free * 24 * size * (index === 0 ? 1 : -1),
                y: spot.y - (NMDA_SIZE.height * size) / 2 - ION_RADIUS.magnesium * 0.35 - free * 26 * size + away.y,
              }}
            />
          );
        })}
        <Sodium layout={layout} time={time} />
        {/* In front of Na⁺, which is as wide as a receptor and would hide what the label points at on its way through. */}
        {ampaReceptor(AMPA_ROLES[labelled]!, labelled)}
      </g>

      {(Object.keys(labels) as LabelId[]).map((id) => (
        <Label
          key={id}
          part={id}
          {...labels[id]}
          {...(id === 'ampa' && added && layout.newAmpa)}
          {...(id === 'glutamate' && { target: vesicleAt(layout, LABELLED_VESICLE, time) })}
          text={pick(texts[id])}
          strength={strengths[id]}
        />
      ))}
      {/* In front of the leader lines, so that none of them runs through a symbol. */}
      <g opacity={synapseVisibility(time)}>
        <Calcium layout={layout} time={time} />
      </g>
      <ResponseChart
        {...layout.chart}
        title={pick(texts.response)}
        shape={singleEffect}
        seconds={RESPONSE_SECONDS}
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
  Stage3D: lazy(() => import('./LtpLtdStage.tsx')),
};
