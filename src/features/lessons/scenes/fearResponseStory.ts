/**
 * What happens on the 3D brain in the scene "When something scares you". The words are in src/data/lessons/scenes/fear-response.ts.
 */
import { fearResponse } from '../../../data/lessons/index.ts';
import { defineStory, strands } from '../brain3d/story.ts';
import { named, type Stop } from './bundles.ts';
import { FearInset } from './FearInset.tsx';

const seen = {
  ...strands('eyes', 3, [{ at: [0.33, -0.2, 1.02], spread: [0.02, 0.02, 0] }, { at: [0.03, -0.2, 0.3], spread: [0.01, 0.01, 0] }, { at: [0.14, 0.02, -0.08], spread: [0.01, 0.02, 0] }]),
  ...strands('to-cortex', 3, [{ at: [0.15, 0.03, -0.09], spread: [0.01, 0.02, 0] }, { at: [0.36, 0.08, -0.44], spread: [0.02, 0.04, 0] }, { at: [0.12, -0.04, -0.9], spread: [0.02, 0.05, 0] }]),
};
const SHORT: Stop[] = [{ at: [0.15, 0.02, 0], spread: [0.01, 0.01, 0.02] }, { at: [0.25, -0.05, 0.1], spread: [0.01, 0.01, 0.02] }, { at: [0.25, -0.18, 0.16], spread: [0, 0.01, 0.015] }];
const LONG: Stop[] = [{ at: [0.13, -0.08, -0.88], spread: [0.02, 0.04, 0] }, { at: [0.56, -0.16, -0.42], spread: [0.01, 0.04, 0] }, { at: [0.6, -0.24, 0.1], spread: [0.01, 0.03, 0.02] }, { at: [0.27, -0.2, 0.17], spread: [0, 0.015, 0.01] }];
const news = { ...strands('short', 3, SHORT), ...strands('long', 3, LONG) };
const alarm = {
  ...strands('alarm-near', 2, [{ at: [0.23, -0.18, 0.16], spread: [0, 0.01, 0.01] }, { at: [0.14, -0.1, 0.2], spread: [0, 0.02, 0.01] }, { at: [0.05, -0.09, 0.13], spread: [0, 0.01, 0.01] }]),
  ...strands('alarm-down', 3, [{ at: [0.22, -0.2, 0.14], spread: [0, 0.01, 0.01] }, { at: [0.1, -0.2, 0], spread: [0.01, 0.01, 0.02] }, { at: [0.06, -0.4, -0.06], spread: [0.01, 0, 0.025] }, { at: [0.045, -0.66, -0.17], spread: [0.008, 0, 0.015] }]),
};
const onward = strands('onward', 3, [{ at: [0.05, -0.4, -0.06], spread: [0.01, 0, 0.025] }, { at: [0.045, -0.66, -0.17], spread: [0.008, 0, 0.015] }, { at: [0.03, -0.95, -0.18], spread: [0.01, 0, 0.012] }, { at: [0.025, -1.42, -0.2], spread: [0.01, 0, 0.01] }], { fades: true });
const again = {
  ...strands('context', 3, [{ at: [0.29, -0.15, -0.14], spread: [0, 0.01, 0.02] }, { at: [0.33, -0.12, 0.02], spread: [0, 0.015, 0] }, { at: [0.25, -0.18, 0.15], spread: [0, 0.01, 0.01] }]),
  ...strands('judge', 4, [{ at: [0.32, 0.18, 0.8], spread: [0.05, 0.1, 0] }, { at: [0.28, -0.02, 0.5], spread: [0.02, 0.04, 0] }, { at: [0.25, -0.18, 0.18], spread: [0, 0.015, 0] }]),
};

