/**
 * What happens on the 3D brain in the experiment "When you…". The five situations are written by hand; comparing two
 * situations and following one part are put together from the same lines and places. The words are in src/data/lab/when.
 */
import { compareSteps, followSteps, PART_IDS, partsOf, SITUATIONS, type PartId, type Situation, type SituationId } from '../../../data/lab/when/index.ts';
import type { BrainPoint, Place } from '../../lessons/brain3d/points.ts';
import { playStory, strands, type BrainPlay, type BrainStory, type Cue, type StoryLabel, type StoryPath, type StoryStep } from '../../lessons/brain3d/story.ts';

type Step = '1' | '2' | '3' | '4';
type AnyCue = Cue<string, string>;

/** Places that only this experiment needs. */
export const OWN_POINTS: Readonly<Record<string, BrainPoint>> = {
  // On the outer face of the temporal lobe, just below the fold in which the first area for sounds is hidden.
  hearing: { at: [0.7, 0.0, -0.1], region: 'temporal-lobe', radius: 0.2, approximate: true },
  // Between the occipital and the temporal lobe, on the underside. The model has no border for it.
  words: { at: [0.46, -0.24, -0.46], region: 'temporal-lobe', radius: 0.17, approximate: true },
};

const TO_VISUAL: { at: Place; spread: Place }[] = [
  { at: [0.13, 0.05, -0.05], spread: [0.02, 0.02, 0] }, { at: [0.3, 0.12, -0.45], spread: [0.02, 0.03, 0] }, { at: [0.12, -0.03, -0.9], spread: [0.03, 0.04, 0] },
];

