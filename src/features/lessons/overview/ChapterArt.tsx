/**
 * The picture of each chapter, all in the same look: glass with a bright edge, and a warm signal on its way.
 * They are decoration; the names beside them say what the chapters are about.
 */
import { useId, type ReactNode } from 'react';
import type { ChapterId } from '../../../data/lessons/index.ts';
import { curve, smoothPath } from '../drawing/geometry.ts';
import { growBranches, type Strand } from './branches.ts';
import styles from './ChapterArt.module.css';

/** Frame of all pictures. */
function Art({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 448 336" aria-hidden="true" className={styles.art}>
      {children}
    </svg>
  );
}

/** The area of an effect: more than the whole picture, because light spreads beyond the shape it comes from. */
const EFFECT_AREA = { filterUnits: 'userSpaceOnUse', x: -40, y: -40, width: 528, height: 416 } as const;

/** Draws shapes out of focus. This is an SVG filter because Safari ignores the CSS function blur() inside a drawing. */
function Blurred({ amount, children }: { amount: number; children: ReactNode }) {
  const id = useId();
  return (
    <>
      <filter id={id} {...EFFECT_AREA} colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation={amount} />
      </filter>
      <g filter={`url(#${id})`}>{children}</g>
    </>
  );
}

/** Draws shapes made of glass, with a soft light around them. An SVG filter for the same reason as in `Blurred`. */
function Shining({ children }: { children: ReactNode }) {
  const id = useId();
  return (
    <>
      <filter id={id} {...EFFECT_AREA} colorInterpolationFilters="sRGB">
        <feDropShadow dx="0" dy="0" stdDeviation="5" className={styles.halo} />
      </filter>
      <g filter={`url(#${id})`} className={styles.shine}>{children}</g>
    </>
  );
}

interface Cell {
  x: number;
  y: number;
  radius: number;
}

/**
 * Glass tubes that melt into each other and into the cell bodies they belong to. Everything is drawn three times, each
 * time thinner: the bright edge, the wall behind it and the dark inside.
 */
export function Tubes({ strands, cells = [] }: { strands: readonly Strand[]; cells?: readonly Cell[] }) {
  const id = useId();
  return (
    <Shining>
      <radialGradient id={id}>
        <stop offset="0" className={styles.bodyDark} />
        <stop offset="0.6" className={styles.bodyDark} />
        <stop offset="1" className={styles.bodyFade} />
      </radialGradient>
      {strands.map(({ d, width }) => <path key={d} d={d} className={styles.edge} strokeWidth={width + 2.4} />)}
      {cells.map(({ x, y, radius }) => <circle key={x} cx={x} cy={y} r={radius} className={styles.bodyEdge} />)}
      {strands.map(({ d, width }) => <path key={d} d={d} className={styles.wall} strokeWidth={width} />)}
      {cells.map(({ x, y, radius }) => <circle key={x} cx={x} cy={y} r={radius - 1.2} className={styles.bodyWall} />)}
      {strands.map(({ d, width }) => <path key={d} d={d} className={styles.inside} strokeWidth={Math.max(width * 0.6, width - 4)} />)}
      {cells.map(({ x, y, radius }) => (
        <g key={x}>
          <circle cx={x} cy={y} r={radius} fill={`url(#${id})`} />
          <circle cx={x} cy={y} r={radius * 0.4} className={styles.nucleus} />
          <circle cx={x + radius * 0.1} cy={y - radius * 0.1} r={radius * 0.14} className={styles.nucleolus} />
        </g>
      ))}
    </Shining>
  );
}

/** A warm signal: light around a bright core, along a path. */
function Signal({ d, width = 3 }: { d: string; width?: number }) {
  return (
    <>
      <path d={d} className={styles.signalGlow} strokeWidth={width * 4.5} />
      <path d={d} className={styles.signalGlow} strokeWidth={width * 2.4} />
      <path d={d} className={styles.signal} strokeWidth={width} />
    </>
  );
}