const SOFT = { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' } as const;

export const fearResponseStory = defineStory(fearResponse, {
  paths: { ...seen, ...news, ...alarm, ...onward, ...again },
  cues: [
    { path: named(seen, 'eyes'), in: 'shadow', from: 0.2, to: 1, signals: { after: 0.1, stagger: 0.05 } },
    { light: 'thalamus', side: 'left', in: 'shadow', from: 0.43, until: 'two-ways', to: 1, level: 0.8 },
    { path: named(seen, 'to-cortex'), in: 'shadow', from: 0.42, to: 1, signals: { after: 0.2, stagger: 0.05 } },
    { light: 'spot:visual', side: 'left', surface: true, in: 'shadow', from: 0.7, until: 'two-ways', to: 1 },

    { path: named(news, 'short'), in: 'two-ways', from: 0.2, to: 1, signals: { after: 0.2, every: 2.4, stagger: 0.05 } },
    { path: named(news, 'long'), in: 'two-ways', from: 0.42, to: 1, signals: { after: 0.2, stagger: 0.05 } },
    { light: 'amygdala', side: 'left', in: 'two-ways', from: 0.32, until: 'calm', to: 0.35, level: 0.85 },

    { path: named(alarm), in: 'alarm', from: 0.22, to: 1, signals: { after: 0.2, every: 2, stagger: 0.05 } },
    { light: 'hypothalamus', in: 'alarm', from: 0.34, until: 'body', to: 1 },
    { light: ['midbrain', 'pons', 'medulla'], tone: 'pons', in: 'alarm', from: 0.5, until: 'body', to: 1, level: 0.7 },

    { path: named(onward), in: 'body', from: 0.21, to: 1, signals: { after: 0.1, every: 2.4, speed: 0.95, stagger: 0.1 } },

    { light: 'hippocampus', side: 'left', in: 'second-look', from: 0.2, to: 1 },
    { path: named(again, 'context'), in: 'second-look', from: 0.26, to: 1, signals: { after: 0.2, every: 1.8, stagger: 0.05 } },
    { light: 'prefrontal-cortex', side: 'left', surface: true, in: 'second-look', from: 0.48, until: 'calm', to: 0.8, level: 0.6 },
    { path: named(again, 'judge'), in: 'second-look', from: 0.52, until: 'calm', to: 0.75, signals: { after: 0.2, stagger: 0.05 } },

    { light: 'hippocampus', side: 'left', in: 'calm', from: 0.3, to: 1, level: 0.6 },
    { path: named(again, 'context'), in: 'calm', from: 0.32, to: 1, level: 0.5, signals: { after: 0.4, stagger: 0.1 } },
  ],
  steps: {
    shadow: { look: [0, 0, 0.08], azimuth: 80, elevation: 14, drift: 2, width: 2.5, height: 1.7, layers: SOFT, network: 0.1, narrow: { width: 2.25 } },
    'two-ways': { look: [0, -0.06, -0.24], azimuth: 92, elevation: 6, drift: 1.6, width: 1.9, height: 1.3, layers: { ...SOFT, cortex: 'trace' }, network: 0.05, narrow: { width: 1.7 } },
    // No network in these two steps: brainstem, hypothalamus and spinal cord need its triangles.
    alarm: { look: [0, -0.26, 0], azimuth: 74, elevation: 4, drift: 1.6, width: 1.5, height: 1.15, layers: { ...SOFT, cortex: 'trace' }, network: 0, narrow: { width: 1.35, height: 1.72 } },
    body: { look: [0, -0.42, 0], azimuth: 82, elevation: 3, drift: 1.4, width: 2.1, height: 1.95, layers: SOFT, network: 0, cord: true, narrow: { width: 1.6, height: 2.05 } },
    'second-look': { look: [0, 0, 0.2], azimuth: 74, elevation: 6, drift: 1.4, width: 1.8, height: 1.4, layers: SOFT, network: 0.08, narrow: { width: 1.75, height: 2.2 } },
    calm: { look: [0, 0, 0.06], azimuth: 84, elevation: 10, drift: 1.2, width: 2.2, height: 1.7, layers: SOFT, network: 0.2, narrow: { width: 1.7, height: 2.15 } },
  },
  labels: {
    eyes: { at: [0.25, -0.2, 0.84], side: 'below', when: { in: 'shadow', from: 0.24, to: 0.76 } },
    thalamus: { at: 'thalamus:left', side: 'above', when: { in: 'shadow', from: 0.47, to: 1 } },
    visual: { at: 'visual:left', side: 'below', when: { in: 'shadow', from: 0.78, to: 1 } },
    short: { at: SHORT[1]!.at, side: 'above', when: { in: 'two-ways', from: 0.24, to: 1 } },
    long: { at: LONG[1]!.at, side: 'below', when: { in: 'two-ways', from: 0.46, to: 1 } },
    amygdala: { at: 'amygdala:left', side: 'below', when: { in: 'alarm', from: 0.24, to: 0.5 } },
    hypothalamus: { at: 'hypothalamus:left', side: 'above', when: { in: 'alarm', from: 0.4, to: 1 } },
    brainstem: { at: 'pons:left', side: 'below', when: { in: 'alarm', from: 0.54, to: 1 } },
    hippocampus: { at: 'hippocampus:left', side: 'below', when: { in: 'second-look', from: 0.24, to: 1 } },
    prefrontal: { at: 'prefrontal:left', side: 'above', when: { in: 'second-look', from: 0.52, to: 1 } },
  },
  inset: { Drawing: FearInset, when: { in: 'body', from: 0, until: 'calm', to: 1 } },
});
