/**
 * What happens on the 3D brain in the scene "Chemical messengers". The words are in src/data/lessons/scenes/neurotransmitters.ts.
 */
import { neurotransmitters } from '../../../data/lessons/index.ts';
import type { Place } from '../brain3d/points.ts';
import { defineStory, strands, type StoryPath } from '../brain3d/story.ts';
import { mirrored, named, type Stop } from './bundles.ts';
import { NeurotransmittersInset } from './NeurotransmittersInset.tsx';

/** Short links between neighbours in the cortex: [from, to]. Each one bulges a little outwards. */
const EXCITE: readonly (readonly [Place, Place])[] = [
  [[0.36, 0.3, 0.78], [0.42, 0.5, 0.46]],
  [[0.45, 0.6, 0.2], [0.46, 0.62, -0.18]],
  [[0.5, 0.42, -0.5], [0.4, 0.14, -0.78]],
  [[0.68, -0.12, -0.2], [0.68, -0.2, 0.2]],
  [[0.52, 0.12, 0.44], [0.6, 0.3, 0.12]],
];
const INHIBIT: readonly (readonly [Place, Place])[] = [
  [[0.5, 0.42, 0.32], [0.42, 0.24, 0.62]],
  [[0.6, 0.3, -0.1], [0.56, 0.4, -0.4]],
  [[0.62, 0, -0.44], [0.42, -0.02, -0.74]],
  [[0.3, 0.66, -0.34], [0.32, 0.68, 0]],
];
/** Turns such pairs into lines. */
const links = (name: string, kind: 'excite' | 'inhibit', pairs: typeof EXCITE): Record<string, StoryPath<never>> =>
  Object.fromEntries(pairs.map(([from, to], index) => {
    const middle = from.map((value, axis) => ((value + to[axis]!) / 2) * 1.14) as unknown as Place;
    return [`${name}-${index + 1}`, { through: [from, middle, to], kind }];
  }));

const FAR = { kind: 'modulate' } as const;
const TO_BASAL_GANGLIA: Stop[] = [{ at: [0.1, -0.09, 0.05], spread: [0, 0, 0] }, { at: [0.2, -0.03, 0.08], spread: [0.02, 0.01, 0.05] }, { at: [0.26, 0.08, 0.2], spread: [0.02, 0.05, 0.12] }];
const TO_PREFRONTAL: Stop[] = [{ at: [0.03, -0.11, 0.06], spread: [0, 0, 0] }, { at: [0.12, -0.04, 0.4], spread: [0.02, 0.03, 0] }, { at: [0.28, 0.24, 0.74], spread: [0.06, 0.15, -0.02] }];
/** The upper groups send their axons up into the brain, the lower ones down the spinal cord. */
const SEROTONIN: readonly (readonly Place[])[] = [
  [[0, -0.16, -0.13], [0.1, 0.06, 0.2], [0.28, 0.32, 0.72]],
  [[0, -0.16, -0.13], [0.14, 0.24, 0.08], [0.36, 0.6, 0.16]],
  [[0, -0.16, -0.13], [0.16, 0.2, -0.22], [0.4, 0.5, -0.44]],
  [[0, -0.16, -0.13], [0.18, 0.02, -0.42], [0.26, 0.04, -0.82]],
  [[0, -0.16, -0.13], [0.3, -0.1, -0.06], [0.62, -0.14, 0.06]],
];
const NORADRENALINE: readonly (readonly Place[])[] = [
  [[0.05, -0.3, -0.19], [0.06, 0, -0.1], [0.14, 0.2, 0.36], [0.3, 0.26, 0.76]],
  [[0.05, -0.3, -0.19], [0.06, 0, -0.14], [0.18, 0.34, 0.06], [0.38, 0.6, 0.2]],
  [[0.05, -0.3, -0.19], [0.06, 0, -0.18], [0.18, 0.32, -0.2], [0.36, 0.62, -0.26]],
  [[0.05, -0.3, -0.19], [0.08, -0.02, -0.26], [0.2, 0.12, -0.5], [0.36, 0.22, -0.76]],
  [[0.05, -0.3, -0.19], [0.14, -0.14, -0.14], [0.36, -0.12, -0.1], [0.64, -0.14, -0.04]],
  [[0.05, -0.3, -0.19], [0.18, -0.32, -0.32], [0.42, -0.42, -0.5]],
];
const ACETYLCHOLINE: readonly (readonly Place[])[] = [
  [[0.12, -0.1, 0.27], [0.2, 0.02, 0.52], [0.34, 0.22, 0.76]],
  [[0.12, -0.1, 0.27], [0.24, 0.24, 0.36], [0.4, 0.54, 0.34]],
  [[0.12, -0.1, 0.27], [0.24, 0.32, 0.06], [0.42, 0.6, -0.14]],
  [[0.12, -0.1, 0.27], [0.28, 0.14, -0.2], [0.44, 0.42, -0.54]],
  [[0.12, -0.1, 0.27], [0.34, -0.1, 0.24], [0.64, -0.16, 0.14]],
];
/** Turns lists of places into dotted lines, one on each side of the brain. */
const spreading = (name: string, courses: readonly (readonly Place[])[]) => {
  const stops = courses.map((course) => course.map((at): Stop => ({ at, spread: [0, 0, 0] })));
  return Object.assign({}, ...stops.flatMap((course, index) => [strands(`${name}-left-${index + 1}`, 1, course, FAR), strands(`${name}-right-${index + 1}`, 1, mirrored(course), FAR)])) as Record<string, StoryPath<never>>;
};