/** Small lights that float around: place and size. */
const DUST = [[30, 40, 1.1], [96, 22, 0.8], [250, 30, 1.2], [300, 200, 0.9], [410, 230, 1.3], [350, 290, 0.8], [24, 250, 1], [284, 316, 1.1], [396, 40, 0.8], [330, 150, 0.7]] as const;

/** What lies far behind the picture: other cells, out of focus, and dust. They give it depth. */
function Distance({ strands }: { strands: readonly Strand[] }) {
  return (
    <>
      <g className={styles.distant}>
        <Blurred amount={4}>
          {strands.map(({ d, width }) => <path key={d} d={d} className={styles.edge} strokeWidth={width} />)}
        </Blurred>
      </g>
      {DUST.map(([x, y, radius]) => <circle key={x} cx={x} cy={y} r={radius} className={styles.dust} />)}
    </>
  );
}

/** Starts of dendrites, evenly around a cell body except where the axon leaves. */
export const around = ({ x, y, radius }: Cell, angles: readonly number[], length: number, width: number, forks = 2) =>
  angles.map((angle) => ({
    x: x + Math.cos((angle * Math.PI) / 180) * radius * 0.8,
    y: y + Math.sin((angle * Math.PI) / 180) * radius * 0.8,
    angle,
    length,
    width,
    forks,
  }));

const NEURON_CELL: Cell = { x: 172, y: 168, radius: 32 };
const NEURON = growBranches(492, around(NEURON_CELL, [70, 128, 182, 236, 292], 50, 11, 3));
/**
 * The axon that becomes the fibre of the page. Beside the scenes it arrives at the right edge, at 0.3 of the width from
 * the top; on phones the picture is mirrored and the axon arrives at the bottom.
 */
const AXONS = [
  { className: styles.axonAside, d: 'M196 158C250 138 278 92 340 74C400 56 448 82 448 136' },
  { className: styles.axonBelow, d: 'M196 172C262 184 300 168 352 184C420 204 448 262 448 337' },
];

/** Lengths of the sleeves of myelin on the axon and of the gaps between them, as a dash pattern. */
const SLEEVES = '0 46 38 21 38 21 38 21 38 600';
const FAR_NEURONS = growBranches(31, [
  ...around({ x: 366, y: 236, radius: 12 }, [10, 80, 150, 220, 300], 34, 6),
  ...around({ x: 52, y: 296, radius: 10 }, [30, 110, 190, 280], 30, 5),
]);

/** Chapter 1: one neuron. Its axon leaves the picture and leads on through the page. */
function NeuronArt() {
  return (
    <>
      <Art>
        <Distance strands={FAR_NEURONS} />
        <g className={styles.lead}>
          {AXONS.map(({ d, className }) => (
            <g key={d} className={className}>
              <Tubes strands={[{ d, width: 4.6 }]} />
              <path d={d} className={styles.sleeveEdge} strokeDasharray={SLEEVES} />
              <path d={d} className={styles.sleeve} strokeDasharray={SLEEVES} />
              <path d={d} className={styles.axonInside} strokeDasharray={SLEEVES} />
            </g>
          ))}
          <Tubes strands={NEURON} cells={[NEURON_CELL]} />
        </g>
      </Art>
      {/* The moving signal has a layer of its own, so that the picture is not painted again for every frame. */}
      <svg viewBox="0 0 448 336" aria-hidden="true" className={styles.moving}>
        <g className={styles.lead}>
          {AXONS.map(({ d, className }) => (
            <g key={d} className={className}>
              {[13, 8, 3.4].map((width) => (
                <path key={width} d={d} pathLength="100" strokeWidth={width} className={width < 4 ? styles.pulseCore : styles.pulseGlow} />
              ))}
            </g>
          ))}
        </g>
      </svg>
    </>
  );
}

