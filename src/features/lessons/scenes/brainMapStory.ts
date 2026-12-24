/**
 * What happens on the 3D brain in the scene "A map of the brain". The words are in src/data/lessons/scenes/brain-map.ts.
 */
import { brainMap } from '../../../data/lessons/index.ts';
import type { Place } from '../brain3d/points.ts';
import { defineStory, strands } from '../brain3d/story.ts';

const mirror = ([x, y, z]: Place): Place => [-x, y, z];

interface Stop { at: Place; spread: Place }
/** Turns a bundle to the other half. */
const mirrored = (stops: readonly Stop[]): Stop[] => stops.map(({ at, spread }) => ({ at: mirror(at), spread: mirror(spread) }));
/** Lets a bundle that is given up to the middle go on to the same place in the other half. */
const acrossFrom = (stops: readonly Stop[]): Stop[] => [...stops, ...stops.toReversed().map(({ at, spread }) => ({ at: mirror(at), spread: [-spread[0], spread[1], spread[2]] as Place }))];

/** From one half to the other. All of them bend through the corpus callosum. */
const across = {
  ...strands('across-front', 4, acrossFrom([{ at: [0.36, 0.36, 0.64], spread: [-0.04, 0.06, 0.12] }, { at: [0.13, 0.25, 0.4], spread: [0, 0, 0.03] }])),
  ...strands('across-top', 4, acrossFrom([{ at: [0.4, 0.6, 0.02], spread: [0.03, 0, 0.17] }, { at: [0.14, 0.3, 0.08], spread: [0, 0, 0.06] }])),
  ...strands('across-rear', 4, acrossFrom([{ at: [0.42, 0.34, -0.6], spread: [-0.04, 0.14, 0.08] }, { at: [0.13, 0.2, -0.26], spread: [0, 0.02, 0.02] }])),
};
const LONG: Stop[] = [
  { at: [0.36, 0.06, -0.84], spread: [0.03, 0.09, 0] }, { at: [0.43, 0.16, -0.3], spread: [0.02, 0.045, 0] },
  { at: [0.43, 0.22, 0.22], spread: [0.02, 0.045, 0] }, { at: [0.38, 0.32, 0.64], spread: [0.02, 0.1, 0] },
];
/** Within one half. */
const within = {
  ...strands('within-long', 4, LONG),
  ...strands('within-right', 3, mirrored(LONG)),
  ...strands('within-low', 3, [{ at: [0.4, -0.02, -0.8], spread: [0.03, 0.05, 0] }, { at: [0.5, -0.12, -0.4], spread: [0.02, 0.02, 0] }, { at: [0.62, -0.16, 0.06], spread: [0.01, 0.07, 0.05] }]),
  ...strands('within-top', 3, [{ at: [0.44, 0.5, -0.46], spread: [0.05, 0.03, 0.08] }, { at: [0.36, 0.42, -0.06], spread: [0.03, 0, 0] }, { at: [0.38, 0.52, 0.34], spread: [0.05, 0.02, 0.06] }]),
};
const FAN: Stop[] = [
  { at: [0.4, 0.58, 0], spread: [-0.02, -0.04, 0.38] }, { at: [0.25, 0.18, 0], spread: [0, 0, 0.09] },
  { at: [0.09, -0.12, 0.02], spread: [0, 0, 0.02] }, { at: [0.06, -0.38, -0.03], spread: [0, 0, 0.03] }, { at: [0.045, -0.62, -0.16], spread: [0, 0, 0.015] },
];
/** Between the cortex and what lies below it. */
const down = { ...strands('down-left', 5, FAN), ...strands('down-right', 5, mirrored(FAN)) };
/** What happens while a film is on. */
const film = {
  ...strands('film-in', 2, [{ at: [0.13, 0.05, -0.05], spread: [0.02, 0.02, 0] }, { at: [0.3, 0.12, -0.45], spread: [0.02, 0.03, 0] }, { at: [0.12, -0.03, -0.9], spread: [0.03, 0.04, 0] }]),
  ...strands('film-what', 2, [{ at: [0.12, -0.05, -0.9], spread: [0.02, 0.03, 0] }, { at: [0.5, -0.13, -0.5], spread: [0, 0.02, 0] }, { at: [0.7, -0.16, 0], spread: [0, 0.05, 0.05] }]),
  ...strands('film-where', 2, [{ at: [0.12, 0, -0.9], spread: [0.02, 0.03, 0] }, { at: [0.36, 0.24, -0.75], spread: [0.02, 0, 0] }, { at: [0.48, 0.46, -0.45], spread: [0, 0.03, 0.07] }]),
  ...strands('film-back', 2, [{ at: [0.1, -0.08, -0.88], spread: [0.02, 0.02, 0] }, { at: [0.22, -0.01, -0.45], spread: [0.02, 0.02, 0] }, { at: [0.13, 0.03, -0.08], spread: [0.01, 0.01, 0] }]),
};
/** Bundles that the step about white matter shows: few, so that each has a direction. Only some of the strands carry a signal. */
const SIGNALLING = ['within-long-1', 'down-left-2', 'within-low-2', 'within-long-3', 'down-left-4'];
const SILENT = ['within-long-2', 'within-long-4', 'within-low-1', 'within-low-3', 'down-left-1', 'down-left-3', 'down-left-5'];
/** Names of the strands of some bundles. */
const of = (paths: object, ...names: string[]) => Object.keys(paths).filter((id) => names.length === 0 || names.some((name) => id.startsWith(name)));

