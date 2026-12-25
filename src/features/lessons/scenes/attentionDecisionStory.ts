/**
 * What happens on the 3D brain in the scene "Attention and choice". The words are in src/data/lessons/scenes/attention-decision.ts.
 */
import { attentionDecision } from '../../../data/lessons/index.ts';
import { defineStory, strands } from '../brain3d/story.ts';
import { AttentionInset } from './AttentionInset.tsx';
import { HEARING, mirrored, named, type Stop } from './bundles.ts';

/** Everything that arrives at the same time. */
const flood = {
  ...strands('flood-sight', 5, [{ at: [0.14, 0.04, -0.08], spread: [0.02, 0.03, 0] }, { at: [0.36, 0.06, -0.46], spread: [0.03, 0.1, 0] }, { at: [0.2, 0, -0.88], spread: [0.08, 0.14, 0] }]),
  ...strands('flood-hearing', 3, [{ at: [0.14, 0.02, -0.06], spread: [0.01, 0.02, 0.02] }, { at: [0.36, 0.02, -0.12], spread: [0, 0.03, 0.05] }, { at: [0.57, 0.06, -0.08], spread: [0, 0.02, 0.08] }]),
};
const ACROSS: Stop[] = [{ at: [0.42, 0.46, 0.44], spread: [0.02, 0.05, 0.04] }, { at: [0.42, 0.52, 0], spread: [0.05, 0.03, 0] }, { at: [0.46, 0.46, -0.46], spread: [0.03, 0.03, 0.04] }];
/** From the frontal lobe to the parietal lobe, and on to the areas for sight. */
const steer = {
  ...strands('steer', 4, ACROSS),
  // The other half does the same.
  ...strands('steer-right', 3, mirrored(ACROSS)),
  ...strands('steer-sight', 3, [{ at: [0.46, 0.44, -0.5], spread: [0.03, 0.02, 0.03] }, { at: [0.4, 0.26, -0.74], spread: [0.03, 0.02, 0] }, { at: [0.16, 0.02, -0.9], spread: [0.04, 0.05, 0] }]),
};
const surprise = {
  ...strands('surprise-in', 3, mirrored([{ at: [0.58, 0.08, -0.1], spread: [0.01, 0.02, 0.04] }, { at: [0.62, 0.2, -0.3], spread: [0.01, 0.02, 0.03] }, { at: [0.52, 0.42, -0.46], spread: [0.02, 0.04, 0.05] }])),
  ...strands('surprise', 4, mirrored(ACROSS.toReversed())),
};
const weigh = {
  ...strands('weigh-feeling', 3, [{ at: [0.25, -0.17, 0.18], spread: [0, 0.01, 0.01] }, { at: [0.3, -0.04, 0.5], spread: [0.02, 0.03, 0] }, { at: [0.34, 0.2, 0.82], spread: [0.04, 0.08, 0] }]),
  ...strands('weigh-drive', 3, [{ at: [0.11, -0.03, 0.31], spread: [0, 0.01, 0] }, { at: [0.18, 0.08, 0.56], spread: [0.02, 0.03, 0] }, { at: [0.3, 0.24, 0.84], spread: [0.05, 0.08, 0] }]),
};
const hold = strands('hold', 3, [{ at: [0.47, 0.3, 0.54], spread: [0, 0.07, 0.03] }, { at: [0.32, 0.12, 0.46], spread: [0, 0.03, 0.02] }, { at: [0.13, -0.02, 0.31], spread: [0, 0.015, 0.01] }], { kind: 'modulate' });
const legs = {
  ...strands('plan', 3, [{ at: [0.44, 0.34, 0.58], spread: [0, 0.05, 0.03] }, { at: [0.36, 0.56, 0.3], spread: [0.05, 0.01, 0] }, { at: [0.12, 0.66, -0.06], spread: [0.05, 0, 0.02] }]),
  ...strands('legs', 3, [{ at: [0.06, 0.66, -0.12], spread: [0.01, 0, 0.04] }, { at: [0.16, 0.2, -0.04], spread: [0.01, 0, 0.04] }, { at: [0.08, -0.12, 0], spread: [0.01, 0, 0.02] }, { at: [0.06, -0.4, -0.04], spread: [0.01, 0, 0.02] }, { at: [0, -0.71, -0.165], spread: [0, 0.01, 0.01] }, { at: [-0.025, -0.95, -0.18], spread: [0, 0, 0.012] }, { at: [-0.025, -1.42, -0.2], spread: [0, 0, 0.01] }], { fades: true }),
};

