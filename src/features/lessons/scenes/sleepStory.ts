/**
 * What happens on the 3D brain in the scene "What the brain does in sleep". The words are in src/data/lessons/scenes/sleep.ts.
 */
import { sleep } from '../../../data/lessons/index.ts';
import type { BrainPoint } from '../brain3d/points.ts';
import { defineStory, strands, type Cue } from '../brain3d/story.ts';
import { named } from './bundles.ts';
import { SleepInset } from './SleepInset.tsx';

/** Eight small patches spread over the cortex. They stand for the activity of the whole cortex, not for special areas. */
const PATCHES = ['patch-1', 'patch-2', 'patch-3', 'patch-4', 'patch-5', 'patch-6', 'patch-7', 'patch-8'] as const;
type Patch = (typeof PATCHES)[number];
const points: Record<Patch, BrainPoint> = {
  'patch-1': { at: [0.34, 0.2, 0.85], region: 'prefrontal-cortex', radius: 0.17 },
  'patch-2': { at: [0.48, 0.42, 0.42], region: 'prefrontal-cortex', radius: 0.17 },
  'patch-3': { at: [0.42, 0.62, 0.02], region: 'motor-cortex', radius: 0.17 },
  'patch-4': { at: [0.5, 0.47, -0.5], region: 'parietal-lobe', radius: 0.18 },
  'patch-5': { at: [0.38, 0.03, -0.87], region: 'occipital-lobe', radius: 0.18 },
  'patch-6': { at: [0.71, 0.02, -0.36], region: 'temporal-lobe', radius: 0.17 },
  'patch-7': { at: [0.75, -0.18, 0.05], region: 'temporal-lobe', radius: 0.17 },
  'patch-8': { at: [0.63, 0.28, 0.02], region: 'somatosensory-cortex', radius: 0.17 },
};
type Phase = (typeof sleep.phases)[number]['id'];

/** Lets the patches flicker one after another, in a mixed order, for a stretch of a step. */
const flicker = (phase: Phase, from: number, to: number): Cue<Phase, Patch>[] => {
  const order = [3, 0, 6, 2, 5, 1, 7, 4, 0, 6, 3, 5, 2, 4, 7, 1];
  const last = to - 0.19;
  return order.map((patch, index) => {
    const start = from + ((last - from) * index) / (order.length - 1);
    return { light: `spot:${PATCHES[patch]!}`, side: 'left', surface: true, in: phase, from: start, to: start + 0.19, level: 0.8 };
  });
};
/** Lets all patches rise and fall together. */
const inStep = (phase: Phase, from: number, to: number, times: number): Cue<Phase, Patch>[] =>
  Array.from({ length: times }, (_, index) => {
    const length = (to - from) / times;
    return { light: PATCHES.map((patch) => `spot:${patch}` as const), side: 'left', surface: true, in: phase, from: from + index * length, to: from + (index + 0.82) * length, level: 0.95 };
  });

/** From the arousal systems up into the brain. */
const arousal = {
  ...strands('arousal-front', 3, [{ at: [0.03, -0.24, -0.16], spread: [0, 0.03, 0] }, { at: [0.1, 0.08, 0.16], spread: [0.02, 0.02, 0.04] }, { at: [0.36, 0.36, 0.64], spread: [0.02, 0.1, 0.04] }], { kind: 'modulate' }),
  ...strands('arousal-top', 3, [{ at: [0.03, -0.24, -0.16], spread: [0, 0.03, 0] }, { at: [0.12, 0.18, -0.06], spread: [0, 0, 0.05] }, { at: [0.42, 0.58, -0.1], spread: [0.02, 0, 0.18] }], { kind: 'modulate' }),
  ...strands('arousal-rear', 2, [{ at: [0.03, -0.24, -0.16], spread: [0, 0.02, 0] }, { at: [0.12, 0.06, -0.38], spread: [0.01, 0.03, 0] }, { at: [0.38, 0.12, -0.8], spread: [0, 0.08, 0] }], { kind: 'modulate' }),
};
/** From the group in the hypothalamus that holds the arousal systems back. */
const hold = strands('hold', 3, [{ at: [0.04, -0.07, 0.19], spread: [0, 0.01, 0] }, { at: [0.06, -0.12, 0.02], spread: [0.02, 0.02, 0] }, { at: [0.04, -0.27, -0.17], spread: [0.005, 0.09, 0] }], { kind: 'inhibit' });
const replay = {
  ...strands('replay-front', 3, [{ at: [0.28, -0.15, 0.04], spread: [0, 0.01, 0.01] }, { at: [0.36, 0.06, 0.34], spread: [0.01, 0.03, 0] }, { at: [0.4, 0.34, 0.62], spread: [0.02, 0.08, 0] }]),
  ...strands('replay-top', 3, [{ at: [0.28, -0.14, -0.04], spread: [0, 0.01, 0.02] }, { at: [0.38, 0.16, -0.18], spread: [0, 0.01, 0.05] }, { at: [0.48, 0.47, -0.46], spread: [0.02, 0.01, 0.08] }]),
  ...strands('replay-rear', 3, [{ at: [0.3, -0.14, -0.12], spread: [0, 0.01, 0.01] }, { at: [0.38, -0.06, -0.48], spread: [0.02, 0.03, 0] }, { at: [0.38, 0.04, -0.84], spread: [0.02, 0.07, 0] }]),
};
/** The way down to the muscles, held back in the brainstem during REM sleep. */
const blocked = strands('blocked', 3, [{ at: [0.05, -0.36, -0.06], spread: [0.01, 0, 0.03] }, { at: [0.045, -0.62, -0.17], spread: [0.005, 0, 0.015] }, { at: [0.03, -0.92, -0.18], spread: [0.01, 0, 0.012] }], { kind: 'inhibit' });

