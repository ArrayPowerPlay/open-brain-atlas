/**
 * What happens on the 3D brain in the scene "A changing brain". The words are in src/data/lessons/scenes/brain-lifespan.ts.
 */
import { brainLifespan } from '../../../data/lessons/index.ts';
import type { Place } from '../brain3d/points.ts';
import { defineStory, strands, type StoryPath } from '../brain3d/story.ts';
import { HEARING, named } from './bundles.ts';
import { LifespanInset } from './LifespanInset.tsx';

/** Places spread over the left half of the cortex. The links between them stand for all connections of the brain. */
const NODES: readonly Place[] = [
  [0.34, 0.2, 0.85], [0.3, 0.5, 0.6], [0.48, 0.42, 0.42], [0.57, 0.11, 0.42], [0.42, 0.62, 0.02], [0.63, 0.28, 0.02],
  [0.3, 0.66, -0.34], [0.5, 0.47, -0.5], [0.62, 0.2, -0.3], [0.71, 0.02, -0.36], [0.75, -0.18, 0.05], [0.38, 0.03, -0.87],
];
/** Turns pairs of places into slightly bent links. */
const links = (name: string, pairs: readonly (readonly [number, number])[]): Record<string, StoryPath<never>> =>
  Object.fromEntries(pairs.map(([from, to], index) => {
    const middle = NODES[from]!.map((value, axis) => ((value + NODES[to]![axis]!) / 2) * 1.1) as unknown as Place;
    return [`${name}-${index + 1}`, { through: [NODES[from]!, middle, NODES[to]!] }];
  }));
const kept = links('kept', [[0, 3], [1, 2], [2, 5], [5, 4], [4, 6], [6, 7], [7, 8], [8, 9], [9, 10], [7, 11]]);
/** Links that are trimmed. */
const spare = links('spare', [[0, 1], [0, 2], [3, 5], [3, 10], [2, 4], [5, 8], [4, 7], [5, 6], [9, 11], [8, 10]]);
const fresh = links('fresh', [[2, 3], [4, 8]]);

const early = {
  ...strands('early-sight', 3, [{ at: [0.15, 0.03, -0.09], spread: [0.01, 0.02, 0] }, { at: [0.36, 0.08, -0.44], spread: [0.02, 0.05, 0] }, { at: [0.12, -0.04, -0.9], spread: [0.02, 0.05, 0] }]),
  ...strands('early-hearing', 3, [{ at: [0.16, 0.02, -0.05], spread: [0.01, 0.02, 0.01] }, { at: [0.36, 0, -0.1], spread: [0, 0.03, 0.03] }, { at: [0.57, 0.06, -0.08], spread: [0, 0.02, 0.05] }]),
};
const late = strands('late', 4, [{ at: [0.47, 0.44, -0.44], spread: [0.02, 0.05, 0.02] }, { at: [0.42, 0.36, 0.1], spread: [0.02, 0.05, 0] }, { at: [0.34, 0.24, 0.8], spread: [0.04, 0.1, 0] }]);
const reward = strands('reward', 4, [{ at: [0.13, -0.02, 0.3], spread: [0.01, 0.02, 0] }, { at: [0.2, 0.08, 0.54], spread: [0.02, 0.04, 0] }, { at: [0.32, 0.2, 0.83], spread: [0.05, 0.09, 0] }]);