const NETWORK_CELLS: readonly [Cell, Cell, Cell] = [
  { x: 104, y: 92, radius: 24 },
  { x: 336, y: 104, radius: 22 },
  { x: 226, y: 252, radius: 26 },
];
const NETWORK = growBranches(576, [
  ...around(NETWORK_CELLS[0], [100, 160, 215, 275], 30, 8),
  ...around(NETWORK_CELLS[1], [40, 90, 265, 325], 30, 7.5),
  ...around(NETWORK_CELLS[2], [15, 70, 125, 175], 32, 8),
]);
const FAR_NETWORK = growBranches(8, [
  ...around({ x: 372, y: 246, radius: 12 }, [20, 90, 170, 240, 310], 32, 6),
  ...around({ x: 60, y: 236, radius: 11 }, [40, 120, 200, 290], 32, 5.5),
]);
/** Axons between the cells. The first one is the connection that grew stronger. */
const LINKS = [
  { d: 'M126 106C168 132 154 186 196 224', width: 7 },
  { d: 'M128 86C190 62 246 66 300 92', width: 3 },
  { d: 'M322 124C312 172 284 196 256 226', width: 3 },
];
const CONTACTS = [[198, 226, 9], [303, 94, 6], [254, 229, 6]] as const;

/** Chapter 2: three neurons that talk to each other. One connection is stronger than the others. */
function NetworkArt() {
  return (
    <Art>
      <Distance strands={FAR_NETWORK} />
      <Tubes strands={LINKS} />
      <Tubes strands={NETWORK} cells={NETWORK_CELLS} />
      {CONTACTS.map(([x, y, radius]) => <circle key={x} cx={x} cy={y} r={radius} className={styles.contact} />)}
      <Signal d={LINKS[0]!.d} width={3.4} />
      <circle cx={198} cy={226} r={5} className={styles.signalCore} />
    </Art>
  );
}

/** Writes points as a closed, smooth outline. */
const outline = (...pairs: [number, number][]) => {
  const points = pairs.map(([x, y]) => ({ x, y }));
  // Around the start once more, and without the ends, so that the curve closes without a corner.
  return smoothPath(curve([...points.slice(-1), ...points, ...points.slice(0, 2)], 6).slice(6, -6), true);
};

/** The brain from its left side, with the front on the left. */
const BRAIN = outline(
  [90, 144], [94, 112], [112, 82], [142, 58], [178, 43], [218, 36], [258, 42], [298, 58], [330, 84], [350, 118], [353, 152], [338, 178],
  [308, 189], [280, 189], [252, 199], [220, 209], [184, 213], [156, 206], [140, 190], [112, 181], [96, 166],
);
const CEREBELLUM = 'M276 192C300 184 336 184 346 196C350 218 326 238 298 236C280 232 268 214 276 192Z';
const STEM = [{ d: 'M250 198C258 214 263 226 265 246', width: 20 }, { d: 'M264 240C268 266 272 300 262 316', width: 15 }];
/** Grooves of the surface. */
const FOLDS = [
  'M142 190C158 172 188 164 222 156C244 150 262 140 272 128',
  'M236 42C222 70 228 92 212 116C206 128 206 138 210 146',
  'M206 38C196 62 202 84 188 106C182 118 180 130 184 142',
  'M268 46C254 72 256 92 242 112',
  'M170 50C166 70 148 84 128 88C116 92 108 100 104 112',
  'M176 88C164 104 142 106 128 118C116 128 112 142 116 158',
  'M162 126C150 136 142 148 144 164',
  'M296 58C286 78 288 96 274 108',
  'M322 78C304 94 304 112 314 124C322 134 324 148 318 160',
  'M344 118C332 126 332 138 338 150',
  'M294 124C288 142 296 156 290 174',
  'M170 192C194 184 224 180 250 170C266 164 276 158 282 150',
];
const LEAVES = ['M276 200C300 194 326 196 346 202', 'M274 209C298 204 324 206 344 213', 'M278 219C298 214 320 217 336 223', 'M286 228C300 225 312 226 322 230'];

