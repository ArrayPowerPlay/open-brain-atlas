/**
 * What happens on the 3D brain in the scene "How a memory forms". The words are in src/data/lessons/scenes/memory-formation.ts.
 */
import { memoryFormation } from '../../../data/lessons/index.ts';
import { defineStory, strands } from '../brain3d/story.ts';
import { HEARING, named, type Stop } from './bundles.ts';

/** From each piece of the experience to the hippocampus. */
const CAKE: Stop[] = [{ at: [0.12, -0.05, -0.9], spread: [0.03, 0.05, 0] }, { at: [0.34, -0.08, -0.46], spread: [0.02, 0.04, 0] }, { at: [0.28, -0.15, -0.06], spread: [0, 0.015, 0.02] }];
const SONG: Stop[] = [{ at: [0.58, 0.06, -0.08], spread: [0, 0.02, 0.05] }, { at: [0.46, -0.08, 0], spread: [0, 0.01, 0.04] }, { at: [0.29, -0.16, 0.03], spread: [0, 0.01, 0.02] }];
const HAND: Stop[] = [{ at: [0.43, 0.59, -0.12], spread: [0, 0.01, 0.06] }, { at: [0.38, 0.22, -0.16], spread: [0, 0, 0.05] }, { at: [0.28, -0.13, -0.02], spread: [0, 0, 0.025] }];
const inward = { ...strands('in-cake', 3, CAKE), ...strands('in-song', 3, SONG), ...strands('in-hand', 3, HAND) };
const outward = { ...strands('out-cake', 3, CAKE.toReversed()), ...strands('out-hand', 3, HAND.toReversed()) };
/** Directly from piece to piece, near the surface. */
const direct = {
  ...strands('direct-song-cake', 3, [{ at: [0.58, 0.07, -0.1], spread: [0, 0.03, 0] }, { at: [0.6, 0.08, -0.5], spread: [0.01, 0.04, 0] }, { at: [0.12, -0.03, -0.92], spread: [0.02, 0.05, 0] }]),
  ...strands('direct-hand-song', 3, [{ at: [0.44, 0.6, -0.12], spread: [0, 0.01, 0.05] }, { at: [0.64, 0.34, -0.1], spread: [0.01, 0, 0.06] }, { at: [0.58, 0.08, -0.08], spread: [0, 0, 0.05] }]),
  ...strands('direct-cake-hand', 3, [{ at: [0.13, 0, -0.92], spread: [0.02, 0.05, 0] }, { at: [0.42, 0.42, -0.62], spread: [0.02, 0.03, 0.04] }, { at: [0.43, 0.61, -0.14], spread: [0, 0.01, 0.05] }]),
};
/** From the pieces to the frontal cortex, which does more of the work for old memories. */
const front = {
  ...strands('front-song', 2, [{ at: [0.58, 0.1, 0], spread: [0, 0.03, 0.02] }, { at: [0.54, 0.22, 0.4], spread: [0.01, 0.04, 0] }, { at: [0.34, 0.24, 0.8], spread: [0.04, 0.08, 0] }]),
  ...strands('front-hand', 2, [{ at: [0.44, 0.6, -0.08], spread: [0, 0.01, 0.04] }, { at: [0.42, 0.54, 0.36], spread: [0.04, 0.02, 0] }, { at: [0.32, 0.3, 0.76], spread: [0.05, 0.06, 0] }]),
};
/** The loops of a practised movement. Those of the cerebellum cross over: its right half works with the left half above. */
const skill = {
  ...strands('skill-front', 3, [{ at: [0.3, 0.26, 0.76], spread: [0.05, 0.08, 0] }, { at: [0.28, 0.16, 0.48], spread: [0.02, 0.04, 0] }, { at: [0.25, 0.06, 0.22], spread: [0.01, 0.03, 0.03] }]),
  ...strands('skill-back', 3, [{ at: [-0.5, -0.38, -0.48], spread: [0.05, 0.05, 0.04] }, { at: [0, -0.2, -0.12], spread: [0.01, 0.03, 0] }, { at: [0.13, 0.04, -0.03], spread: [0.01, 0.02, 0.02] }, { at: [0.3, 0.26, 0.76], spread: [0.05, 0.08, 0] }]),
};

const BESIDE = { azimuth: 98, elevation: 14, width: 2.25, height: 1.7, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0.1, narrow: { width: 2 } } as const;

