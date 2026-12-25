/**
 * What happens on the 3D brain in the scene "When things go wrong". The words are in src/data/lessons/scenes/brain-disorders.ts.
 * Parts that suffer go dark and take on a pattern; nothing flashes, and vessels are drawn in the calm colour of messengers.
 */
import { HEALTH_CAPTION } from '../../../data/lessons/brainNotes.ts';
import { brainDisorders } from '../../../data/lessons/index.ts';
import { definePoints, type Place } from '../brain3d/points.ts';
import { defineStory, strands, type StoryPath } from '../brain3d/story.ts';
import { mirrored, named, type Stop } from './bundles.ts';
import { DisordersInset } from './DisordersInset.tsx';

/** Where the clot sits, on the outer side of the brain. */
const CLOT: Place = [0.66, 0.16, 0.2];
/** The common stretch of the vessels: from the base of the brain to the groove above the temporal lobe. */
const TRUNK: readonly Place[] = [[0.1, -0.44, 0.2], [0.14, -0.28, 0.2], [0.27, -0.17, 0.22], [0.42, -0.1, 0.24]];
const vessel = (...through: Place[]): StoryPath<never> => ({ through, kind: 'modulate' });
const vessels = {
  'vessel-front': vessel(...TRUNK, [0.58, 0.02, 0.42], [0.5, 0.26, 0.6], [0.32, 0.42, 0.72]),
  'vessel-back': vessel(...TRUNK, [0.67, 0.08, -0.06], [0.68, 0.2, -0.34], [0.54, 0.38, -0.58]),
  'vessel-low': vessel(...TRUNK, [0.68, 0.02, 0.06], [0.77, -0.12, -0.14], [0.71, -0.1, -0.42]),
  'vessel-rear': vessel([0.02, -0.66, -0.02], [0.03, -0.3, 0.04], [0.2, -0.24, -0.2], [0.24, -0.16, -0.6], [0.3, 0.02, -0.88]),
  'vessel-near': vessel(...TRUNK, CLOT),
};
/** Behind the clot. */
const cut = {
  'cut-front': vessel(CLOT, [0.62, 0.34, 0.2], [0.42, 0.61, 0.14]),
  'cut-back': vessel(CLOT, [0.66, 0.32, 0.02], [0.44, 0.63, -0.14]),
};
/** New connections around the part that was lost. */
const detour = strands('detour', 4, [{ at: [0.42, 0.58, 0.32], spread: [0.05, 0.03, 0.03] }, { at: [0.5, 0.66, 0.02], spread: [0.13, 0.04, 0] }, { at: [0.44, 0.54, -0.36], spread: [0.06, 0.04, 0.04] }]);

const HIPPOCAMPUS: Place = [0.28, -0.15, -0.04];
/** Links that begin at the hippocampus go first, the others follow. */
const early = {
  ...strands('early-front', 3, [{ at: HIPPOCAMPUS, spread: [0, 0.01, 0.03] }, { at: [0.42, 0, 0.32], spread: [0.01, 0.04, 0] }, { at: [0.42, 0.24, 0.66], spread: [0.04, 0.1, 0] }]),
  ...strands('early-side', 3, [{ at: HIPPOCAMPUS, spread: [0, 0.01, 0.04] }, { at: [0.52, -0.2, -0.08], spread: [0.01, 0.02, 0.06] }, { at: [0.74, -0.12, -0.1], spread: [0, 0.05, 0.16] }]),
  ...strands('early-back', 3, [{ at: HIPPOCAMPUS, spread: [0, 0.01, 0.03] }, { at: [0.42, 0.1, -0.32], spread: [0.01, 0.03, 0.02] }, { at: [0.5, 0.42, -0.52], spread: [0.05, 0.06, 0.08] }]),
};
const later = {
  ...strands('later-top', 3, [{ at: [0.4, 0.38, 0.54], spread: [0.04, 0.06, 0.03] }, { at: [0.46, 0.58, 0.02], spread: [0.07, 0.04, 0] }, { at: [0.48, 0.46, -0.46], spread: [0.04, 0.05, 0.05] }]),
  ...strands('later-side', 3, [{ at: [0.5, 0.18, 0.5], spread: [0.02, 0.06, 0.03] }, { at: [0.68, 0.12, 0.04], spread: [0.01, 0.06, 0] }, { at: [0.7, 0.02, -0.4], spread: [0.02, 0.06, 0.03] }]),
  ...strands('later-back', 2, [{ at: [0.72, -0.04, -0.36], spread: [0.01, 0.04, 0.02] }, { at: [0.6, 0.06, -0.7], spread: [0.02, 0.05, 0] }, { at: [0.36, 0.06, -0.86], spread: [0.03, 0.07, 0] }]),
};
const NIGRA: Stop[] = [{ at: [0.1, -0.09, 0.03], spread: [0.02, 0.01, 0.01] }, { at: [0.17, -0.06, 0.1], spread: [0.02, 0.02, 0.01] }, { at: [0.25, 0.08, 0.2], spread: [0.02, 0.05, 0.09] }];
const nigra = { ...strands('nigra-left', 4, NIGRA), ...strands('nigra-right', 4, mirrored(NIGRA)) };