const SOFT = { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' } as const;
const WHOLE = { azimuth: 88, elevation: 12, width: 2.25, height: 1.75, layers: { ...SOFT, cortex: 'glass' }, narrow: { width: 2, height: 2.55 } } as const;

export const sleepStory = defineStory(sleep, {
  points,
  paths: { ...arousal, ...hold, ...replay, ...blocked },
  cues: [
    ...flicker('awake', 0.19, 0.99),
    { light: ['spot:raphe-upper', 'spot:locus-coeruleus', 'spot:hypothalamus'], in: 'awake', from: 0.42, until: 'falling-asleep', to: 0.72 },
    { path: named(arousal), in: 'awake', from: 0.44, to: 1, signals: { after: 0.1, every: 1.2, stagger: 0.05 } },

    // The lines of the arousal systems stay until the inhibiting signals have reached them.
    { path: named(arousal), in: 'awake', from: 0.44, until: 'falling-asleep', to: 0.55 },
    { light: 'spot:sleep-switch', in: 'falling-asleep', from: 0.22, until: 'deep-sleep', to: 0.2 },
    { path: named(hold), in: 'falling-asleep', from: 0.26, to: 1, signals: { after: 0.2, every: 1.6, stagger: 0.08 } },

    ...inStep('deep-sleep', 0.22, 1, 4),

    { light: 'hippocampus', side: 'left', in: 'replay', from: 0.2, to: 1 },
    { path: named(replay), in: 'replay', from: 0.24, to: 1, signals: { after: 0.2, every: 1.5, stagger: 0.05 } },
    ...inStep('replay', 0.42, 1, 3),

    ...flicker('rem', 0.19, 0.99),
    { light: 'spot:pons', in: 'rem', from: 0.4, to: 1, level: 0.8 },
    { path: named(blocked), in: 'rem', from: 0.42, to: 1, signals: { after: 0.2, every: 1.5, stagger: 0.1 } },

    ...inStep('night', 0.2, 0.5, 2),
    ...flicker('night', 0.5, 0.99).filter((_, index) => index % 2 === 0),
  ],
  steps: {
    awake: { ...WHOLE, drift: 1.4, network: 0.4 },
    'falling-asleep': { look: [0, -0.1, 0.02], azimuth: 82, elevation: 8, drift: 1.4, width: 1.2, height: 0.95, layers: { ...SOFT, cortex: 'trace' }, network: 0.08, narrow: { width: 1.1, height: 1.4 } },
    'deep-sleep': { ...WHOLE, drift: 1.4, network: 0.05 },
    replay: { ...WHOLE, azimuth: 94, drift: 1.4, layers: SOFT, network: 0.05 },
    rem: { ...WHOLE, look: [0, -0.12, 0], azimuth: 92, drift: -1.4, width: 2.25, height: 1.95, network: 0.35, cord: true, narrow: { width: 2, height: 2.55 } },
    night: { ...WHOLE, drift: 1.4, network: 0.15 },
  },
  labels: {
    brainstem: { at: 'locus-coeruleus:left', side: 'below', when: { in: 'awake', from: 0.46, to: 1 } },
    hypothalamus: { at: 'hypothalamus:left', side: 'below', wideOnly: true, when: { in: 'awake', from: 0.5, to: 1 } },
    sleepSwitch: { at: 'sleep-switch:left', side: 'above', when: { in: 'falling-asleep', from: 0.3, to: 1 } },
    together: { at: [0.42, 0.6, 0.1], side: 'above', when: { in: 'deep-sleep', from: 0.3, to: 1 } },
    hippocampus: { at: 'hippocampus:left', side: 'below', when: { in: 'replay', from: 0.24, to: 1 } },
    cortex: { at: [0.42, 0.6, 0.1], side: 'above', when: { in: 'replay', from: 0.46, to: 1 } },
    apart: { at: [0.42, 0.6, 0.1], side: 'above', when: { in: 'rem', from: 0.28, to: 1 } },
    muscles: { at: [0.03, -0.92, -0.18], side: 'below', when: { in: 'rem', from: 0.48, to: 1 } },
  },
  inset: { Drawing: SleepInset, when: { in: 'awake', from: 0.12, until: 'night', to: 1 } },
});