export const brainMapStory = defineStory(brainMap, {
  paths: {
    ...across, ...within, ...down, ...film,
    descending: { through: ['midbrain:left', 'pons:left', 'medulla:left', 'cord-top:left', 'cord-end:left'], fades: true },
    ascending: { through: ['cord-end:right', 'cord-top:right', 'medulla:right', 'pons:right', 'midbrain:right', 'thalamus:right'] },
  },
  cues: [
    // Only the near half: the far one would shine through the glass as a stain.
    { light: 'frontal-lobe', side: 'left', in: 'lobes', from: 0.17, to: 0.42 },
    { light: 'parietal-lobe', side: 'left', in: 'lobes', from: 0.36, to: 0.61 },
    { light: 'temporal-lobe', side: 'left', in: 'lobes', from: 0.55, to: 0.8 },
    { light: 'occipital-lobe', side: 'left', in: 'lobes', from: 0.74, to: 1 },

    { light: 'mesh:white-matter', in: 'white-matter', surface: true, from: 0.27, to: 1, level: 0.3 },
    { path: SILENT, in: 'white-matter', from: 0.2, to: 1, level: 0.7 },
    { path: SIGNALLING, in: 'white-matter', from: 0.2, to: 1, level: 0.7, signals: { after: 0.4, stagger: 0.22 } },

    { path: of(across), in: 'links', from: 0.13, to: 0.5, signals: { after: 0.4, stagger: 0.03 } },
    { light: 'corpus-callosum', in: 'links', from: 0.16, to: 0.45 },
    { path: of(within), in: 'links', from: 0.42, to: 0.77, signals: { after: 0.4, stagger: 0.03 } },
    { path: of(down), in: 'links', from: 0.69, to: 1, signals: { after: 0.3, stagger: 0.03 } },

    { light: 'thalamus', in: 'deep', from: 0.23, to: 0.55 },
    { light: 'hippocampus', in: 'deep', from: 0.45, to: 0.78 },
    { light: 'basal-ganglia', in: 'deep', from: 0.68, to: 1 },

    { light: ['midbrain', 'pons', 'medulla'], tone: 'pons', in: 'brainstem', from: 0.22, to: 0.72 },
    { path: ['descending', 'ascending'], in: 'brainstem', from: 0.24, to: 1, signals: { after: 0.3, stagger: 0.7 } },
    { light: 'spinal-cord', in: 'brainstem', from: 0.4, to: 0.9, level: 0.4 },
    { light: 'cerebellum', surface: true, in: 'brainstem', from: 0.6, to: 1 },

    // One after the other: what has had its turn stays as a glimmer.
    { light: 'thalamus', in: 'together', from: 0.22, to: 0.52 },
    { light: 'thalamus', in: 'together', from: 0.22, to: 0.76, level: 0.3 },
    { path: of(film, 'film-in'), in: 'together', from: 0.22, to: 0.72, signals: { after: 0.2 } },
    { light: 'occipital-lobe', side: 'left', surface: true, in: 'together', from: 0.4, to: 0.72, level: 0.8 },
    { light: 'occipital-lobe', side: 'left', surface: true, in: 'together', from: 0.4, to: 1, level: 0.2 },
    { path: of(film, 'film-what', 'film-where', 'film-back'), in: 'together', from: 0.46, to: 1, signals: { after: 0.4, stagger: 0.05 } },
    { light: ['temporal-lobe', 'parietal-lobe'], side: 'left', surface: true, in: 'together', from: 0.64, to: 1, level: 0.7 },
  ],
  steps: {
    lobes: { azimuth: 58, elevation: 14, drift: 4.4, width: 2.3, height: 1.86, layers: { cortex: 'dense', 'white-matter': 'hidden', deep: 'hidden' }, network: 0.1, narrow: { width: 2.05 } },
    'white-matter': { azimuth: 82, elevation: 18, drift: 2.5, width: 2.3, height: 1.8, layers: { cortex: 'trace', 'white-matter': 'faint', deep: 'hidden', 'brainstem-cerebellum': 'faint' }, network: 0, narrow: { width: 2.05 } },
    links: { look: [0, -0.02, -0.1], azimuth: 158, elevation: 36, drift: 1.5, width: 2.3, height: 1.86, layers: { cortex: 'trace', 'white-matter': 'hidden', deep: 'hidden', 'brainstem-cerebellum': 'faint' }, network: 0, flat: 'back', narrow: { width: 1.9 } },
    deep: { look: [0, -0.02, 0.05], azimuth: 112, elevation: 20, drift: 2.4, width: 1.75, height: 1.3, layers: { cortex: 'trace', 'white-matter': 'hidden', 'brainstem-cerebellum': 'faint' }, network: 0.1, narrow: { width: 1.5 } },
    brainstem: { look: [0, -0.46, -0.12], azimuth: 62, elevation: 3, drift: -2, width: 2.1, height: 1.75, layers: { cortex: 'trace', 'white-matter': 'hidden', deep: 'hidden' }, network: 0.06, cord: true, narrow: { width: 1.8 } },
    together: { azimuth: 98, elevation: 16, drift: -2, width: 2.3, height: 1.8, layers: { 'white-matter': 'hidden', deep: 'hidden' }, network: 0.08, narrow: { width: 2.05 } },
  },
  labels: {
    frontal: { at: 'frontal:left', side: 'above', when: { in: 'lobes', from: 0.19, to: 0.42 } },
    parietal: { at: 'parietal:left', side: 'above', when: { in: 'lobes', from: 0.38, to: 0.61 } },
    temporal: { at: 'temporal:left', side: 'below', when: { in: 'lobes', from: 0.57, to: 0.8 } },
    occipital: { at: [0.5, -0.08, -0.8], side: 'above', when: { in: 'lobes', from: 0.76, to: 1 } },
    whiteMatter: { at: [0.5, 0.35, -0.2], side: 'above', when: { in: 'white-matter', from: 0.3, to: 1 } },
    leftHalf: { at: [0.46, 0.46, -0.45], side: 'above', wideOnly: true, when: { in: 'links', from: 0.2, to: 0.46 } },
    rightHalf: { at: [-0.46, 0.46, -0.45], side: 'above', wideOnly: true, when: { in: 'links', from: 0.2, to: 0.46 } },
    callosum: { at: [0, 0.29, -0.1], side: 'above', when: { in: 'links', from: 0.2, to: 0.46 } },
    within: { at: [0.43, 0.2, 0], side: 'above', when: { in: 'links', from: 0.48, to: 0.74 } },
    below: { at: [0.25, 0.18, 0], side: 'above', when: { in: 'links', from: 0.74, to: 1 } },
    thalamus: { at: 'thalamus:left', side: 'above', when: { in: 'deep', from: 0.26, to: 0.55 } },
    hippocampus: { at: 'hippocampus:left', side: 'below', when: { in: 'deep', from: 0.48, to: 0.78 } },
    basalGanglia: { at: 'basal-ganglia:left', side: 'above', when: { in: 'deep', from: 0.7, to: 1 } },
    brainstem: { at: 'pons:left', side: 'above', when: { in: 'brainstem', from: 0.26, to: 0.72 } },
    spinalCord: { at: [0, -0.86, -0.18], side: 'below', when: { in: 'brainstem', from: 0.4, to: 1 } },
    cerebellum: { at: 'cerebellum:left', side: 'above', when: { in: 'brainstem', from: 0.64, to: 1 } },
  },
});