/** The brain that the last two chapters share. `below` are tubes that continue its stem. */
function Brain({ below = [] }: { below?: readonly Strand[] }) {
  const id = useId();
  return (
    <>
      <radialGradient id={id} cx="0.45" cy="0.4" r="0.7">
        <stop offset="0" className={styles.bodyLight} />
        <stop offset="1" className={styles.bodyDark} />
      </radialGradient>
      <clipPath id={`${id}-brain`}><path d={BRAIN} /></clipPath>
      <clipPath id={`${id}-cerebellum`}><path d={CEREBELLUM} /></clipPath>
      <Tubes strands={[...STEM, ...below]} />
      {[
        { name: 'cerebellum', shape: CEREBELLUM, grooves: LEAVES.join('') },
        { name: 'brain', shape: BRAIN, grooves: FOLDS.join('') },
      ].map(({ name, shape, grooves }) => (
        <Shining key={name}>
          <path d={shape} fill={`url(#${id})`} />
          {/* Light gathers along the rim and beside the grooves, as on glass. */}
          <g clipPath={`url(#${id}-${name})`}>
            <Blurred amount={6}><path d={shape} className={styles.rimLight} /></Blurred>
            <Blurred amount={2.5}><path d={grooves} className={styles.grooveLight} /></Blurred>
            <path d={grooves} className={styles.fold} />
          </g>
          <path d={shape} className={styles.outline} />
        </Shining>
      ))}
    </>
  );
}

/** A hand made of thick tubes, reaching to the left: forearm, palm, four fingers and the thumb. */
const HAND: readonly Strand[] = [
  { d: 'M262 318C220 318 186 312 150 304', width: 25 },
  { d: 'M150 303L118 298', width: 33 },
  { d: 'M112 289C92 281 74 278 54 278', width: 11 },
  { d: 'M108 296C84 291 64 290 40 292', width: 11.5 },
  { d: 'M108 303C86 303 66 304 45 307', width: 11 },
  { d: 'M112 310C94 313 78 316 62 321', width: 10 },
  { d: 'M140 291C126 278 114 268 98 260', width: 12 },
];

/** Chapter 3: a signal travels from a finger to the brain, and another one back to the hand. */
function SensingArt() {
  return (
    <Art>
      <Brain below={HAND} />
      <path d="M46 291C110 292 190 318 250 317C276 314 272 280 266 250C258 200 238 150 232 76" className={styles.sense} />
      <Signal d="M204 74C212 140 246 196 257 250C262 280 262 306 244 309C214 312 176 304 134 296" width={2.4} />
      <circle cx="46" cy="291" r="5" className={styles.spot} />
      <circle cx="232" cy="76" r="5" className={styles.spot} />
      <circle cx="204" cy="74" r="5" className={styles.signalCore} />
    </Art>
  );
}

/** Places in the brain that light up, and the lines between them. */
const SPOTS = [[128, 128], [206, 96], [298, 98], [238, 162], [186, 184]] as const;

/** Chapter 4: many places work together, under a moon for the night. */
function EverydayArt() {
  return (
    <Art>
      <Brain />
      <path d="M128 128C150 104 180 94 206 96C240 84 274 84 298 98C290 130 262 150 238 162C222 176 204 184 186 184C156 176 134 156 128 128" className={styles.sense} />
      {SPOTS.map(([x, y], index) => <circle key={x} cx={x} cy={y} r={index === 3 ? 7 : 5} className={index === 3 ? styles.signalCore : styles.spot} />)}
      <path d="M404 40A26 26 0 1 0 420 84A21 21 0 0 1 404 40Z" className={styles.moon} />
      {[[366, 34, 2], [428, 118, 2.4], [388, 128, 1.6], [60, 60, 2], [44, 104, 1.6]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} className={styles.star} />)}
    </Art>
  );
}

/** The type makes a chapter without a picture a compile error. */
const ART: Record<ChapterId, () => ReactNode> = {
  'brain-cells': NeuronArt,
  'connections-learning': NetworkArt,
  'sensing-moving': SensingArt,
  'everyday-brain': EverydayArt,
};

/** Renders the picture of a chapter. Some pictures have a second layer; the parent must lay all layers over each other. */
export function ChapterArt({ id }: { id: ChapterId }) {
  const Picture = ART[id];
  return <Picture />;
}