const SOFT = { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' } as const;

export const attentionDecisionStory = defineStory(attentionDecision, {
  points: HEARING,
  paths: { ...flood, ...steer, ...surprise, ...weigh, ...hold, ...legs },
  cues: [
    { path: named(flood), in: 'kerb', from: 0.2, to: 1, signals: { after: 0.1, every: 1, stagger: 0.09 } },
    { light: 'spot:visual', side: 'left', surface: true, in: 'kerb', from: 0.36, until: 'search', to: 0.3 },
    { light: 'spot:auditory', side: 'left', surface: true, in: 'kerb', from: 0.3, to: 1 },

    { light: 'spot:lateral-prefrontal', surface: true, in: 'search', from: 0.2, to: 1 },
    { path: named(steer, 'steer-1', 'steer-2', 'steer-3', 'steer-4', 'steer-right'), in: 'search', from: 0.24, to: 1, signals: { after: 0.1, every: 1.9, stagger: 0.05 } },
    { light: 'spot:parietal', surface: true, in: 'search', from: 0.36, to: 1 },
    { path: named(steer, 'steer-sight'), in: 'search', from: 0.46, to: 1, signals: { after: 0.2, stagger: 0.05 } },
    { light: 'spot:visual', side: 'left', surface: true, in: 'search', from: 0.62, to: 1, level: 0.7 },

    { light: 'spot:auditory', side: 'right', surface: true, in: 'horn', from: 0.2, to: 0.75 },
    { path: named(surprise, 'surprise-in'), in: 'horn', from: 0.24, to: 0.85, signals: { after: 0.1, stagger: 0.04 } },
    { light: 'spot:parietal', side: 'right', surface: true, in: 'horn', from: 0.36, to: 1 },
    { path: named(surprise, 'surprise-1', 'surprise-2', 'surprise-3', 'surprise-4'), in: 'horn', from: 0.42, to: 1, signals: { after: 0.2, stagger: 0.05 } },
    { light: 'spot:lateral-prefrontal', side: 'right', surface: true, in: 'horn', from: 0.56, to: 1 },

    { light: 'amygdala', side: 'left', in: 'weigh', from: 0.24, to: 1, level: 0.8 },
    { light: 'spot:accumbens', side: 'left', in: 'weigh', from: 0.34, until: 'wait', to: 1 },
    { path: named(weigh), in: 'weigh', from: 0.28, to: 1, signals: { after: 0.3, every: 1.8, stagger: 0.06 } },
    { light: 'prefrontal-cortex', side: 'left', surface: true, in: 'weigh', from: 0.44, to: 1, level: 0.6 },

    { light: 'spot:lateral-prefrontal', side: 'left', surface: true, in: 'wait', from: 0.22, until: 'go', to: 0.5 },
    { path: named(hold), in: 'wait', from: 0.28, to: 1, signals: { after: 0.2, every: 1.5, stagger: 0.06 } },

    { path: named(legs, 'plan'), in: 'go', from: 0.19, to: 0.7, signals: { after: 0.1, speed: 1, stagger: 0.05 } },
    { light: 'motor-cortex', side: 'left', surface: true, in: 'go', from: 0.36, to: 1, level: 0.7 },
    { path: named(legs, 'legs'), in: 'go', from: 0.38, to: 1, signals: { after: 0.1, speed: 1.3, stagger: 0.08 } },
  ],
  steps: {
    kerb: { azimuth: 100, elevation: 12, drift: 1.6, width: 2.25, height: 1.7, layers: SOFT, network: 0.3, narrow: { width: 2 } },
    search: { look: [0, 0.1, 0], azimuth: 92, elevation: 22, drift: 1.4, width: 2.2, height: 1.6, layers: SOFT, network: 0.08, narrow: { width: 1.95 } },
    horn: { look: [0, 0.1, 0], azimuth: 176, elevation: 40, drift: -1.4, width: 2.2, height: 1.6, layers: SOFT, network: 0.08, flat: 'back', narrow: { width: 1.95 } },
    weigh: { look: [0, 0.02, 0.26], azimuth: 66, elevation: 8, drift: 1.4, width: 1.6, height: 1.3, layers: SOFT, network: 0.05, narrow: { width: 1.35, height: 1.7 } },
    wait: { look: [0, 0.04, 0.3], azimuth: 60, elevation: 10, drift: 1.4, width: 1.5, height: 1.25, layers: SOFT, network: 0.05, narrow: { width: 1.3, height: 1.64 } },
    go: { look: [0, -0.16, 0], azimuth: 74, elevation: 8, drift: 1.6, width: 2.2, height: 2.25, layers: SOFT, network: 0.1, cord: true, narrow: { width: 1.7, height: 2.2 } },
  },
  labels: {
    sight: { at: 'visual:left', side: 'below', when: { in: 'kerb', from: 0.4, to: 1 } },
    hearing: { at: 'auditory:left', side: 'above', when: { in: 'kerb', from: 0.34, to: 1 } },
    frontal: { at: 'lateral-prefrontal:left', side: 'above', when: { in: 'search', from: 0.26, to: 1 } },
    parietal: { at: 'parietal:left', side: 'above', when: { in: 'search', from: 0.4, to: 1 } },
    rightHalf: { at: 'parietal:right', side: 'above', when: { in: 'horn', from: 0.42, to: 1 } },
    prefrontal: { at: 'prefrontal:left', side: 'above', when: { in: 'weigh', from: 0.48, to: 1 } },
    amygdala: { at: 'amygdala:left', side: 'below', when: { in: 'weigh', from: 0.28, to: 1 } },
    accumbens: { at: 'accumbens:left', side: 'below', wideOnly: true, when: { in: 'weigh', from: 0.38, to: 1 } },
    lateral: { at: 'lateral-prefrontal:left', side: 'above', when: { in: 'wait', from: 0.26, to: 1 } },
    motor: { at: [0.06, 0.67, -0.12], side: 'above', when: { in: 'go', from: 0.4, to: 1 } },
  },
  inset: { Drawing: AttentionInset, when: { in: 'weigh', from: 0.26, until: 'go', to: 1 } },
});
