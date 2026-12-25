/**
 * What happens on the 3D brain in the scene "From light to sight". The words are in src/data/lessons/scenes/vision.ts.
 * Plain lines carry the right half of the view, dotted lines the left half, whichever eye they come from.
 */
import { vision } from '../../../data/lessons/index.ts';
import type { Place } from '../brain3d/points.ts';
import { defineStory, strands } from '../brain3d/story.ts';
import { BoatView } from './insets/BoatView.tsx';

interface Stop { at: Place; spread: Place }
/** Turns a bundle to the other half. */
const mirrored = (stops: readonly Stop[]): Stop[] => stops.map(({ at: [x, y, z], spread: [dx, dy, dz] }) => ({ at: [-x, y, z], spread: [-dx, dy, dz] }));
const LEFT_HALF = { kind: 'modulate' } as const;

/** From the outer half of the left eye: these fibres stay on the left. */
const STAY: Stop[] = [
  { at: [0.38, -0.2, 1], spread: [0.015, 0, 0] }, { at: [0.24, -0.21, 0.62], spread: [0.012, 0, 0] }, { at: [0.075, -0.2, 0.28], spread: [0.01, 0, 0] },
  { at: [0.1, -0.13, 0.09], spread: [0.01, 0, 0] }, { at: [0.15, 0, -0.08], spread: [0.01, 0.01, 0] },
];
/** From the inner half of the right eye: these fibres change to the left. */
const CROSS: Stop[] = [
  { at: [-0.29, -0.2, 1], spread: [0.015, 0, 0] }, { at: [-0.17, -0.21, 0.62], spread: [0.012, 0, 0] }, { at: [-0.03, -0.2, 0.33], spread: [0.01, 0, 0] },
  { at: [0.045, -0.19, 0.22], spread: [0.01, 0, 0] }, { at: [0.09, -0.12, 0.08], spread: [0.01, 0, 0] }, { at: [0.13, 0, -0.08], spread: [0.01, 0.01, 0] },
];
/** From the thalamus to the back of the brain. */
const FAN: Stop[] = [{ at: [0.15, 0.02, -0.1], spread: [0.01, 0.01, 0] }, { at: [0.34, 0.03, -0.42], spread: [0.07, 0.1, 0] }, { at: [0.1, -0.04, -0.92], spread: [0.05, 0.05, 0] }];
const WHERE: Stop[] = [{ at: [0.13, 0.02, -0.9], spread: [0.01, 0.03, 0] }, { at: [0.38, 0.26, -0.76], spread: [0.01, 0.03, 0] }, { at: [0.48, 0.46, -0.42], spread: [0, 0.05, 0.08] }];
const WHAT: Stop[] = [{ at: [0.13, -0.05, -0.9], spread: [0.01, 0.03, 0] }, { at: [0.52, -0.13, -0.5], spread: [0, 0.03, 0] }, { at: [0.7, -0.18, 0.04], spread: [0, 0.06, 0.05] }];
const EXCHANGE: Stop[] = [{ at: [0.5, 0.4, -0.46], spread: [0, 0, 0.06] }, { at: [0.64, 0.12, -0.38], spread: [0, 0, 0.05] }, { at: [0.68, -0.12, -0.14], spread: [0, 0, 0.07] }];

const RIGHT_VIEW = ['stay-left-1', 'stay-left-2', 'cross-left-1', 'cross-left-2'];
const LEFT_VIEW = ['stay-right-1', 'stay-right-2', 'cross-right-1', 'cross-right-2'];
const FANS = [1, 2, 3, 4].flatMap((number) => [`fan-left-${number}`, `fan-right-${number}`]);
const names = (name: string) => [1, 2, 3].map((number) => `${name}-${number}`);