/** All lines of the experiment. Every story gets all of them, so that one can follow the other. */
export const PATHS: Readonly<Record<string, StoryPath<string>>> = {
  // From the eyes to the cortex.
  'eye-in': { through: ['eye:left', [0.16, -0.17, 0.62], [0.05, -0.17, 0.27], 'thalamus:left'] },
  ...strands('to-visual', 2, TO_VISUAL),
  // Fear.
  'fear-short': { through: ['thalamus:left', [0.22, -0.04, 0.05], 'amygdala:left'] },
  'fear-long-1': { through: ['visual:left', [0.46, -0.16, -0.5], 'temporal:left'] },
  'fear-long-2': { through: ['temporal:left', [0.52, -0.27, 0.14], 'amygdala:left'] },
  'fear-body': { through: ['amygdala:left', [0.16, -0.22, 0.2], 'hypothalamus:left'] },
  'fear-stem': { through: ['hypothalamus:left', 'midbrain:left', 'pons:left', 'medulla:left'] },
  'fear-down': { through: ['medulla:left', 'cord-top:left', 'cord-end:left'], fades: true },
  'fear-front': { through: ['prefrontal:left', [0.34, 0, 0.55], 'amygdala:left'] },
  'fear-back': { through: ['amygdala:left', [0.24, -0.1, 0.55], 'prefrontal:left'] },
  'fear-place': { through: ['hippocampus:left', [0.3, -0.24, 0.09], 'amygdala:left'] },
  // Reading.
  'read-word': { through: ['visual:left', [0.34, -0.2, -0.74], 'words:left'] },
  'read-top': { through: ['visual:left', [0.36, 0.24, -0.78], 'parietal:left'] },
  'read-sound': { through: ['words:left', [0.66, -0.12, -0.42], 'wernicke:left'] },
  ...strands('read-over', 2, [{ at: [0.71, 0.07, -0.34], spread: [0, 0.03, 0] }, { at: [0.6, 0.26, 0], spread: [0, 0.05, 0] }, { at: [0.57, 0.11, 0.42], spread: [0, 0.03, 0] }]),
  'read-under': { through: ['broca:left', [0.62, -0.06, 0.3], 'temporal:left'] },
  'read-small': { through: ['words:left', [0.5, -0.34, -0.5], 'cerebellum:left'] },
  // Sleep.
  'sleep-hush-1': { through: ['hypothalamus:left', [0.07, 0.0, 0.05], 'midbrain:left'], kind: 'inhibit' },
  'sleep-hush-2': { through: ['hypothalamus:left', [0.09, -0.22, 0.12], 'pons:left'], kind: 'inhibit' },
  'sleep-replay-1': { through: ['hippocampus:left', [0.36, 0.12, 0.3], 'frontal:left'] },
  'sleep-replay-2': { through: ['hippocampus:left', [0.38, 0.14, -0.24], 'parietal:left'] },
  'sleep-replay-3': { through: ['hippocampus:left', [0.34, -0.12, -0.45], 'occipital:left'] },
  'sleep-dream': { through: ['pons:left', 'midbrain:left', 'thalamus:left'] },
  'sleep-lively-1': { through: ['thalamus:left', [0.26, 0.26, 0.26], 'frontal:left'] },
  'sleep-lively-2': { through: ['thalamus:left', [0.3, 0.3, -0.2], 'parietal:left'] },
  // Remembering. The way of a sound is needed for the piano as well.
  'hear-in': { through: ['medulla:left', 'pons:left', 'midbrain:left', 'thalamus:left', [0.42, 0.06, -0.08], 'hearing:left'] },
  'recall-cue': { through: ['hearing:left', [0.52, -0.02, -0.04], 'hippocampus:left'] },
  'recall-see': { through: ['hippocampus:left', [0.3, -0.08, -0.45], 'visual:left'] },
  'recall-hear': { through: ['hippocampus:left', [0.46, -0.22, 0.0], 'temporal:left'] },
  'recall-feel': { through: ['hippocampus:left', [0.22, -0.13, 0.1], 'amygdala:left'] },
  'recall-ask': { through: ['prefrontal:left', [0.32, -0.02, 0.45], 'hippocampus:left'] },
  'recall-answer': { through: ['hippocampus:left', [0.38, 0.1, 0.4], 'prefrontal:left'] },
  // Playing.
  'play-notes': { through: ['visual:left', [0.38, 0.36, -0.55], [0.42, 0.55, -0.15], 'premotor:left'] },
  'play-choose': { through: ['premotor:left', [0.36, 0.3, 0.26], 'basal-ganglia:left'] },
  'play-release': { through: ['basal-ganglia:left', 'thalamus:left', [0.27, 0.36, 0.06], 'premotor:left'] },
  'play-hand': { through: ['motor-hand:left', [0.25, 0.18, 0], 'midbrain:left', 'pons:left', 'medulla:left', 'crossing', 'cord-top:right', 'cord-end:right'], fades: true },
  'play-copy': { through: ['motor-hand:left', [0.24, 0.2, 0.05], 'pons:left', [-0.2, -0.42, -0.2], 'cerebellum:right'] },
  'play-tune': { through: ['cerebellum:right', [-0.1, -0.25, -0.2], 'thalamus:left', [0.3, 0.34, -0.04], 'motor-hand:left'] },
  'play-listen': { through: ['hearing:left', [0.62, 0.3, 0.1], 'premotor:left'] },
  'play-touch': { through: ['medulla:left', 'midbrain:left', 'thalamus:left', [0.28, 0.32, -0.1], 'sensory-hand:left'] },
};

type LabelWords = keyof typeof PLACES;
/** Where each label points, and on which edge of the picture it stands. */
const PLACES = {
  eye: { at: 'eye:left', side: 'below' },
  frontal: { at: 'frontal:left', side: 'above' },
  prefrontal: { at: 'prefrontal:left', side: 'above' },
  premotor: { at: 'premotor:left', side: 'above' },
  motor: { at: 'motor-hand:left', side: 'above' },
  language: { at: 'broca:left', side: 'above' },
  parietal: { at: 'parietal:left', side: 'above' },
  sensory: { at: 'sensory-hand:left', side: 'above' },
  temporal: { at: 'temporal:left', side: 'below' },
  hearing: { at: 'hearing:left', side: 'below' },
  words: { at: 'words:left', side: 'below' },
  occipital: { at: 'occipital:left', side: 'above' },
  thalamus: { at: 'thalamus:left', side: 'above' },
  hypothalamus: { at: 'hypothalamus:left', side: 'below' },
  hippocampus: { at: 'hippocampus:left', side: 'below' },
  amygdala: { at: 'amygdala:left', side: 'below' },
  basalGanglia: { at: 'basal-ganglia:left', side: 'above' },
  cerebellum: { at: 'cerebellum:left', side: 'above' },
  brainstem: { at: 'pons:left', side: 'below' },
} as const satisfies Record<string, { at: string; side: 'above' | 'below' }>;

