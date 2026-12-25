/**
 * What happens on the 3D brain in the scene "Touch and pain". The words are in src/data/lessons/scenes/touch-pain.ts.
 * The left hand is the example: its touch path crosses in the medulla, its pain path already in the spinal cord.
 */
import { touchPain } from '../../../data/lessons/index.ts';
import { defineStory, strands } from '../brain3d/story.ts';
import { TouchHand } from './insets/TouchHand.tsx';

const TOUCH_IN = ['touch-in-1', 'touch-in-2', 'touch-in-3'];
const TOUCH_UP = ['touch-up-1', 'touch-up-2', 'touch-up-3'];

export const touchPainStory = defineStory(touchPain, {
  // A little further back than the shared place, where the strip is widest as seen from behind.
  points: { 'touch-hand': { at: [0.43, 0.57, -0.17], region: 'somatosensory-cortex', radius: 0.15, approximate: true } },
  paths: {
    ...strands('touch-in', 3, [
      { at: [0.8, -1.3, -0.04], spread: [0, 0.03, 0] }, { at: [0.42, -1.24, -0.12], spread: [0, 0.03, 0] }, { at: [0.1, -1.12, -0.19], spread: [0, 0.02, 0] },
      { at: [0.036, -0.98, -0.185], spread: [0.01, 0, 0] }, { at: [0.034, -0.76, -0.175], spread: [0.01, 0, 0] },
    ]),
    ...strands('touch-up', 3, [
      { at: [0.036, -1.02, -0.185], spread: [0.01, 0, 0] }, { at: [0.034, -0.8, -0.175], spread: [0.01, 0, 0] }, { at: [-0.04, -0.62, -0.15], spread: [0.01, 0.02, 0] },
      { at: [-0.065, -0.36, -0.07], spread: [0.015, 0, 0] }, { at: [-0.09, -0.12, -0.03], spread: [0.015, 0, 0] }, { at: [-0.14, 0.05, -0.05], spread: [0.02, 0, 0.02] },
      { at: [-0.28, 0.34, -0.09], spread: [0.03, 0, 0.03] }, { at: [-0.43, 0.61, -0.12], spread: [0.06, -0.02, 0.02] },
    ]),
    ...strands('pain', 2, [
      { at: [0.8, -1.3, -0.04], spread: [0, 0.025, 0] }, { at: [0.42, -1.24, -0.12], spread: [0, 0.025, 0] }, { at: [0.1, -1.14, -0.19], spread: [0, 0.02, 0] },
      { at: [-0.032, -0.98, -0.185], spread: [0.012, 0.01, 0] }, { at: [-0.045, -0.68, -0.17], spread: [0.014, 0, 0] }, { at: [-0.07, -0.36, -0.07], spread: [0.016, 0, 0] },
      { at: [-0.09, -0.12, -0.03], spread: [0.016, 0, 0] }, { at: [-0.14, 0.05, -0.05], spread: [0.02, 0, 0] },
    ]),
    ...strands('to-cortex', 3, [{ at: [-0.14, 0.06, -0.05], spread: [0.01, 0, 0.02] }, { at: [-0.29, 0.34, -0.09], spread: [0.03, 0, 0.03] }, { at: [-0.43, 0.61, -0.12], spread: [0.06, -0.02, 0.02] }]),
    ...strands('to-insula', 3, [{ at: [-0.14, 0.04, -0.03], spread: [0, 0.02, 0] }, { at: [-0.32, 0.05, 0.08], spread: [0, 0.03, 0] }, { at: [-0.45, 0, 0.21], spread: [0, 0.06, 0.04] }]),
    ...strands('to-cingulate', 3, [{ at: [-0.12, 0.07, -0.02], spread: [0.01, 0, 0.02] }, { at: [-0.13, 0.22, 0.12], spread: [0.01, 0, 0.03] }, { at: [-0.07, 0.35, 0.29], spread: [0, 0, 0.08] }]),
    'pain-rising': { through: [[-0.036, -1.42, -0.2], [-0.036, -1, -0.185], [-0.045, -0.66, -0.17], [-0.06, -0.44, -0.1]] },
    calming: { through: ['central-grey:right', [-0.05, -0.34, -0.15], [-0.02, -0.66, -0.2], [-0.028, -1.02, -0.2]], kind: 'inhibit' },
  },
  cues: [
    { path: TOUCH_IN, in: 'touch', from: 0.2, until: 'crossing', to: 0.4, signals: { after: 0.4, every: 1.5, stagger: 0.06 } },
    { light: 'spinal-cord', in: 'touch', from: 0.36, until: 'crossing', to: 0.4, level: 0.5 },

    { light: ['midbrain', 'pons', 'medulla'], tone: 'pons', side: 'right', in: 'crossing', from: 0.2, to: 0.8, level: 0.4 },
    { path: TOUCH_UP, in: 'crossing', from: 0.16, until: 'body-map', to: 0.3, signals: { after: 0.2, every: 1.5, stagger: 0.06 } },
    { light: 'thalamus', side: 'right', in: 'crossing', from: 0.42, to: 1 },
    { light: 'somatosensory-cortex', side: 'right', in: 'crossing', from: 0.6, until: 'body-map', to: 1, level: 0.5 },

    { light: 'spot:sensory-foot', side: 'right', in: 'body-map', from: 0.22, to: 1 },
    { light: 'spot:touch-hand', side: 'right', in: 'body-map', from: 0.4, to: 1 },
    { light: 'spot:sensory-face', side: 'right', in: 'body-map', from: 0.6, to: 1 },

    { path: 'pain-2', in: 'pain', from: 0.16, to: 1, signals: { after: 0.2, speed: 0.95 } },
    { path: 'pain-1', in: 'pain', from: 0.16, to: 1, signals: { after: 0.4, speed: 0.42 } },
    { light: 'spinal-cord', in: 'pain', from: 0.22, to: 0.75, level: 0.45 },
    { light: 'thalamus', side: 'right', in: 'pain', from: 0.42, until: 'many-regions', to: 0.45 },

    { path: ['to-cortex-1', 'to-cortex-2', 'to-cortex-3'], in: 'many-regions', from: 0.2, to: 1, signals: { after: 0.2, every: 1.6, stagger: 0.05 } },
    { path: ['to-insula-1', 'to-insula-2', 'to-insula-3'], in: 'many-regions', from: 0.3, to: 1, signals: { after: 0.2, every: 1.6, stagger: 0.05 } },
    { path: ['to-cingulate-1', 'to-cingulate-2', 'to-cingulate-3'], in: 'many-regions', from: 0.4, to: 1, signals: { after: 0.2, every: 1.6, stagger: 0.05 } },
    { light: 'somatosensory-cortex', side: 'right', surface: true, in: 'many-regions', from: 0.32, to: 1, level: 0.75 },
    { light: 'insula', side: 'right', in: 'many-regions', from: 0.44, to: 1, level: 0.9 },
    { light: 'cingulate-cortex', side: 'right', in: 'many-regions', from: 0.56, to: 1, level: 0.8 },

    { path: 'pain-rising', in: 'dampening', from: 0.17, to: 0.72, signals: { after: 0.2, every: 0.7 } },
    { light: ['midbrain'], in: 'dampening', from: 0.3, to: 1, level: 0.55 },
    { light: 'spot:central-grey', in: 'dampening', from: 0.3, to: 1 },
    { path: 'calming', in: 'dampening', from: 0.34, to: 1, signals: { after: 0.2, every: 0.9 } },
    { path: 'pain-rising', in: 'dampening', from: 0.62, to: 1, level: 0.22, signals: { after: 0.2, every: 0.7 } },
  ],
  steps: {
    touch: { look: [0.12, -0.8, -0.12], azimuth: 184, elevation: 4, drift: -1, width: 1.7, height: 1.65, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0.1, cord: true, flat: 'back', narrow: { width: 1.5, height: 2.3 } },
    crossing: { look: [0, -0.2, -0.1], azimuth: 178, elevation: 6, drift: -1, width: 1.8, height: 2.15, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0, cord: true, flat: 'back', narrow: { look: [0, -0.28, -0.1], width: 1.7 } },
    'body-map': { look: [0, 0.08, -0.05], azimuth: 238, elevation: 34, drift: 2, width: 2.1, height: 1.85, layers: { 'white-matter': 'hidden' }, network: 0.1, flat: 'back', narrow: { width: 1.9 } },
    pain: { look: [0.08, -0.64, -0.12], azimuth: 184, elevation: 5, drift: -0.8, width: 1.75, height: 2.25, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0.05, cord: true, flat: 'back', narrow: { look: [0.08, -0.78, -0.12], width: 1.55, height: 2.45 } },
    'many-regions': { look: [0, 0.06, 0], azimuth: 266, elevation: 16, drift: 1.5, width: 2.1, height: 1.7, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0.1, flat: 'back', narrow: { width: 1.7, height: 2.15 } },
    dampening: { look: [0, -0.62, -0.12], azimuth: 200, elevation: 6, drift: -1, width: 1.6, height: 1.55, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0.05, cord: true, flat: 'side', narrow: { look: [0, -0.66, -0.12], width: 1.3, height: 1.78 } },
  },
  labels: {
    leftHand: { at: [0.5, -1.25, -0.1], side: 'below', when: [{ in: 'touch', from: 0.24, to: 1 }, { in: 'pain', from: 0.2, to: 0.5 }] },
    cord: { at: [0, -0.9, -0.18], side: 'above', when: { in: 'touch', from: 0.44, to: 1 } },
    crossing: { at: 'crossing', side: 'below', when: { in: 'crossing', from: 0.22, to: 0.62 } },
    thalamus: { at: 'thalamus:right', side: 'above', when: [{ in: 'crossing', from: 0.44, to: 0.66 }, { in: 'pain', from: 0.6, to: 1 }] },
    rightCortex: { at: [-0.43, 0.58, -0.12], side: 'below', when: { in: 'crossing', from: 0.68, to: 1 } },
    foot: { at: 'sensory-foot:right', side: 'above', wideOnly: true, when: { in: 'body-map', from: 0.24, to: 1 } },
    hand: { at: [-0.43, 0.6, -0.17], side: 'above', when: { in: 'body-map', from: 0.42, to: 1 } },
    face: { at: 'sensory-face:right', side: 'below', when: { in: 'body-map', from: 0.62, to: 1 } },
    painCrossing: { at: [0, -1.04, -0.19], side: 'below', when: { in: 'pain', from: 0.52, to: 1 } },
    sensory: { at: [-0.43, 0.58, -0.12], side: 'above', when: { in: 'many-regions', from: 0.34, to: 1 }, wideOnly: true },
    insula: { at: 'insula:right', side: 'below', when: { in: 'many-regions', from: 0.46, to: 1 } },
    cingulate: { at: 'cingulate:right', side: 'above', when: { in: 'many-regions', from: 0.58, to: 1 } },
    midbrain: { at: 'midbrain:right', side: 'above', when: { in: 'dampening', from: 0.32, to: 1 } },
    weaker: { at: [-0.04, -0.88, -0.182], side: 'below', when: { in: 'dampening', from: 0.64, to: 1 } },
  },
  inset: { Drawing: TouchHand, when: { in: 'touch', from: 0.08, until: 'pain', to: 1 } },
});