const SOFT = { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' } as const;
const WHOLE = { azimuth: 84, elevation: 14, width: 2.25, height: 1.75, layers: SOFT, network: 0.06, narrow: { width: 2, height: 2.55 } } as const;

export const brainLifespanStory = defineStory(brainLifespan, {
  points: HEARING,
  paths: { ...kept, ...spare, ...fresh, ...early, ...late, ...reward },
  cues: [
    // One after another, as they grow.
    ...[...Object.keys(kept), ...Object.keys(spare)].map((path, index) => {
      const from = 0.2 + ((index * 7) % 20) * 0.022;
      return path.startsWith('kept')
        ? { path, in: 'bloom', from, until: 'pruning', to: 1, level: 0.7, signals: { after: 0.4, speed: 0.6 } } as const
        : { path, in: 'bloom', from, until: 'pruning', to: 0.3 + ((index * 3) % 10) * 0.04, level: 0.6, signals: { after: 0.9 } } as const;
    }),
    { path: named(kept), in: 'pruning', from: 0.3, to: 1, level: 0.9, signals: { after: 0.3, every: 1.6, stagger: 0.1 } },

    { light: 'spot:visual', side: 'left', surface: true, in: 'myelin', from: 0.2, to: 0.72 },
    { light: 'spot:auditory', side: 'left', surface: true, in: 'myelin', from: 0.24, to: 0.72 },
    { path: named(early), in: 'myelin', from: 0.2, to: 0.8, signals: { after: 0.2, every: 1.4, speed: 0.95, stagger: 0.05 } },
    { path: named(late), in: 'myelin', from: 0.52, to: 1, signals: { after: 0.3, speed: 0.95, stagger: 0.05 } },
    { light: 'spot:prefrontal', side: 'left', surface: true, in: 'myelin', from: 0.7, to: 1 },

    { light: 'basal-ganglia', side: 'left', in: 'teens', from: 0.2, to: 1 },
    { path: named(reward), in: 'teens', from: 0.32, to: 1, signals: { after: 0.2, every: 1.5, speed: 0.95, stagger: 0.06 } },
    // Less light than the basal ganglia: this region is still on its way.
    { light: 'prefrontal-cortex', side: 'left', surface: true, in: 'teens', from: 0.46, to: 1, level: 0.35 },

    { path: named(kept), in: 'adult', from: 0.06, until: 'old-age', to: 0.3, level: 0.6 },
    { path: named(fresh), in: 'adult', from: 0.24, to: 1, level: 1, signals: { after: 0.4, every: 1.3, speed: 0.95, stagger: 0.3 } },
    { light: 'spot:lateral-prefrontal', side: 'left', surface: true, in: 'adult', from: 0.3, to: 1, level: 0.6 },

    // What was learned stays, dimmer like the rest.
    { path: named(fresh), in: 'old-age', from: 0.16, to: 1, level: 0.45 },
    { path: named(kept), in: 'old-age', from: 0.1, to: 1, level: 0.45, signals: { after: 1, every: 2.2, speed: 0.8, stagger: 0.12 } },
    { light: 'prefrontal-cortex', side: 'left', surface: true, in: 'old-age', from: 0.2, to: 1, level: 0.4 },
    { light: 'hippocampus', side: 'left', in: 'old-age', from: 0.32, to: 1, level: 0.5 },
    { light: 'cerebellum', surface: true, in: 'old-age', from: 0.44, to: 1, level: 0.4 },
  ],
  steps: {
    bloom: { ...WHOLE, drift: 1.4 },
    pruning: { ...WHOLE, azimuth: 92, drift: 1.4 },
    myelin: { ...WHOLE, azimuth: 98, drift: -1.4 },
    teens: { ...WHOLE, look: [0, 0.02, 0.14], azimuth: 68, drift: 1.4, width: 1.9, height: 1.45, narrow: { width: 1.75, height: 2.25 } },
    adult: { ...WHOLE, azimuth: 74, drift: 1.4 },
    'old-age': { ...WHOLE, look: [0, -0.1, 0], azimuth: 82, drift: 1.4 },
  },
  labels: {
    links: { at: NODES[7]!, side: 'above', when: { in: 'bloom', from: 0.4, to: 1 } },
    kept: { at: NODES[7]!, side: 'above', when: { in: 'pruning', from: 0.5, to: 1 } },
    sight: { at: 'visual:left', side: 'below', when: { in: 'myelin', from: 0.24, to: 0.62 } },
    hearing: { at: 'auditory:left', side: 'above', when: { in: 'myelin', from: 0.28, to: 0.62 } },
    frontal: { at: 'prefrontal:left', side: 'above', when: { in: 'myelin', from: 0.73, to: 1 } },
    reward: { at: 'basal-ganglia:left', side: 'below', when: { in: 'teens', from: 0.24, to: 1 } },
    prefrontal: { at: 'prefrontal:left', side: 'above', when: [{ in: 'teens', from: 0.5, to: 1 }, { in: 'old-age', from: 0.24, to: 1 }] },
    learned: { at: NODES[2]!, side: 'above', when: { in: 'adult', from: 0.34, to: 1 } },
    hippocampus: { at: 'hippocampus:left', side: 'below', wideOnly: true, when: { in: 'old-age', from: 0.36, to: 1 } },
    cerebellum: { at: 'cerebellum:left', side: 'below', when: { in: 'old-age', from: 0.48, to: 1 } },
  },
  inset: { Drawing: LifespanInset, when: { in: 'bloom', from: 0.05, until: 'old-age', to: 1 } },
});
