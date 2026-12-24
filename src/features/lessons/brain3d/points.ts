/**
 * Named places in and around the 3D brain, shared by all lessons that play on it. Look here before adding a place: the
 * same structure must stand in the same spot in every lesson. Coordinates are those of the model, with +X to the brain's
 * own left, +Y up and +Z to the front; the brain is 2 units long. Paired places give the left one, the right is mirrored.
 */
import type { RegionId } from '../../../data/regions/index.ts';

/** Coordinates in the model. */
export type Place = readonly [x: number, y: number, z: number];

export interface BrainPoint {
  at: Place;
  /** The region that contains the place. A light on the place shows only on this region. Without one it stands free. */
  region?: RegionId;
  /** Radius of the light on this place. */
  radius: number;
  /** There is only one, near the middle, so it takes no side. */
  single?: true;
  /** The model has no such part: its place is estimated. Say "approximate" in the notes of a lesson that shows it. */
  approximate?: true;
}

/** Returns the points unchanged, but lets TypeScript remember their names. */
export const definePoints = <const Name extends string>(points: Record<Name, BrainPoint>): Readonly<Record<Name, BrainPoint>> => points;

export const POINTS = definePoints({
  // On the surface of the cortex, in the middle of a lobe as seen from outside. Good ends for lines and labels.
  frontal: { at: [0.4, 0.34, 0.62], region: 'prefrontal-cortex', radius: 0.2 },
  prefrontal: { at: [0.34, 0.2, 0.85], region: 'prefrontal-cortex', radius: 0.2 },
  premotor: { at: [0.4, 0.6, 0.23], region: 'frontal-lobe', radius: 0.16 },
  parietal: { at: [0.5, 0.47, -0.5], region: 'parietal-lobe', radius: 0.2 },
  temporal: { at: [0.75, -0.18, 0.01], region: 'temporal-lobe', radius: 0.2 },
  occipital: { at: [0.38, 0.03, -0.87], region: 'occipital-lobe', radius: 0.2 },
  /** Outer side of the front of the frontal lobe. */
  'lateral-prefrontal': { at: [0.48, 0.3, 0.52], region: 'prefrontal-cortex', radius: 0.17, approximate: true },
  insula: { at: [0.46, 0, 0.21], region: 'insula', radius: 0.16 },
  cingulate: { at: [0.07, 0.34, 0.29], region: 'cingulate-cortex', radius: 0.16 },
  // Special areas of the cortex. The model has no borders for them.
  'motor-hand': { at: [0.42, 0.62, 0], region: 'motor-cortex', radius: 0.13, approximate: true },
  'motor-face': { at: [0.63, 0.3, 0.16], region: 'motor-cortex', radius: 0.13, approximate: true },
  'motor-foot': { at: [0.04, 0.69, -0.13], region: 'motor-cortex', radius: 0.11, approximate: true },
  'sensory-hand': { at: [0.43, 0.61, -0.12], region: 'somatosensory-cortex', radius: 0.13, approximate: true },
  'sensory-face': { at: [0.61, 0.33, 0.01], region: 'somatosensory-cortex', radius: 0.13, approximate: true },
  'sensory-foot': { at: [0.06, 0.68, -0.27], region: 'somatosensory-cortex', radius: 0.1, approximate: true },
  auditory: { at: [0.56, 0.07, -0.08], region: 'temporal-lobe', radius: 0.14, approximate: true },
  visual: { at: [0.09, -0.05, -0.94], region: 'occipital-lobe', radius: 0.2, approximate: true },
  broca: { at: [0.57, 0.11, 0.42], region: 'prefrontal-cortex', radius: 0.14, approximate: true },
  wernicke: { at: [0.71, 0.07, -0.34], region: 'temporal-lobe', radius: 0.15, approximate: true },
  // Deep structures.
  thalamus: { at: [0.13, 0.05, -0.03], region: 'thalamus', radius: 0.14 },
  hypothalamus: { at: [0.05, -0.08, 0.13], region: 'hypothalamus', radius: 0.08 },
  hippocampus: { at: [0.27, -0.17, 0.02], region: 'hippocampus', radius: 0.12 },
  amygdala: { at: [0.24, -0.19, 0.16], region: 'amygdala', radius: 0.1 },
  'basal-ganglia': { at: [0.25, 0.05, 0.2], region: 'basal-ganglia', radius: 0.15 },
  accumbens: { at: [0.1, -0.04, 0.29], region: 'basal-ganglia', radius: 0.07, approximate: true },
  /** Neurons of the hypothalamus that hold back the arousal systems during sleep. */
  'sleep-switch': { at: [0.04, -0.07, 0.19], region: 'hypothalamus', radius: 0.06, approximate: true },
  callosum: { at: [0, 0.24, 0.1], region: 'corpus-callosum', radius: 0.14, single: true },
  // Brainstem, cerebellum and what lies below.
  midbrain: { at: [0.08, -0.12, 0], region: 'midbrain', radius: 0.1 },
  'substantia-nigra': { at: [0.1, -0.09, 0.05], region: 'midbrain', radius: 0.07, approximate: true },
  'central-grey': { at: [0.02, -0.07, -0.14], region: 'midbrain', radius: 0.07, approximate: true },
  'ventral-tegmental': { at: [0.03, -0.11, 0.06], region: 'midbrain', radius: 0.06, approximate: true },
  pons: { at: [0.07, -0.36, -0.04], region: 'pons', radius: 0.12 },
  'locus-coeruleus': { at: [0.05, -0.3, -0.19], region: 'pons', radius: 0.06, approximate: true },
  /** Groups of serotonin neurons, one above the other along the middle of the brainstem. */
  'raphe-upper': { at: [0, -0.16, -0.13], region: 'midbrain', radius: 0.07, single: true, approximate: true },
  'raphe-middle': { at: [0, -0.36, -0.14], region: 'pons', radius: 0.07, single: true, approximate: true },
  'raphe-lower': { at: [0, -0.57, -0.17], region: 'medulla', radius: 0.07, single: true, approximate: true },
  medulla: { at: [0.05, -0.6, -0.16], region: 'medulla', radius: 0.09 },
  cerebellum: { at: [0.57, -0.43, -0.48], region: 'cerebellum', radius: 0.2 },
  /** Where most fibres of the movement pathway change sides, at the lower end of the medulla. */
  crossing: { at: [0, -0.71, -0.165], region: 'medulla', radius: 0.06, single: true, approximate: true },
  'cord-top': { at: [0.025, -0.82, -0.175], radius: 0.06, approximate: true },
  'cord-end': { at: [0.025, -1.42, -0.2], radius: 0.06, approximate: true },
  // Outside the model.
  'basal-forebrain': { at: [0.12, -0.1, 0.27], radius: 0.07, approximate: true },
  chiasm: { at: [0, -0.2, 0.27], radius: 0.07, single: true, approximate: true },
  eye: { at: [0.33, -0.2, 1.05], radius: 0.13, approximate: true },
});

export type PointId = keyof typeof POINTS;