/** The shares of a step during which a label can be read, by step. A label that phones leave out is marked. */
type Readable = Partial<Record<LabelWords, { in: string; from: number; to: number; wideOnly?: true } | { in: string; from: number; to: number }[]>>;

/** Completes the labels of a story. */
const labelled = (readable: Readable): Record<string, StoryLabel<string, string>> =>
  Object.fromEntries(
    Object.entries(readable).map(([id, when]) => {
      const wideOnly = !Array.isArray(when) && when.wideOnly;
      return [id, { ...PLACES[id as LabelWords], when, ...(wideOnly && { wideOnly }) }];
    }),
  );

/** Glass that lets the eye into the depth. */
const DEEP: StoryStep['layers'] = { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' };
/** The view from the left, a little from the front. */
const SIDE = { azimuth: 78, elevation: 12, drift: 2, width: 2.4, height: 1.85, layers: DEEP, network: 0.12, narrow: { width: 2.05 } } satisfies StoryStep;
/** Closer to the parts in the middle of the brain. */
const CLOSE = { ...SIDE, look: [0.1, -0.05, 0.08], azimuth: 84, width: 1.8, height: 1.35, narrow: { width: 1.5 } } satisfies StoryStep;
/** With room for the beginning of the spinal cord. */
const STEM = { ...SIDE, look: [0, -0.26, 0], azimuth: 72, elevation: 6, height: 2.45, cord: true, narrow: { width: 1.9, height: 2.5 } } satisfies StoryStep;

interface Told {
  steps: Record<Step, StoryStep>;
  cues: readonly Cue<Step, string>[];
  labels: Readable;
}

const near = { side: 'left' as const };
/** For a lobe: only what lies on the surface, or the far side shines through. */
const lobe = { side: 'left' as const, surface: true as const };
const BRAINSTEM = { light: ['midbrain', 'pons', 'medulla'] as const, tone: 'pons' as const };

const TOLD: Record<SituationId, Told> = {
  fear: {
    steps: { 1: { ...SIDE, look: [0.05, -0.03, 0.12], azimuth: 62 }, 2: { ...SIDE, azimuth: 88 }, 3: STEM, 4: { ...SIDE, look: [0.05, 0, 0.1], azimuth: 74, width: 2.2, height: 1.7 } },
    cues: [
      { light: 'spot:eye', ...near, in: '1', from: 0.18, to: 1 },
      { path: 'eye-in', in: '1', from: 0.2, to: 1, signals: { after: 0.4, every: 0.9 } },
      { light: 'thalamus', ...near, in: '1', from: 0.42, to: 1 },

      { light: 'thalamus', ...near, in: '2', from: 0.15, to: 0.62, level: 0.8 },
      { path: 'fear-short', in: '2', from: 0.17, to: 0.6, signals: { after: 0.3, every: 0.9 } },
      { path: ['to-visual-1', 'to-visual-2'], in: '2', from: 0.17, to: 0.62, signals: { after: 0.3, stagger: 0.15 } },
      { light: 'amygdala', ...near, in: '2', from: 0.24, to: 1, level: 0.9 },
      { light: 'occipital-lobe', ...lobe, in: '2', from: 0.34, to: 0.62, level: 0.7 },
      { path: 'fear-long-1', in: '2', from: 0.4, to: 0.8, signals: { after: 0.2 } },
      { path: 'fear-long-2', in: '2', from: 0.56, to: 1, signals: { after: 0.4, every: 1 } },

      { light: 'amygdala', ...near, in: '3', from: 0.15, to: 0.5 },
      { path: 'fear-body', in: '3', from: 0.17, to: 0.55, signals: { after: 0.2, every: 0.9 } },
      { light: 'hypothalamus', in: '3', from: 0.28, to: 0.8 },
      { path: 'fear-stem', in: '3', from: 0.34, to: 0.95, signals: { after: 0.2, every: 0.9 } },
      { ...BRAINSTEM, in: '3', from: 0.46, to: 1, level: 0.8 },
      { path: 'fear-down', in: '3', from: 0.5, to: 1, signals: { after: 0.4, every: 0.9 } },

      { light: 'amygdala', ...near, in: '4', from: 0.16, to: 1, level: 0.8 },
      { path: 'fear-place', in: '4', from: 0.18, to: 0.6, signals: { after: 0.3, every: 1 } },
      { light: 'hippocampus', ...near, in: '4', from: 0.16, to: 0.6, level: 0.8 },
      { light: 'prefrontal-cortex', ...lobe, in: '4', from: 0.4, to: 1, level: 0.8 },
      { path: ['fear-front', 'fear-back'], in: '4', from: 0.42, to: 1, signals: { after: 0.4, every: 1.4, stagger: 0.6 } },
    ],
    labels: {
      eye: { in: '1', from: 0.2, to: 1 },
      thalamus: [{ in: '1', from: 0.46, to: 1 }, { in: '2', from: 0.15, to: 0.38 }],
      amygdala: [{ in: '2', from: 0.28, to: 1 }, { in: '3', from: 0.17, to: 0.42 }, { in: '4', from: 0.62, to: 1 }],
      occipital: { in: '2', from: 0.4, to: 0.66 },
      hypothalamus: { in: '3', from: 0.36, to: 0.68 },
      brainstem: { in: '3', from: 0.7, to: 1 },
      hippocampus: { in: '4', from: 0.18, to: 0.58 },
      prefrontal: { in: '4', from: 0.44, to: 1 },
    },
  },
  read: {
    steps: { 1: { ...SIDE, look: [0.05, -0.03, 0.1], azimuth: 72, narrow: { width: 2.25 } }, 2: { ...SIDE, look: [0.1, 0, -0.1], azimuth: 108, width: 2.2, height: 1.7 }, 3: { ...SIDE, azimuth: 86, width: 2.2, height: 1.7 }, 4: { ...SIDE, azimuth: 112, elevation: 4 } },
    cues: [
      { light: 'spot:eye', ...near, in: '1', from: 0.16, to: 0.72 },
      { path: 'eye-in', in: '1', from: 0.17, to: 0.7, signals: { after: 0.3, every: 0.9 } },
      { light: 'thalamus', ...near, in: '1', from: 0.36, to: 0.72, level: 0.8 },
      { path: ['to-visual-1', 'to-visual-2'], in: '1', from: 0.4, to: 1, signals: { after: 0.3, every: 0.9, stagger: 0.2 } },
      { light: 'occipital-lobe', ...lobe, in: '1', from: 0.6, to: 1 },

      { light: 'occipital-lobe', ...lobe, in: '2', from: 0.16, to: 1, level: 0.5 },
      { path: ['read-word', 'read-top'], in: '2', from: 0.18, to: 0.85, signals: { after: 0.3, every: 1.2, stagger: 0.3 } },
      { light: 'spot:words', ...near, in: '2', from: 0.34, to: 1 },
      { light: 'spot:parietal', ...near, in: '2', from: 0.46, to: 1, level: 0.8 },

      { light: 'spot:wernicke', ...near, in: '3', from: 0.16, to: 1 },
      { path: ['read-over-1', 'read-over-2'], in: '3', from: 0.18, to: 1, signals: { after: 0.4, every: 1.3, stagger: 0.3 } },
      { light: 'spot:broca', ...near, in: '3', from: 0.36, to: 1 },
      { path: 'read-under', in: '3', from: 0.48, to: 1, signals: { after: 0.4, every: 1.3 } },
      { light: 'spot:temporal', ...near, in: '3', from: 0.56, to: 1, level: 0.8 },

      { light: 'cerebellum', surface: true, in: '4', from: 0.18, to: 1 },
      { path: 'read-small', in: '4', from: 0.24, to: 1, signals: { after: 0.3, every: 1 } },
    ],
    labels: {
      eye: { in: '1', from: 0.18, to: 0.6 },
      thalamus: { in: '1', from: 0.38, to: 0.66 },
      occipital: [{ in: '1', from: 0.66, to: 1 }, { in: '2', from: 0.18, to: 0.36 }],
      words: [{ in: '2', from: 0.4, to: 1 }],
      parietal: { in: '2', from: 0.52, to: 1 },
      temporal: { in: '3', from: 0.6, to: 1 },
      language: { in: '3', from: 0.4, to: 1 },
      cerebellum: { in: '4', from: 0.22, to: 1 },
    },
  },
  sleep: {
    steps: {
      1: { ...CLOSE, look: [0.05, -0.16, 0.02], azimuth: 76, elevation: 6, width: 2, height: 1.5 },
      2: { ...SIDE, azimuth: 82, layers: { 'white-matter': 'hidden', deep: 'hidden' }, network: 0.06 },
      3: { ...SIDE, azimuth: 90 },
      4: { ...SIDE, azimuth: 78 },
    },
    cues: [
      { ...BRAINSTEM, in: '1', from: 0.16, to: 0.62, level: 0.8 },
      { light: 'hypothalamus', in: '1', from: 0.3, to: 1 },
      { path: ['sleep-hush-1', 'sleep-hush-2'], in: '1', from: 0.36, to: 1, signals: { after: 0.4, every: 1, stagger: 0.3 } },
      { ...BRAINSTEM, in: '1', from: 0.5, to: 1, level: 0.25 },

      // All four lobes together, three times.
      ...[0.16, 0.44, 0.72].flatMap((from) => [
        { light: ['frontal-lobe', 'parietal-lobe', 'temporal-lobe', 'occipital-lobe'] as const, ...lobe, in: '2' as const, from, to: from + 0.28, level: 0.55 },
      ]),

      { light: 'hippocampus', ...near, in: '3', from: 0.16, to: 1 },
      { path: ['sleep-replay-1', 'sleep-replay-2', 'sleep-replay-3'], in: '3', from: 0.24, to: 1, signals: { after: 0.4, every: 1.4, stagger: 0.25 } },
      { light: ['frontal-lobe', 'parietal-lobe', 'occipital-lobe'], ...lobe, in: '3', from: 0.46, to: 1, level: 0.4 },

      { ...BRAINSTEM, in: '4', from: 0.16, to: 0.6, level: 0.9 },
      { path: 'sleep-dream', in: '4', from: 0.2, to: 0.8, signals: { after: 0.3, every: 0.8 } },
      { light: 'thalamus', ...near, in: '4', from: 0.32, to: 1 },
      { path: ['sleep-lively-1', 'sleep-lively-2', 'to-visual-1'], in: '4', from: 0.42, to: 1, signals: { after: 0.2, every: 0.8, stagger: 0.2 } },
      { light: ['frontal-lobe', 'parietal-lobe', 'occipital-lobe'], ...lobe, in: '4', from: 0.52, to: 1, level: 0.5 },
    ],
    labels: {
      brainstem: [{ in: '1', from: 0.18, to: 0.46 }, { in: '4', from: 0.18, to: 0.46 }],
      hypothalamus: { in: '1', from: 0.5, to: 1 },
      hippocampus: { in: '3', from: 0.18, to: 1 },
      thalamus: { in: '4', from: 0.36, to: 1 },
    },
  },
  remember: {
    steps: { 1: { ...SIDE, azimuth: 82, elevation: 8 }, 2: { ...CLOSE, look: [0.2, -0.05, 0.02], azimuth: 86 }, 3: { ...SIDE, azimuth: 100 }, 4: { ...SIDE, look: [0.05, 0, 0.12], azimuth: 74, width: 2.2, height: 1.7 } },
    cues: [
      { ...BRAINSTEM, in: '1', from: 0.16, to: 0.5, level: 0.5 },
      { path: 'hear-in', in: '1', from: 0.17, to: 1, signals: { after: 0.2, every: 1 } },
      { light: 'thalamus', ...near, in: '1', from: 0.34, to: 1, level: 0.8 },
      { light: 'spot:hearing', ...near, in: '1', from: 0.5, to: 1 },

      { light: 'spot:hearing', ...near, in: '2', from: 0.17, to: 1, level: 0.8 },
      { path: 'recall-cue', in: '2', from: 0.18, to: 1, signals: { after: 0.4, every: 0.9 } },
      { light: 'hippocampus', ...near, in: '2', from: 0.32, to: 1 },

      { light: 'hippocampus', ...near, in: '3', from: 0.16, to: 0.5, level: 0.9 },
      { light: 'hippocampus', ...near, in: '3', from: 0.16, to: 1, level: 0.35 },
      { path: ['recall-see', 'recall-hear', 'recall-feel'], in: '3', from: 0.2, to: 1, signals: { after: 0.3, every: 1.4, stagger: 0.4 } },
      { light: 'occipital-lobe', ...lobe, in: '3', from: 0.36, to: 1, level: 0.7 },
      { light: 'spot:temporal', ...near, in: '3', from: 0.46, to: 1, level: 0.8 },
      { light: 'amygdala', ...near, in: '3', from: 0.54, to: 1, level: 0.8 },

      { light: 'prefrontal-cortex', ...lobe, in: '4', from: 0.17, to: 1, level: 0.8 },
      { path: ['recall-ask', 'recall-answer'], in: '4', from: 0.2, to: 1, signals: { after: 0.3, every: 1.5, stagger: 0.75 } },
      { light: 'hippocampus', ...near, in: '4', from: 0.32, to: 1 },
    ],
    labels: {
      brainstem: { in: '1', from: 0.18, to: 0.42 },
      thalamus: { in: '1', from: 0.36, to: 0.64 },
      hearing: [{ in: '1', from: 0.56, to: 1 }, { in: '2', from: 0.19, to: 0.4 }],
      hippocampus: [{ in: '2', from: 0.44, to: 1 }, { in: '3', from: 0.18, to: 0.42 }, { in: '4', from: 0.4, to: 1 }],
      occipital: { in: '3', from: 0.44, to: 1 },
      amygdala: { in: '3', from: 0.6, to: 1 },
      prefrontal: { in: '4', from: 0.2, to: 1 },
    },
  },
  play: {
    steps: { 1: { ...SIDE, azimuth: 92, elevation: 18 }, 2: { ...STEM, azimuth: 58 }, 3: { ...SIDE, look: [0, 0, -0.08], azimuth: 128, elevation: 8 }, 4: { ...SIDE, azimuth: 86, elevation: 32 } },
    cues: [
      { light: 'occipital-lobe', ...lobe, in: '1', from: 0.16, to: 0.5, level: 0.8 },
      { path: 'play-notes', in: '1', from: 0.18, to: 0.72, signals: { after: 0.3, every: 0.9 } },
      { light: 'spot:premotor', ...near, in: '1', from: 0.38, to: 1 },
      { path: 'play-choose', in: '1', from: 0.46, to: 0.9, signals: { after: 0.2, every: 0.8 } },
      { light: 'basal-ganglia', ...near, in: '1', from: 0.54, to: 1, level: 0.9 },
      { path: 'play-release', in: '1', from: 0.58, to: 1, signals: { after: 0.3, every: 0.8, speed: 0.9 } },

      { light: 'motor-cortex', ...lobe, in: '2', from: 0.16, to: 1 },
      { path: 'play-hand', in: '2', from: 0.18, to: 1, signals: { after: 0.3, every: 1.2 } },
      { ...BRAINSTEM, in: '2', from: 0.36, to: 1, level: 0.45 },

      { light: 'motor-cortex', ...lobe, in: '3', from: 0.16, to: 1, level: 0.8 },
      { path: 'play-copy', in: '3', from: 0.17, to: 0.7, signals: { after: 0.2, every: 0.9 } },
      { light: 'cerebellum', side: 'right', surface: true, in: '3', from: 0.36, to: 1 },
      { path: 'play-tune', in: '3', from: 0.46, to: 1, signals: { after: 0.3, every: 0.8 } },
      { light: 'thalamus', ...near, in: '3', from: 0.58, to: 1, level: 0.7 },

      { light: 'spot:hearing', ...near, in: '4', from: 0.16, to: 1 },
      { path: 'play-listen', in: '4', from: 0.22, to: 1, signals: { after: 0.4, every: 1 } },
      { path: 'play-touch', in: '4', from: 0.36, to: 1, signals: { after: 0.2, every: 1 } },
      { light: 'spot:sensory-hand', ...near, in: '4', from: 0.5, to: 1, level: 0.9 },
      { light: 'spot:premotor', ...near, in: '4', from: 0.36, to: 1, level: 0.7 },
    ],
    labels: {
      occipital: { in: '1', from: 0.18, to: 0.42 },
      premotor: { in: '1', from: 0.44, to: 1 },
      basalGanglia: { in: '1', from: 0.62, to: 1 },
      motor: [{ in: '2', from: 0.18, to: 1 }, { in: '3', from: 0.18, to: 0.5 }],
      brainstem: { in: '2', from: 0.42, to: 1 },
      thalamus: { in: '3', from: 0.62, to: 1 },
      hearing: { in: '4', from: 0.2, to: 1 },
      sensory: { in: '4', from: 0.54, to: 1 },
    },
  },
};

/** A story ready to play, with the words of each step. */
export interface Tale {
  id: string;
  phases: readonly { id: string; seconds: number }[];
  story: BrainStory;
  play: BrainPlay;
}

/** Completes a story and prepares it for playing. */
function tell(id: string, phases: Tale['phases'], { steps, cues, labels }: { steps: Record<string, StoryStep>; cues: readonly AnyCue[]; labels: Record<string, StoryLabel<string, string>> }): Tale {
  const story: BrainStory = { points: OWN_POINTS, paths: PATHS, steps, cues, labels };
  return { id, phases, story, play: playStory({ phases }, story) };
}

/** Tells one situation step by step. */
export function tellSteps(index: number): Tale {
  const situation = SITUATIONS[index]!;
  const { steps, cues, labels } = TOLD[situation.id];
  return tell(situation.id, situation.steps.map(({ seconds }, step) => ({ id: String(step + 1), seconds })), { steps, cues, labels: labelled(labels) });
}

/** What lights up for a part as a whole. */
const WHOLE: Record<PartId, { light: AnyCue extends infer C ? Extract<C, { light: unknown }>['light'] : never; tone?: 'pons'; side?: 'left'; surface?: true }> = {
  frontal: { light: 'frontal-lobe', ...lobe },
  parietal: { light: 'parietal-lobe', ...lobe },
  temporal: { light: 'temporal-lobe', ...lobe },
  occipital: { light: 'occipital-lobe', ...lobe },
  thalamus: { light: 'thalamus' },
  hypothalamus: { light: 'hypothalamus' },
  hippocampus: { light: 'hippocampus', ...near },
  amygdala: { light: 'amygdala', ...near },
  basalGanglia: { light: 'basal-ganglia', ...near },
  cerebellum: { light: 'cerebellum', surface: true },
  brainstem: BRAINSTEM,
};

/** Seconds before the first part of a comparison lights up, between two parts, and after the last one. */
const TURNS = { before: 1.6, each: 1.5, after: 2.6 } as const;

/** Compares two situations: what only one of them names, then what both do, part by part. */
export function tellComparison(first: number, second: number): Tale {
  const steps = compareSteps(SITUATIONS[first]!, SITUATIONS[second]!);
  const cues: AnyCue[] = [];
  const labels: Record<string, StoryLabel<string, string>> = {};
  const phases = steps.map(({ kind, parts }) => {
    const seconds = Math.max(6.5, TURNS.before + TURNS.each * parts.length + TURNS.after);
    parts.forEach((part, turn) => {
      const from = (TURNS.before + TURNS.each * turn) / seconds;
      // In its turn a part is bright; then it stays as a glimmer, so that the whole set can be seen in the end.
      cues.push({ ...WHOLE[part], in: kind, from, to: Math.min(1, from + (TURNS.each + 1.1) / seconds), level: 0.85 }, { ...WHOLE[part], in: kind, from, to: 1, level: 0.4 });
      const when = { in: kind, from: from + 0.2 / seconds, to: turn === parts.length - 1 ? 1 : from + (TURNS.each + 0.9) / seconds };
      const earlier = labels[part]?.when as (typeof when)[] | undefined;
      labels[part] = { ...PLACES[part], when: [...(earlier ?? []), when] };
    });
    return { id: kind, seconds };
  });
  const views = Object.fromEntries(steps.map(({ kind }, index) => [kind, { ...SIDE, azimuth: 80 + index * 8 }]));
  return tell(`${SITUATIONS[first]!.id}-${SITUATIONS[second]!.id}`, phases, { steps: views, cues, labels });
}

/** The lines that a part uses in a situation. */
const LINKS: Record<SituationId, Partial<Record<PartId, readonly string[]>>> = {
  fear: {
    frontal: ['fear-front', 'fear-back'], occipital: ['to-visual-1', 'to-visual-2', 'fear-long-1'], temporal: ['fear-long-1', 'fear-long-2'], thalamus: ['eye-in', 'fear-short', 'to-visual-1'],
    hypothalamus: ['fear-body', 'fear-stem'], hippocampus: ['fear-place'], amygdala: ['fear-short', 'fear-long-1', 'fear-long-2', 'fear-body'], brainstem: ['fear-stem', 'fear-down'],
  },
  read: {
    frontal: ['read-over-1', 'read-over-2', 'read-under'], parietal: ['read-top'], temporal: ['read-word', 'read-sound', 'read-over-1'], occipital: ['to-visual-1', 'read-word', 'read-top'],
    thalamus: ['eye-in', 'to-visual-1', 'to-visual-2'], cerebellum: ['read-small'],
  },
  sleep: {
    frontal: ['sleep-replay-1', 'sleep-lively-1'], parietal: ['sleep-replay-2', 'sleep-lively-2'], temporal: [], occipital: ['sleep-replay-3', 'to-visual-1'], thalamus: ['sleep-dream', 'sleep-lively-1', 'sleep-lively-2'],
    hypothalamus: ['sleep-hush-1', 'sleep-hush-2'], hippocampus: ['sleep-replay-1', 'sleep-replay-2', 'sleep-replay-3'], brainstem: ['sleep-hush-1', 'sleep-hush-2', 'sleep-dream'],
  },
  remember: {
    frontal: ['recall-ask', 'recall-answer'], temporal: ['hear-in', 'recall-cue', 'recall-hear'], occipital: ['recall-see'], thalamus: ['hear-in'],
    hippocampus: ['recall-cue', 'recall-see', 'recall-feel'], amygdala: ['recall-feel'], brainstem: ['hear-in'],
  },
  play: {
    frontal: ['play-choose', 'play-release', 'play-hand'], parietal: ['play-touch'], temporal: ['play-listen'], occipital: ['to-visual-1', 'play-notes'], thalamus: ['play-release', 'play-tune'],
    basalGanglia: ['play-choose', 'play-release'], cerebellum: ['play-copy', 'play-tune'], brainstem: ['play-hand', 'play-copy'],
  },
};
/** Seconds for each situation while one part is followed. */
const STOP = 8;

/** Follows one part through all situations that name it. */
export function tellPart(part: PartId): Tale {
  const stops = followSteps(part).map(({ situation }) => SITUATIONS[situation]!);
  const phases = stops.map(({ id }) => ({ id, seconds: STOP }));
  const labels: Record<string, StoryLabel<string, string>> = { [part]: { ...PLACES[part], when: phases.map(({ id }) => ({ in: id, from: 0.2, to: 1 })) } };
  const cues = stops.flatMap(({ id }): AnyCue[] => {
    const lines = LINKS[id][part] ?? [];
    return [
      { ...WHOLE[part], in: id, from: 0.18, to: 1 },
      ...(lines.length > 0 ? [{ path: lines, in: id, from: 0.24, to: 1, signals: { after: 0.4, every: 1.4, stagger: 0.25 } }] : []),
    ];
  });
  const views = Object.fromEntries(stops.map(({ id }, index) => [id, { ...SIDE, azimuth: 84 + (index % 2) * 14 }]));
  return tell(`follow-${part}`, phases, { steps: views, cues, labels });
}

/** Everything that the visitor can choose, for the tests and for the stage, which prepares all lights once. */
export function everyTale(): Tale[] {
  const all: readonly Situation[] = SITUATIONS;
  const pairs = all.flatMap((_first, first) => all.flatMap((_second, second) => (first === second ? [] : [tellComparison(first, second)])));
  return [...all.map((_situation, index) => tellSteps(index)), ...pairs, ...PART_IDS.filter((part) => all.some((situation) => partsOf(situation).includes(part))).map(tellPart)];
}