const near = { ...links('excite', 'excite', EXCITE), ...links('inhibit', 'inhibit', INHIBIT) };
const dopamine = {
  ...strands('dopamine-left', 4, TO_BASAL_GANGLIA, FAR),
  ...strands('dopamine-right', 2, mirrored(TO_BASAL_GANGLIA), FAR),
  ...strands('dopamine-front', 3, TO_PREFRONTAL, FAR),
};
const serotonin = {
  ...Object.fromEntries(Object.entries(spreading('serotonin', SEROTONIN)).filter(([id]) => !/right-[45]/.test(id))),
  'serotonin-down-1': { through: [[0, -0.57, -0.17], [0.015, -0.9, -0.18], [0.02, -1.42, -0.2]], ...FAR, fades: true },
} as const;
const noradrenaline = Object.fromEntries(Object.entries(spreading('noradrenaline', NORADRENALINE)).filter(([id]) => !/right-[456]/.test(id)));
const acetylcholine = Object.fromEntries(Object.entries(spreading('acetylcholine', ACETYLCHOLINE)).filter(([id]) => !/right-[45]/.test(id)));

export const neurotransmittersStory = defineStory(neurotransmitters, {
  paths: { ...near, ...dopamine, ...serotonin, ...noradrenaline, ...acetylcholine },
  cues: [
    { path: named(near), in: 'everywhere', from: 0.2, to: 1, signals: { after: 0.3, every: 1.7, stagger: 0.16 } },

    { light: ['spot:substantia-nigra', 'spot:ventral-tegmental'], in: 'dopamine', from: 0.2, to: 1 },
    { path: named(dopamine), in: 'dopamine', from: 0.28, to: 1, signals: { after: 0.4, every: 2, stagger: 0.05 } },
    { light: 'basal-ganglia', in: 'dopamine', from: 0.44, to: 1, level: 0.5 },
    { light: 'spot:prefrontal', in: 'dopamine', from: 0.52, to: 1, level: 0.55 },

    { light: ['spot:raphe-upper', 'spot:raphe-middle', 'spot:raphe-lower'], in: 'serotonin', from: 0.2, to: 1 },
    { path: named(serotonin), in: 'serotonin', from: 0.28, to: 1, signals: { after: 0.4, every: 1.7, stagger: 0.06 } },

    { light: 'spot:locus-coeruleus', in: 'noradrenaline', from: 0.2, to: 1 },
    { path: named(noradrenaline), in: 'noradrenaline', from: 0.28, to: 1, signals: { after: 0.4, every: 1.8, stagger: 0.05 } },

    { light: 'spot:basal-forebrain', in: 'acetylcholine', from: 0.2, to: 1 },
    { path: named(acetylcholine), in: 'acetylcholine', from: 0.28, to: 1, signals: { after: 0.4, every: 1.8, stagger: 0.05 } },

    // Muscles and heart get theirs from other neurons, so the basal forebrain stays dark here and signals run everywhere.
    { path: named(near), in: 'receptors', from: 0.22, to: 1, level: 0.35, signals: { after: 0.3, every: 2, stagger: 0.16 } },
  ],
  steps: {
    everywhere: { azimuth: 72, elevation: 16, drift: 2.4, width: 2.3, height: 1.8, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint' }, network: 0.3, narrow: { width: 2.05 } },
    dopamine: { look: [0, 0.02, 0.2], azimuth: 62, elevation: 14, drift: 2, width: 1.7, height: 1.3, layers: { cortex: 'trace', 'white-matter': 'hidden', 'brainstem-cerebellum': 'faint' }, network: 0.08, narrow: { width: 1.5 } },
    serotonin: { look: [0, -0.24, -0.02], azimuth: 72, elevation: 10, drift: 2, width: 2.3, height: 2, layers: { cortex: 'trace', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0.08, cord: true, narrow: { width: 2 } },
    noradrenaline: { look: [0, -0.02, -0.04], azimuth: 92, elevation: 14, drift: 2, width: 2.3, height: 1.75, layers: { cortex: 'trace', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0.08, narrow: { width: 2.05 } },
    acetylcholine: { look: [0, 0.02, 0.04], azimuth: 66, elevation: 14, drift: 2, width: 2.2, height: 1.75, layers: { cortex: 'trace', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0.08, narrow: { width: 1.6, height: 2.02 } },
    receptors: { look: [0, 0.02, 0.04], azimuth: 74, elevation: 14, drift: 1.2, width: 2.3, height: 1.8, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0.15, narrow: { width: 1.6, height: 2.02 } },
  },
  labels: {
    glutamate: { at: EXCITE[1]![1], side: 'above', when: { in: 'everywhere', from: 0.26, to: 1 } },
    gaba: { at: INHIBIT[2]![1], side: 'below', when: { in: 'everywhere', from: 0.42, to: 1 } },
    midbrain: { at: 'substantia-nigra:left', side: 'below', when: { in: 'dopamine', from: 0.24, to: 1 } },
    basalGanglia: { at: 'basal-ganglia:left', side: 'above', when: { in: 'dopamine', from: 0.48, to: 1 } },
    prefrontal: { at: 'prefrontal:left', side: 'above', wideOnly: true, when: { in: 'dopamine', from: 0.56, to: 1 } },
    brainstem: { at: 'raphe-middle', side: 'below', when: { in: 'serotonin', from: 0.24, to: 1 } },
    pons: { at: 'locus-coeruleus:left', side: 'below', when: { in: 'noradrenaline', from: 0.24, to: 1 } },
    basalForebrain: { at: 'basal-forebrain:left', side: 'below', when: { in: 'acetylcholine', from: 0.24, to: 1 } },
    cortex: { at: [0.42, 0.6, -0.14], side: 'above', when: { in: 'acetylcholine', from: 0.5, to: 1 } },
  },
  inset: { Drawing: NeurotransmittersInset, when: { in: 'acetylcholine', from: 0.27, until: 'receptors', to: 1 } },
});