export const memoryFormationStory = defineStory(memoryFormation, {
  points: HEARING,
  paths: { ...inward, ...outward, ...direct, ...front, ...skill },
  cues: [
    { light: 'spot:visual', side: 'left', surface: true, in: 'party', from: 0.2, until: 'bind', to: 1 },
    { light: 'spot:auditory', side: 'left', surface: true, in: 'party', from: 0.4, until: 'bind', to: 1 },
    { light: 'spot:sensory-hand', side: 'left', surface: true, in: 'party', from: 0.6, until: 'bind', to: 1 },

    { path: named(inward), in: 'gather', from: 0.2, until: 'bind', to: 1, signals: { after: 0.2, stagger: 0.05 } },
    { path: named(inward), in: 'bind', from: 0.2, to: 1, level: 0.3, signals: { after: 0.5, stagger: 0.05 } },
    { light: 'hippocampus', side: 'left', in: 'gather', from: 0.55, until: 'bind', to: 1 },
    { path: named(direct), in: 'bind', from: 0.28, to: 1, level: 0.35, signals: { after: 0.8, stagger: 0.04 } },

    { light: 'spot:auditory', side: 'left', surface: true, in: 'recall', from: 0.18, until: 'skills', to: 0.2 },
    { path: named(inward, 'in-song'), in: 'recall', from: 0.22, to: 0.9, signals: { after: 0.2, stagger: 0.05 } },
    { light: 'hippocampus', side: 'left', in: 'recall', from: 0.36, to: 1 },
    { path: named(outward), in: 'recall', from: 0.46, to: 1, signals: { after: 0.2, stagger: 0.04 } },
    { light: 'spot:visual', side: 'left', surface: true, in: 'recall', from: 0.66, until: 'skills', to: 0.2 },
    { light: 'spot:sensory-hand', side: 'left', surface: true, in: 'recall', from: 0.6, until: 'skills', to: 0.2 },

    { path: named(inward), in: 'over-time', from: 0.2, to: 0.7, level: 0.3 },
    { light: 'hippocampus', side: 'left', in: 'over-time', from: 0.2, to: 0.7, level: 0.35 },
    { path: named(direct), in: 'over-time', from: 0.24, to: 1, level: 1, signals: { after: 0.5, every: 1.8, stagger: 0.05 } },

    { path: named(front), in: 'over-time', from: 0.36, to: 1, level: 0.6, signals: { after: 0.5, stagger: 0.08 } },

    { light: 'basal-ganglia', in: 'skills', from: 0.22, to: 1, level: 0.8 },
    { light: 'cerebellum', surface: true, in: 'skills', from: 0.4, to: 1, level: 0.7 },
    { light: 'spot:prefrontal', side: 'left', surface: true, in: 'skills', from: 0.56, to: 1, level: 0.7 },
    { path: named(skill), in: 'skills', from: 0.3, to: 1, signals: { after: 0.3, stagger: 0.05 } },
  ],
  steps: {
    party: { ...BESIDE, azimuth: 108, drift: -1.5, network: 0.15 },
    gather: { ...BESIDE, look: [0, 0.04, -0.2], width: 1.95, height: 1.45, drift: 1.2, narrow: { width: 1.75 } },
    bind: { ...BESIDE, look: [0, 0.04, -0.22], azimuth: 104, width: 1.85, height: 1.4, drift: 1.2, narrow: { width: 1.7 } },
    recall: { ...BESIDE, look: [0, 0.04, -0.2], azimuth: 100, width: 1.95, height: 1.45, drift: 1.2, narrow: { width: 1.75 } },
    'over-time': { ...BESIDE, look: [0, 0.04, -0.2], azimuth: 116, elevation: 18, width: 1.95, height: 1.45, drift: -1.2, narrow: { look: [0, 0.04, 0], width: 2.05 } },
    skills: { ...BESIDE, look: [0, -0.12, 0], azimuth: 82, drift: 1.5, layers: { ...BESIDE.layers, 'brainstem-cerebellum': 'glass' }, narrow: { width: 2, look: [0, -0.22, 0] } },
  },
  labels: {
    cake: { at: 'visual:left', side: 'below', when: [{ in: 'party', from: 0.24, to: 1 }, { in: 'recall', from: 0.7, to: 1 }] },
    song: { at: 'auditory:left', side: 'below', when: [{ in: 'party', from: 0.44, to: 0.62 }, { in: 'recall', from: 0.22, to: 0.66 }] },
    // A little behind the middle of the spot, which the fold in front of it hides from some sides.
    hand: { at: [0.44, 0.6, -0.16], side: 'above', when: [{ in: 'party', from: 0.64, to: 1 }, { in: 'recall', from: 0.72, to: 1 }] },
    hippocampus: { at: 'hippocampus:left', side: 'below', when: [{ in: 'gather', from: 0.55, until: 'bind', to: 1 }, { in: 'recall', from: 0.4, to: 0.7 }] },
    links: { at: [0.42, 0.42, -0.62], side: 'above', when: { in: 'over-time', from: 0.3, to: 1 } },
    basalGanglia: { at: 'basal-ganglia:left', side: 'above', when: { in: 'skills', from: 0.26, to: 1 } },
    cerebellum: { at: 'cerebellum:left', side: 'below', when: { in: 'skills', from: 0.44, to: 1 } },
    prefrontal: { at: 'prefrontal:left', side: 'above', wideOnly: true, when: { in: 'skills', from: 0.6, to: 1 } },
  },
});