/** The part of the cortex behind the clot. */
const STARVED = ['spot:motor-hand', 'spot:motor-face', 'spot:sensory-hand', 'spot:sensory-face'] as const;
const SOFT = { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' } as const;
const SIDE = { azimuth: 78, elevation: 12, width: 2.25, height: 1.75, layers: { ...SOFT, cortex: 'glass' }, network: 0.1, narrow: { width: 2 } } as const;

export const brainDisordersStory = defineStory(brainDisorders, {
  points: definePoints({
    clot: { at: CLOT, radius: 0.09 },
    /** The substantia nigra, moved to the front surface of the midbrain, where light and pattern can be seen from below. */
    nigra: { at: [0.1, -0.13, 0.06], region: 'midbrain', radius: 0.08, approximate: true },
  }),
  caption: HEALTH_CAPTION,
  paths: { ...vessels, ...cut, ...detour, ...early, ...later, ...nigra },
  cues: [
    { path: named(vessels), in: 'healthy', from: 0.2, until: 'stroke', to: 1, level: 0.85 },
    { path: named(vessels), in: 'healthy', from: 0.22, to: 1, signals: { after: 0.3, every: 1.4, stagger: 0.28 } },
    { path: named(cut), in: 'healthy', from: 0.2, until: 'stroke', to: 0.26, level: 0.85 },
    { path: named(cut), in: 'healthy', from: 0.22, to: 1, signals: { after: 1.7, every: 1.4, stagger: 0.28 } },

    // First the clot, then no flow behind it, then the part that starves.
    { light: 'spot:clot', side: 'left', in: 'stroke', from: 0.2, to: 1, level: 0.9 },
    { path: named(vessels), in: 'stroke', from: 0.19, to: 1, signals: { after: 0.1, every: 1.4, stagger: 0.28 } },
    { path: named(cut), in: 'stroke', from: 0.2, to: 1, level: 0.12 },
    { dim: STARVED.slice(1), side: 'left', surface: true, in: 'stroke', from: 0.4, until: 'place', to: 0.1 },
    { dim: STARVED[0], side: 'left', surface: true, in: 'stroke', from: 0.4, until: 'alzheimers', to: 0.1 },

    { dim: 'spot:broca', side: 'left', surface: true, in: 'place', from: 0.24, until: 'alzheimers', to: 0.1 },
    // Most of this area lies in a fold: lit on the surface only, no more than a thin edge of it could be seen from here.
    { dim: 'spot:visual', side: 'left', in: 'place', from: 0.4, until: 'alzheimers', to: 0.1 },
    { path: named(detour), in: 'place', from: 0.62, to: 1, signals: { after: 0.1, speed: 0.9, stagger: 0.08 } },

    { path: [...named(early), ...named(later)], in: 'alzheimers', from: 0.19, to: 1, level: 0.16 },
    { path: named(early), in: 'alzheimers', from: 0.19, to: 0.56, signals: { after: 0.1, stagger: 0.04 } },
    { path: named(later), in: 'alzheimers', from: 0.19, to: 0.84, signals: { after: 0.3, every: 2, stagger: 0.05 } },
    { dim: 'hippocampus', side: 'left', in: 'alzheimers', from: 0.44, until: 'parkinsons', to: 0.12, fade: 2.2 },

    // The cells go first; then their lines grow faint and their signals rare.
    { light: 'spot:nigra', in: 'parkinsons', from: 0.19, to: 0.5, level: 0.9 },
    { path: named(nigra), in: 'parkinsons', from: 0.22, to: 0.62, signals: { after: 0.1, every: 0.9, stagger: 0.04 } },
    { light: 'basal-ganglia', in: 'parkinsons', from: 0.32, to: 0.66, level: 0.5 },
    { dim: 'spot:nigra', in: 'parkinsons', from: 0.46, to: 1, fade: 2.4 },
    { light: 'basal-ganglia', in: 'parkinsons', from: 0.32, to: 1, level: 0.2 },
    { path: named(nigra), in: 'parkinsons', from: 0.5, to: 1, level: 0.2, signals: { after: 1, speed: 0.6 } },

    { dim: [...STARVED, 'spot:broca'], side: 'left', surface: true, in: 'three-ways', from: 0.22, to: 1 },
    { path: [...named(early), ...named(later)], in: 'three-ways', from: 0.38, to: 1, level: 0.22 },
    { dim: 'hippocampus', side: 'left', in: 'three-ways', from: 0.38, to: 1 },
    { dim: 'spot:nigra', in: 'three-ways', from: 0.56, to: 1 },
  ],
  steps: {
    healthy: { ...SIDE, drift: 1.4 },
    stroke: { ...SIDE, azimuth: 72, look: [0, 0.08, 0.08], width: 1.9, height: 1.5, drift: 1.2, narrow: { width: 1.7 } },
    // No network in these two steps: its triangles go to the area for sight, which stays into the second one.
    place: { ...SIDE, azimuth: 96, drift: 1.4, network: 0, narrow: { width: 1.7, height: 2.15 } },
    alzheimers: { ...SIDE, azimuth: 92, drift: -1.2, layers: SOFT, network: 0, narrow: { width: 1.7, height: 2.15 } },
    // From below and in front: from the side, the basal ganglia and the hippocampus hide the substantia nigra.
    parkinsons: { look: [0, -0.02, 0.08], azimuth: 12, elevation: -30, drift: 1.4, width: 1.05, height: 0.85, layers: { ...SOFT, cortex: 'trace' }, network: 0.04, narrow: { width: 0.9 } },
    'three-ways': { ...SIDE, look: [0, 0.08, 0.02], azimuth: 40, elevation: -20, width: 1.95, height: 1.7, drift: 1.4, layers: { ...SOFT, deep: 'trace' }, narrow: { width: 1.8 } },
  },
  labels: {
    vessels: { at: [0.68, 0.2, -0.34], side: 'above', when: { in: 'healthy', from: 0.3, to: 1 } },
    blocked: { at: CLOT, side: 'below', when: { in: 'stroke', from: 0.24, to: 1 } },
    noBlood: { at: 'motor-face:left', side: 'above', when: [{ in: 'stroke', from: 0.5, to: 1 }, { in: 'three-ways', from: 0.28, to: 1 }] },
    movement: { at: 'motor-hand:left', side: 'above', when: { in: 'place', from: 0.24, to: 1 } },
    speech: { at: 'broca:left', side: 'below', when: { in: 'place', from: 0.28, to: 1 } },
    sight: { at: 'visual:left', side: 'below', wideOnly: true, when: { in: 'place', from: 0.44, to: 1 } },
    hippocampus: { at: 'hippocampus:left', side: 'below', when: [{ in: 'alzheimers', from: 0.46, to: 1 }, { in: 'three-ways', from: 0.44, to: 1 }] },
    substantiaNigra: { at: 'nigra:left', side: 'below', when: { in: 'parkinsons', from: 0.22, to: 1 } },
    basalGanglia: { at: 'basal-ganglia:left', side: 'above', when: { in: 'parkinsons', from: 0.36, to: 1 } },
  },
  inset: { Drawing: DisordersInset, when: { in: 'alzheimers', from: 0, to: 1 } },
});
