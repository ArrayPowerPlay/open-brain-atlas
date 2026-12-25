/**
 * What happens on the 3D brain in the scene "Learning a movement". The words are in
 * src/data/lessons/scenes/cerebellum-learning.ts. The right hand throws, so the left motor cortex and the right half of
 * the cerebellum work together.
 */
import { cerebellumLearning } from '../../../data/lessons/index.ts';
import { defineStory, strands } from '../brain3d/story.ts';
import { COMMAND_DOWN, COMMAND_OUT, INTO_CEREBELLUM } from './handPaths.ts';
import { ThrowTarget } from './insets/ThrowTarget.tsx';

const names = (name: string, count: number) => Array.from({ length: count }, (_, index) => `${name}-${index + 1}`);
const COPY = names('copy', 3);
const ERROR = names('error', 4);
const CORRECTION = names('correction', 3);

export const cerebellumLearningStory = defineStory(cerebellumLearning, {
  points: {
    olive: { at: [0.06, -0.57, -0.13], region: 'medulla', radius: 0.07, approximate: true },
  },
  paths: {
    ...strands('command', 3, [...COMMAND_DOWN, ...COMMAND_OUT.slice(1)]),
    ...strands('copy', 3, [
      { at: [0.4, 0.6, 0], spread: [0.05, -0.01, 0.02] }, { at: [0.24, 0.2, 0], spread: [0.015, 0, 0.02] }, { at: [0.1, -0.1, 0.03], spread: [0.01, 0, 0.01] }, { at: [0.05, -0.34, 0], spread: [0.01, 0.01, 0] },
      { at: [-0.12, -0.41, -0.06], spread: [0, 0.02, 0.01] }, { at: [-0.3, -0.42, -0.25], spread: [0.01, 0.04, 0.01] }, { at: [-0.45, -0.4, -0.48], spread: [0.04, 0.08, 0.03] },
    ]),
    ...strands('body', 3, INTO_CEREBELLUM),
    ...strands('eyes', 2, [
      { at: [0.1, -0.02, -0.92], spread: [0.02, 0.03, 0] }, { at: [0.26, 0.04, -0.5], spread: [0.015, 0.03, 0] }, { at: [0.12, -0.16, -0.08], spread: [0.01, 0.01, 0] }, { at: [0.03, -0.37, -0.03], spread: [0.01, 0.01, 0] },
      { at: [-0.16, -0.41, -0.12], spread: [0, 0.02, 0] }, { at: [-0.42, -0.36, -0.46], spread: [0.03, 0.05, 0.03] },
    ]),
    ...strands('error', 4, [{ at: [0.06, -0.57, -0.13], spread: [0.01, 0.015, 0] }, { at: [-0.06, -0.58, -0.2], spread: [0, 0.02, 0] }, { at: [-0.22, -0.5, -0.32], spread: [0.02, 0.05, 0.02] }, { at: [-0.46, -0.42, -0.5], spread: [0.06, 0.12, 0.05] }], { kind: 'modulate' }),
    ...strands('correction', 3, [
      { at: [-0.32, -0.4, -0.4], spread: [0.03, 0.04, 0.03] }, { at: [-0.12, -0.28, -0.22], spread: [0.01, 0.02, 0.01] }, { at: [0.03, -0.14, -0.1], spread: [0.01, 0.015, 0] }, { at: [0.13, 0.04, -0.05], spread: [0.015, 0, 0.015] },
      { at: [0.28, 0.32, -0.05], spread: [0.02, 0, 0.03] }, { at: [0.42, 0.61, 0], spread: [0.06, -0.02, 0.02] },
    ]),
    ...strands('loop', 2, [{ at: [0.42, 0.58, 0.1], spread: [0.04, 0, 0.03] }, { at: [0.33, 0.3, 0.22], spread: [0.02, 0, 0.02] }, { at: [0.25, 0.06, 0.2], spread: [0.02, 0, 0.02] }]),
  },
  cues: [
    { light: 'motor-cortex', side: 'left', in: 'throw', from: 0.18, to: 0.9, level: 0.8 },
    { path: names('command', 3), in: 'throw', from: 0.22, to: 1, level: 0.45, signals: { after: 0.2, every: 1.8, stagger: 0.05 } },
    { path: COPY, in: 'throw', from: 0.4, until: 'miss', to: 0.12, signals: { after: 0.2, every: 1.6, stagger: 0.05 } },
    { light: 'pons', in: 'throw', from: 0.5, to: 1, level: 0.6 },
    { light: 'cerebellum', side: 'right', surface: true, in: 'throw', from: 0.62, until: 'miss', to: 1, level: 0.6 },

    { path: names('body', 3), in: 'miss', from: 0.2, to: 1, signals: { after: 0.2, every: 1.6, stagger: 0.05 } },
    { path: names('eyes', 2), in: 'miss', from: 0.28, to: 1, signals: { after: 0.2, every: 1.6, stagger: 0.05 } },

    { light: 'spot:olive', side: 'left', in: 'error', from: 0.18, to: 1 },
    { light: 'medulla', in: 'error', from: 0.18, to: 1, level: 0.35 },
    { path: ERROR, in: 'error', from: 0.26, to: 1, signals: { after: 0.2, every: 1.1, stagger: 0.07 } },
    { light: 'cerebellum', side: 'right', surface: true, in: 'error', from: 0.42, until: 'correct', to: 1, level: 0.45 },

    { path: CORRECTION, in: 'correct', from: 0.2, to: 1, signals: { after: 0.2, every: 1.5, stagger: 0.05 } },
    { light: 'thalamus', side: 'left', in: 'correct', from: 0.38, to: 1, level: 0.9 },
    { light: 'motor-cortex', side: 'left', in: 'correct', from: 0.55, to: 1, level: 0.85 },

    { light: 'motor-cortex', side: 'left', in: 'practice', from: 0.205, to: 1, level: 0.55 },
    { light: 'cerebellum', side: 'right', surface: true, in: 'practice', from: 0.205, to: 1, level: 0.55 },
    { path: COPY, in: 'practice', from: 0.205, to: 1, level: 0.6, signals: { after: 0.1, every: 2.1, stagger: 0.05 } },
    { path: CORRECTION, in: 'practice', from: 0.52, to: 1, level: 0.6, signals: { after: 0.2, every: 2.1, stagger: 0.05 } },
    // The error gets weaker with every throw.
    { path: ERROR, in: 'practice', from: 0.38, to: 0.68, level: 0.75, signals: { after: 0.1, stagger: 0.05 } },
    { path: ERROR, in: 'practice', from: 0.67, to: 0.97, level: 0.28, signals: { after: 0.1, stagger: 0.05 } },

    { light: ['motor-cortex'], side: 'left', in: 'smooth', from: 0.205, to: 1, level: 0.5 },
    { light: 'cerebellum', side: 'right', surface: true, in: 'smooth', from: 0.205, to: 1, level: 0.5 },
    { light: 'basal-ganglia', side: 'left', in: 'smooth', from: 0.26, to: 1, level: 0.5 },
    { path: [...COPY, ...CORRECTION, ...names('loop', 2)], in: 'smooth', from: 0.205, to: 1, level: 0.55, signals: { after: 0.2, every: 1.6, stagger: 0.12 } },
  ],
  steps: {
    throw: { look: [0, -0.2, -0.15], azimuth: 172, elevation: 10, drift: 1, width: 1.9, height: 2.3, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0, cord: true, flat: 'back', narrow: { width: 1.65, height: 2.45 } },
    miss: { look: [-0.08, -0.68, -0.2], azimuth: 186, elevation: 10, drift: 0.6, width: 1.7, height: 2.25, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0, cord: true, flat: 'back', narrow: { look: [-0.08, -0.72, -0.2], width: 1.5, height: 2.6 } },
    error: { look: [-0.14, -0.44, -0.28], azimuth: 196, elevation: 8, drift: 1, width: 1.25, height: 0.95, layers: { cortex: 'trace', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0, cord: true, flat: 'back', narrow: { width: 1.15 } },
    correct: { look: [0, 0, -0.12], azimuth: 186, elevation: 14, drift: -1, width: 1.8, height: 1.85, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0, flat: 'back', narrow: { width: 1.6 } },
    practice: { look: [0, -0.02, -0.12], azimuth: 176, elevation: 14, drift: 0.8, width: 1.85, height: 1.8, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0.05, flat: 'back', narrow: { width: 1.65 } },
    smooth: { look: [0, -0.02, -0.05], azimuth: 164, elevation: 18, drift: -1.5, width: 1.95, height: 1.85, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0, flat: 'back', narrow: { width: 1.7, height: 2.15 } },
  },
  labels: {
    motor: { at: [0.42, 0.57, 0], side: 'above', when: [{ in: 'throw', from: 0.22, to: 0.98 }, { in: 'correct', from: 0.58, to: 1 }, { in: 'smooth', from: 0.22, to: 1 }] },
    pons: { at: 'pons:left', side: 'below', wideOnly: true, when: { in: 'throw', from: 0.54, to: 0.98 } },
    cerebellum: { at: [-0.45, -0.42, -0.5], side: 'below', when: [{ in: 'throw', from: 0.64, to: 0.98 }, { in: 'miss', from: 0.1, to: 0.98 }] },
    fromBody: { at: [-0.04, -0.98, -0.2], side: 'below', when: { in: 'miss', from: 0.26, to: 0.98 } },
    fromEyes: { at: [0.26, 0.04, -0.5], side: 'above', wideOnly: true, when: { in: 'miss', from: 0.34, to: 0.98 } },
    medulla: { at: 'olive:left', side: 'below', when: { in: 'error', from: 0.22, to: 1 } },
    connections: { at: [-0.36, -0.38, -0.43], side: 'above', when: { in: 'error', from: 0.48, to: 1 } },
    thalamus: { at: 'thalamus:left', side: 'above', wideOnly: true, when: { in: 'correct', from: 0.42, to: 1 } },
    corrections: { at: [-0.12, -0.28, -0.22], side: 'below', when: [{ in: 'correct', from: 0.24, to: 1 }] },
    basalGanglia: { at: 'basal-ganglia:left', side: 'below', when: { in: 'smooth', from: 0.3, to: 1 } },
  },
  inset: { Drawing: ThrowTarget, when: { in: 'throw', from: 0.08, until: 'smooth', to: 1 } },
});
