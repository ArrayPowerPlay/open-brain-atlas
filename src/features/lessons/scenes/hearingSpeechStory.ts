/**
 * What happens on the 3D brain in the scene "Hearing and speech". The words are in
 * src/data/lessons/scenes/hearing-speech.ts. Signals from the left ear are the example; they reach both halves.
 */
import { hearingSpeech } from '../../../data/lessons/index.ts';
import type { Place } from '../brain3d/points.ts';
import { defineStory, strands } from '../brain3d/story.ts';
import { EarView } from './insets/EarView.tsx';

interface Stop { at: Place; spread: Place }
/** Turns a bundle to the other half. */
const mirrored = (stops: readonly Stop[]): Stop[] => stops.map(({ at: [x, y, z], spread: [dx, dy, dz] }) => ({ at: [-x, y, z], spread: [-dx, dy, dz] }));
const names = (name: string, count: number) => Array.from({ length: count }, (_, index) => `${name}-${index + 1}`);

/** From the upper end of the brainstem to the auditory cortex. */
const RISE: Stop[] = [
  { at: [0.085, -0.24, -0.1], spread: [0.01, 0, 0] }, { at: [0.07, -0.1, -0.14], spread: [0.01, 0, 0] }, { at: [0.15, 0.02, -0.09], spread: [0.01, 0.01, 0] },
  { at: [0.36, 0.08, -0.1], spread: [0, 0.02, 0.03] }, { at: [0.55, 0.07, -0.08], spread: [0, 0.01, 0.07] },
];
/** Along the temporal lobe. */
const ALONG: Stop[] = [{ at: [0.57, 0.05, -0.06], spread: [0, 0.01, 0.04] }, { at: [0.67, -0.08, 0.06], spread: [0, 0.04, 0] }, { at: [0.58, -0.2, 0.36], spread: [0.02, 0.05, 0] }];
const BEHIND: Stop[] = [{ at: [0.57, 0.05, -0.1], spread: [0, 0.01, 0.03] }, { at: [0.69, 0, -0.26], spread: [0, 0.03, 0] }, { at: [0.57, -0.14, -0.5], spread: [0, 0.05, 0] }];

