/**
 * What happens on the 3D brain in the scene "Moving your hand". The words are in src/data/lessons/scenes/hand-movement.ts.
 * The right hand is the example, so the command starts in the left half and crosses at the lower end of the medulla.
 */
import { handMovement } from '../../../data/lessons/index.ts';
import { defineStory, strands } from '../brain3d/story.ts';
import { COMMAND_DOWN, COMMAND_OUT, HAND_IN, INTO_CEREBELLUM } from './handPaths.ts';
import { GripHand } from './insets/GripHand.tsx';

const names = (name: string, count: number) => Array.from({ length: count }, (_, index) => `${name}-${index + 1}`);

export const handMovementStory = defineStory(handMovement, {
  paths: {
    ...strands('plan', 4, [{ at: [0.36, 0.26, 0.76], spread: [0.04, 0.07, 0] }, { at: [0.38, 0.46, 0.5], spread: [0.05, 0.03, 0] }, { at: [0.4, 0.58, 0.23], spread: [0.08, -0.03, 0] }]),
    ...strands('into-loop', 3, [{ at: [0.4, 0.57, 0.22], spread: [0.04, 0, 0.03] }, { at: [0.34, 0.32, 0.26], spread: [0.02, 0, 0.03] }, { at: [0.25, 0.08, 0.2], spread: [0.01, 0, 0.03] }]),
    helping: { through: [[0.3, 0.12, 0.22], [0.34, 0.24, 0.06], [0.2, 0.12, -0.08]], kind: 'excite' },
    holding: { through: [[0.3, -0.02, 0.22], [0.34, -0.16, 0.05], [0.2, -0.01, -0.09]], kind: 'inhibit' },
    ...strands('out-of-loop', 3, [{ at: [0.13, 0.07, -0.03], spread: [0.01, 0, 0.02] }, { at: [0.26, 0.34, -0.06], spread: [0.02, 0, 0.03] }, { at: [0.42, 0.61, 0], spread: [0.05, -0.01, 0.02] }]),
    ...strands('down', 3, COMMAND_DOWN),
    ...strands('out', 3, COMMAND_OUT),
    uncrossed: { through: [[0.062, -0.57, -0.11], [0.05, -0.74, -0.165], [0.045, -1, -0.185], [0.045, -1.4, -0.2]], fades: true },
    ...strands('feel', 3, [
      ...HAND_IN, { at: [-0.035, -0.76, -0.19], spread: [0.008, 0, 0] }, { at: [0.04, -0.62, -0.17], spread: [0.01, 0.02, 0] }, { at: [0.07, -0.36, -0.1], spread: [0.012, 0, 0] },
      { at: [0.09, -0.12, -0.05], spread: [0.012, 0, 0] }, { at: [0.14, 0.05, -0.06], spread: [0.015, 0, 0.01] }, { at: [0.28, 0.34, -0.1], spread: [0.02, 0, 0.02] }, { at: [0.43, 0.61, -0.12], spread: [0.06, -0.02, 0.02] },
    ]),
    ...strands('adjust', 3, INTO_CEREBELLUM),
  },
  cues: [
    { light: 'prefrontal-cortex', side: 'left', surface: true, in: 'plan', from: 0.2, to: 0.85, level: 0.9 },
    { path: names('plan', 4), in: 'plan', from: 0.34, to: 1, signals: { after: 0.3, every: 1.3, stagger: 0.06 } },
    { light: 'mesh:frontal-lobe', side: 'left', surface: true, in: 'plan', from: 0.5, until: 'loop', to: 0.4, level: 0.7 },

    { path: names('into-loop', 3), in: 'loop', from: 0.18, to: 1, signals: { after: 0.2, every: 1.7, stagger: 0.05 } },
    { light: 'basal-ganglia', side: 'left', in: 'loop', from: 0.28, to: 1, level: 0.55 },
    { path: 'helping', in: 'loop', from: 0.36, to: 1, signals: { after: 0.2, every: 1.4 } },
    { path: 'holding', in: 'loop', from: 0.42, to: 1, signals: { after: 0.3, every: 1.4 } },
    { light: 'thalamus', side: 'left', in: 'loop', from: 0.44, to: 1, level: 0.6 },
    { path: names('out-of-loop', 3), in: 'loop', from: 0.52, to: 1, signals: { after: 0.2, every: 1.4, stagger: 0.05 } },

    { light: 'motor-cortex', side: 'left', in: 'command', from: 0.205, until: 'crossing', to: 0.4, level: 0.4 },
    { light: 'spot:motor-hand', side: 'left', in: 'command', from: 0.21, until: 'crossing', to: 0.5 },
    { path: names('down', 3), in: 'command', from: 0.26, to: 1, signals: { after: 0.2, every: 1.5, stagger: 0.04 } },
    { path: names('down', 3), in: 'command', from: 0.88, until: 'muscle', to: 0.95, level: 0.6 },
    { path: names('down', 3), in: 'muscle', from: 0.18, to: 0.75, level: 0.5, signals: { after: 0.1, every: 1.6, stagger: 0.04 } },
    { light: ['midbrain', 'pons', 'medulla'], tone: 'pons', side: 'left', in: 'command', from: 0.45, until: 'crossing', to: 0.8, level: 0.5 },

    { path: names('out', 3), in: 'crossing', from: 0.2, to: 1, signals: { after: 0.2, every: 1.5, stagger: 0.04 } },
    { path: names('out', 3), in: 'crossing', from: 0.88, until: 'muscle', to: 0.95, level: 0.6 },
    { path: names('out', 3), in: 'muscle', from: 0.18, to: 0.95, level: 0.5, signals: { after: 0.2, every: 1.6, stagger: 0.04 } },
    { path: 'uncrossed', in: 'crossing', from: 0.3, to: 1, level: 0.4, signals: { after: 0.4, every: 2 } },
    { light: 'spinal-cord', in: 'crossing', from: 0.5, until: 'muscle', to: 0.8, level: 0.45 },
    { light: 'spot:motor-hand', side: 'left', in: 'muscle', from: 0.2, to: 0.8, level: 0.7 },

    { path: names('feel', 3), in: 'feedback', from: 0.17, to: 1, signals: { after: 0.1, every: 1.6, speed: 0.95, stagger: 0.05 } },
    // In step with `feel`: both bundles share the way up the arm, so that neither lights up over the other.
    { path: names('adjust', 3), in: 'feedback', from: 0.17, to: 1, signals: { after: 0.1, every: 1.6, speed: 0.95, stagger: 0.05 } },
    { light: 'cerebellum', side: 'right', surface: true, in: 'feedback', from: 0.46, to: 1, level: 0.75 },
    { light: 'somatosensory-cortex', side: 'left', in: 'feedback', from: 0.52, to: 1, level: 0.6 },
  ],
  steps: {
    plan: { look: [0, 0.06, 0.1], azimuth: 62, elevation: 20, drift: 2, width: 2.1, height: 1.68, layers: { 'white-matter': 'hidden', deep: 'faint' }, network: 0.2, narrow: { width: 1.9 } },
    loop: { look: [0.15, 0.13, 0.08], azimuth: 78, elevation: 16, drift: 1.4, width: 1.55, height: 1.3, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0, narrow: { width: 1.35, height: 1.6 } },
    command: { look: [0.08, 0.04, 0], azimuth: 154, elevation: 10, drift: 1.4, width: 1.7, height: 1.85, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0, cord: true, flat: 'back', narrow: { look: [0.08, -0.04, 0], width: 1.5 } },
    crossing: { look: [0, -0.78, -0.14], azimuth: 180, elevation: 4, drift: 0.6, width: 1.2, height: 1.08, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0, cord: true, flat: 'back', narrow: { width: 1.05, height: 1.32 } },
    muscle: { look: [-0.08, -0.5, -0.1], azimuth: 180, elevation: 5, drift: -0.6, width: 1.8, height: 2.75, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0, cord: true, flat: 'back', narrow: { look: [-0.08, -0.62, -0.1], width: 1.65, height: 2.9 } },
    feedback: { look: [-0.08, -0.45, -0.12], azimuth: 176, elevation: 8, drift: 1, width: 1.8, height: 2.9, layers: { cortex: 'faint', 'white-matter': 'hidden', deep: 'faint', 'brainstem-cerebellum': 'faint' }, network: 0, cord: true, flat: 'back', narrow: { look: [-0.08, -0.55, -0.12], width: 1.65, height: 3.2 } },
  },
  labels: {
    prefrontal: { at: 'prefrontal:left', side: 'above', when: { in: 'plan', from: 0.24, to: 0.82 } },
    premotor: { at: 'premotor:left', side: 'above', when: { in: 'plan', from: 0.54, to: 1 } },
    basalGanglia: { at: 'basal-ganglia:left', side: 'below', when: { in: 'loop', from: 0.32, to: 1 } },
    thalamus: { at: 'thalamus:left', side: 'below', when: { in: 'loop', from: 0.48, to: 1 } },
    helps: { at: [0.34, 0.24, 0.06], side: 'above', wideOnly: true, when: { in: 'loop', from: 0.42, to: 1 } },
    holdsBack: { at: [0.34, -0.16, 0.05], side: 'below', wideOnly: true, when: { in: 'loop', from: 0.5, to: 1 } },
    motorHand: { at: [0.42, 0.57, 0], side: 'above', when: { in: 'command', from: 0.24, to: 1 } },
    midbrain: { at: 'midbrain:left', side: 'below', wideOnly: true, when: { in: 'command', from: 0.5, to: 1 } },
    pons: { at: 'pons:left', side: 'below', when: { in: 'command', from: 0.56, to: 1 } },
    crossing: { at: 'crossing', side: 'above', when: { in: 'crossing', from: 0.26, to: 1 } },
    toHand: { at: [-0.5, -1.25, -0.1], side: 'below', when: { in: 'muscle', from: 0.26, to: 1 } },
    sensory: { at: [0.43, 0.57, -0.12], side: 'above', when: { in: 'feedback', from: 0.54, to: 1 } },
    cerebellum: { at: [-0.42, -0.44, -0.5], side: 'below', when: { in: 'feedback', from: 0.48, to: 1 } },
    nerveEnding: 'inset',
    muscleFibre: 'inset',
  },
  inset: { Drawing: GripHand, height: 250, when: { in: 'muscle', from: 0.08, until: 'feedback', to: 1 } },
});