export const visionStory = defineStory(vision, {
  points: { object: { at: [0, -0.15, 1.62], radius: 0.13, single: true } },
  paths: {
    ...strands('stay-left', 2, STAY), ...strands('cross-left', 2, CROSS),
    ...strands('stay-right', 2, mirrored(STAY), LEFT_HALF), ...strands('cross-right', 2, mirrored(CROSS), LEFT_HALF),
    ...strands('fan-left', 4, FAN), ...strands('fan-right', 4, mirrored(FAN), LEFT_HALF),
    ...strands('where', 3, WHERE), ...strands('what', 3, WHAT),
    'exchange-down-1': { through: [EXCHANGE[0]!.at, EXCHANGE[1]!.at, EXCHANGE[2]!.at] },
    ...strands('exchange-up', 2, EXCHANGE.toReversed()),
    'light-left': { through: ['object', [0.2, -0.17, 1.34], 'eye:left'] },
    'light-right': { through: ['object', [-0.2, -0.17, 1.34], 'eye:right'] },
  },
  cues: [
    { light: 'spot:object', in: 'eyes', from: 0.2, to: 0.95, level: 0.9 },
    { path: ['light-left', 'light-right'], in: 'eyes', from: 0.26, to: 1, level: 0.5, signals: { after: 0.3, every: 1.1 } },
    { light: 'spot:eye', in: 'eyes', from: 0.42, until: 'relay', to: 0.3 },

    { path: RIGHT_VIEW, in: 'chiasm', from: 0.18, to: 1, signals: { after: 0.2, every: 2, stagger: 0.05 } },
    { path: LEFT_VIEW, in: 'chiasm', from: 0.42, to: 1, signals: { after: 0.2, every: 2, stagger: 0.05 } },
    { path: [...RIGHT_VIEW, ...LEFT_VIEW], in: 'chiasm', from: 0.88, until: 'relay', to: 0.75, level: 0.6 },
    { light: 'spot:chiasm', in: 'chiasm', from: 0.3, to: 1, level: 0.35 },

    { light: 'thalamus', in: 'relay', from: 0.22, to: 0.95 },
    { path: FANS, in: 'relay', from: 0.32, to: 1, signals: { after: 0.3, every: 1.6, stagger: 0.03 } },
    { path: FANS, in: 'relay', from: 0.88, until: 'edges', to: 1, level: 0.6 },
    { path: FANS, in: 'edges', from: 0.22, to: 1, level: 0.5, signals: { after: 0.1, every: 1.6, stagger: 0.03 } },
    { light: 'occipital-lobe', surface: true, in: 'edges', from: 0.22, to: 1, level: 0.35 },
    { light: 'spot:visual', surface: true, in: 'edges', from: 0.22, to: 1 },

    { light: 'spot:visual', side: 'left', surface: true, in: 'streams', from: 0.17, until: 'together', to: 0.96, level: 0.8 },
    { path: names('where'), in: 'streams', from: 0.18, to: 1, signals: { after: 0.2, every: 1.7, stagger: 0.07 } },
    { light: 'parietal-lobe', side: 'left', surface: true, in: 'streams', from: 0.3, until: 'together', to: 1, level: 0.6 },
    { path: names('what'), in: 'streams', from: 0.48, to: 1, signals: { after: 0.2, every: 1.7, stagger: 0.07 } },
    { path: [...names('where'), ...names('what')], in: 'streams', from: 0.88, until: 'together', to: 1, level: 0.6 },
    { path: [...names('where'), ...names('what')], in: 'together', from: 0.2, to: 1, level: 0.3, signals: { after: 0.1, every: 2.2, stagger: 0.07 } },
    { light: 'temporal-lobe', side: 'left', surface: true, in: 'streams', from: 0.6, until: 'together', to: 1, level: 0.6 },
    { path: ['exchange-down-1', 'exchange-up-1', 'exchange-up-2'], in: 'together', from: 0.2, to: 1, signals: { after: 0.2, every: 1.3, stagger: 0.4 } },
  ],
  steps: {
    eyes: { look: [0, 0, 0.72], azimuth: 180, elevation: 70, drift: -0.8, width: 1.9, height: 2.05, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0.1, flat: 'back', narrow: { width: 1.8, height: 2.3 } },
    chiasm: { look: [0, -0.1, 0.42], azimuth: 180, elevation: 70, drift: 0.5, width: 1.5, height: 1.55, layers: { cortex: 'trace', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0, flat: 'back', narrow: { width: 1.4 } },
    relay: { look: [0, -0.05, 0], azimuth: 180, elevation: 60, drift: -0.5, width: 1.9, height: 2.15, layers: { cortex: 'trace', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0, flat: 'back', narrow: { width: 1.7 } },
    edges: { look: [0, -0.1, -0.42], azimuth: 180, elevation: 44, drift: 0.8, width: 1.7, height: 1.65, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0, flat: 'back', narrow: { width: 1.5 } },
    streams: { azimuth: 106, elevation: 14, drift: -1, width: 2.25, height: 1.7, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0.1, narrow: { width: 2.05 } },
    together: { azimuth: 96, elevation: 12, drift: -1, width: 2.2, height: 1.78, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0.25, narrow: { width: 1.95, height: 2.45 } },
  },
  labels: {
    leftEye: { at: 'eye:left', side: 'above', when: { in: 'eyes', from: 0.42, to: 1 } },
    rightEye: { at: 'eye:right', side: 'above', when: { in: 'eyes', from: 0.42, to: 1 } },
    chiasm: { at: 'chiasm', side: 'above', wideOnly: true, when: { in: 'chiasm', from: 0.32, to: 1 } },
    rightView: { at: [0.1, -0.13, 0.09], side: 'below', when: { in: 'chiasm', from: 0.34, to: 1 } },
    leftView: { at: [-0.1, -0.13, 0.09], side: 'below', when: { in: 'chiasm', from: 0.58, to: 1 } },
    thalamus: { at: 'thalamus:left', side: 'above', when: { in: 'relay', from: 0.24, to: 0.95 } },
    visual: { at: 'visual:left', side: 'above', when: { in: 'edges', from: 0.24, to: 1 } },
    where: { at: 'parietal:left', side: 'above', when: [{ in: 'streams', from: 0.34, to: 1 }, { in: 'together', from: 0.2, to: 1 }] },
    what: { at: 'temporal:left', side: 'below', when: [{ in: 'streams', from: 0.64, to: 1 }, { in: 'together', from: 0.2, to: 1 }] },
  },
  inset: { Drawing: BoatView, when: { in: 'eyes', from: 0.08, until: 'together', to: 1 } },
});