export const hearingSpeechStory = defineStory(hearingSpeech, {
  points: {
    ear: { at: [0.95, -0.24, -0.04], radius: 0.12, approximate: true },
    // Free lights, not lights on the temporal lobe: from behind, the other lobes hide all of it but a few slivers.
    'hearing-area': { at: [0.56, 0.07, -0.08], radius: 0.17, approximate: true },
    'stream-back': { at: [0.57, -0.14, -0.5], radius: 0.2, approximate: true },
    'stream-front': { at: [0.58, -0.2, 0.36], radius: 0.2, approximate: true },
    'hearing-nuclei': { at: [0.13, -0.46, -0.12], radius: 0.08, approximate: true },
  },
  paths: {
    ...strands('nerve', 3, [{ at: [0.95, -0.24, -0.04], spread: [0, 0.03, 0] }, { at: [0.55, -0.38, -0.05], spread: [0, 0.03, 0] }, { at: [0.13, -0.46, -0.12], spread: [0, 0.02, 0] }]),
    'stay-1': { through: [[0.13, -0.45, -0.12], [0.1, -0.36, -0.1], [0.085, -0.24, -0.1], [0.07, -0.1, -0.14]] },
    ...strands('cross', 3, [{ at: [0.13, -0.47, -0.12], spread: [0, 0.015, 0] }, { at: [0, -0.46, -0.12], spread: [0, 0.03, 0] }, { at: [-0.1, -0.37, -0.1], spread: [0.012, 0.01, 0] }, { at: [-0.085, -0.24, -0.1], spread: [0.01, 0, 0] }, { at: [-0.07, -0.1, -0.14], spread: [0.01, 0, 0] }]),
    ...strands('rise-left', 3, RISE), ...strands('rise-right', 3, mirrored(RISE)),
    ...strands('along-left', 3, ALONG), ...strands('along-right', 3, mirrored(ALONG)),
    ...strands('behind-left', 2, BEHIND), ...strands('behind-right', 2, mirrored(BEHIND)),
    ...strands('arch', 4, [
      { at: [0.7, 0.05, -0.34], spread: [0, 0.03, 0.03] }, { at: [0.52, 0.27, -0.36], spread: [0.02, 0.03, 0.03] }, { at: [0.45, 0.33, -0.05], spread: [0.02, 0.035, 0] },
      { at: [0.47, 0.25, 0.26], spread: [0.02, 0.03, 0] }, { at: [0.57, 0.11, 0.42], spread: [0, 0.035, 0.03] },
    ]),
    ...strands('hear-back', 2, [{ at: [0.57, 0.07, -0.08], spread: [0, 0.01, 0.02] }, { at: [0.66, 0.09, -0.2], spread: [0, 0.015, 0] }, { at: [0.71, 0.07, -0.34], spread: [0, 0.03, 0] }]),
    ...strands('to-motor', 3, [{ at: [0.57, 0.12, 0.42], spread: [0, 0.02, 0.02] }, { at: [0.6, 0.24, 0.31], spread: [0, 0.02, 0.02] }, { at: [0.62, 0.3, 0.17], spread: [0.01, 0.04, 0.01] }]),
  },
  cues: [
    { light: 'spot:ear', side: 'left', in: 'ear', from: 0.2, until: 'both-sides', to: 0.8 },
    { path: names('nerve', 3), in: 'ear', from: 0.28, until: 'both-sides', to: 0.9, signals: { after: 0.1, every: 1.565, stagger: 0.05 } },

    { light: ['pons', 'medulla', 'midbrain'], tone: 'pons', in: 'both-sides', from: 0.22, until: 'to-cortex', to: 0.55, level: 0.5 },
    { light: 'spot:hearing-nuclei', side: 'left', in: 'both-sides', from: 0.215, to: 0.9, level: 0.5 },
    { path: ['stay-1', ...names('cross', 3)], in: 'both-sides', from: 0.24, until: 'to-cortex', to: 0.6, signals: { after: 0.25, every: 1.625, stagger: 0.06 } },

    { path: [...names('rise-left', 3), ...names('rise-right', 3)], in: 'to-cortex', from: 0.2, to: 1, signals: { after: 0.2, every: 1.5, stagger: 0.03 } },
    { light: 'thalamus', in: 'to-cortex', from: 0.3, to: 0.95, level: 0.8 },
    { light: 'spot:hearing-area', in: 'to-cortex', from: 0.45, until: 'meaning', to: 0.3 },

    { path: [...names('along-left', 3), ...names('along-right', 3), ...names('behind-left', 2), ...names('behind-right', 2)], in: 'meaning', from: 0.2, to: 1, level: 1, signals: { after: 0.2, every: 1.5, stagger: 0.03 } },
    { light: ['spot:stream-back', 'spot:stream-front'], in: 'meaning', from: 0.38, to: 1, level: 0.75 },
    { light: 'temporal-lobe', surface: true, in: 'meaning', from: 0.32, until: 'speech-sounds', to: 0.2, level: 0.3 },

    { light: 'spot:wernicke', side: 'left', surface: true, in: 'speech-sounds', from: 0.28, until: 'answer', to: 1, level: 0.9 },
    { path: names('arch', 4), in: 'speech-sounds', from: 0.28, to: 1, signals: { after: 0.4, every: 1.5, stagger: 0.07 } },
    { path: names('arch', 4), in: 'speech-sounds', from: 0.88, until: 'answer', to: 1, level: 0.6 },
    { light: 'spot:broca', side: 'left', surface: true, in: 'speech-sounds', from: 0.52, until: 'answer', to: 1 },

    { path: names('hear-back', 2), in: 'speech-sounds', from: 0.17, to: 1, signals: { after: 0.2, every: 1.6, stagger: 0.05 } },
    { path: [...names('along-left', 3), ...names('behind-left', 2)], in: 'answer', from: 0.18, to: 1, level: 0.7, signals: { after: 0.2, every: 1.6, stagger: 0.04 } },
    { light: 'temporal-lobe', side: 'left', surface: true, in: 'answer', from: 0.2, to: 1, level: 0.3 },
    { path: names('to-motor', 3), in: 'answer', from: 0.3, to: 1, signals: { after: 0.2, every: 1.4, stagger: 0.05 } },
    { light: 'spot:motor-face', side: 'left', surface: true, in: 'answer', from: 0.42, to: 1 },
    { light: 'motor-cortex', side: 'left', surface: true, in: 'answer', from: 0.42, to: 1, level: 0.35 },
  ],
  steps: {
    ear: { look: [0.2, -0.08, 0], azimuth: 160, elevation: 6, drift: 1.4, width: 2.1, height: 1.9, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0.15, flat: 'back', narrow: { width: 1.85, height: 2.35 } },
    'both-sides': { look: [0.16, -0.3, -0.05], azimuth: 180, elevation: 6, drift: 0.6, width: 1.55, height: 1.05, layers: { cortex: 'trace', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0, flat: 'back', narrow: { width: 1.5 } },
    'to-cortex': { look: [0, -0.08, -0.05], azimuth: 184, elevation: 14, drift: 0.8, width: 1.7, height: 1.35, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0, flat: 'back', narrow: { width: 1.6 } },
    meaning: { look: [0, -0.06, 0], azimuth: 181, elevation: 16, drift: -0.6, width: 1.8, height: 1.6, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0.1, flat: 'back', narrow: { width: 1.7 } },
    'speech-sounds': { look: [0, 0.02, 0.02], azimuth: 92, elevation: 14, drift: -1, width: 2.1, height: 1.5, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0.1, narrow: { width: 1.9 } },
    answer: { look: [0, 0.04, 0.04], azimuth: 80, elevation: 13, drift: -1, width: 2, height: 1.6, layers: { 'white-matter': 'hidden', deep: 'faint' }, network: 0.25, narrow: { width: 1.85 } },
  },
  labels: {
    leftEar: { at: 'ear:left', side: 'below', when: { in: 'ear', from: 0.3, to: 1 } },
    brainstem: { at: 'pons:right', side: 'below', when: { in: 'both-sides', from: 0.28, to: 1 } },
    thalamus: { at: 'thalamus:left', side: 'above', wideOnly: true, when: { in: 'to-cortex', from: 0.32, to: 0.95 } },
    leftAuditory: { at: 'hearing-area:left', side: 'above', when: { in: 'to-cortex', from: 0.48, to: 1 } },
    rightAuditory: { at: 'hearing-area:right', side: 'above', when: { in: 'to-cortex', from: 0.48, to: 1 } },
    meaning: { at: 'stream-back:left', side: 'below', when: { in: 'meaning', from: 0.36, to: 1 } },
    speaking: { at: [0.45, 0.33, -0.05], side: 'above', when: { in: 'speech-sounds', from: 0.32, to: 0.98 } },
    broca: { at: 'broca:left', side: 'below', when: [{ in: 'speech-sounds', from: 0.55, to: 1 }, { in: 'answer', from: 0.2, to: 1 }] },
    wernicke: { at: 'wernicke:left', side: 'below', wideOnly: true, when: [{ in: 'speech-sounds', from: 0.3, to: 1 }, { in: 'answer', from: 0.2, to: 1 }] },
    motor: { at: 'motor-face:left', side: 'above', when: { in: 'answer', from: 0.44, to: 1 } },
  },
  inset: { Drawing: EarView, when: { in: 'ear', from: 0.06, to: 1 } },
});
