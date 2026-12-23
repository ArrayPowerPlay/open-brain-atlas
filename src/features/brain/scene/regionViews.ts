/**
 * How to look at each region: where the camera stands and what has to move out of the way.
 * Directions point from the brain to the camera: +X is the brain's own left, +Y up, +Z the front.
 */
import type { RegionId } from '../../../data/regions/index.ts';

/** A direction as x, y, z. Its length does not matter. */
export type Direction = readonly [number, number, number];

/**
 * What covers the region:
 * - `surface`: nothing, it can be seen from outside;
 * - `inside`: cortex, white matter and other parts inside or below them. For the brainstem that includes the cerebellum,
 *   whose many folds would draw more attention than the region.
 */
export type Cover = 'surface' | 'inside';

/** Camera direction and cover of one region. */
export interface RegionView {
  direction: Direction;
  cover: Cover;
}

/** The opening three-quarter view from the front left. */
export const HOME_DIRECTION: Direction = [1, 0.42, 0.62];

export const REGION_VIEWS: Readonly<Record<RegionId, RegionView>> = {
  'frontal-lobe': { direction: [0.9, 0.45, 0.75], cover: 'surface' },
  'prefrontal-cortex': { direction: [0.7, 0.3, 1], cover: 'surface' },
  'motor-cortex': { direction: [1, 0.6, 0.25], cover: 'surface' },
  'parietal-lobe': { direction: [0.9, 0.6, -0.6], cover: 'surface' },
  'somatosensory-cortex': { direction: [1, 0.6, -0.1], cover: 'surface' },
  'temporal-lobe': { direction: [1, 0.02, 0.15], cover: 'surface' },
  'occipital-lobe': { direction: [0.7, 0.25, -1], cover: 'surface' },
  insula: { direction: [1, 0.12, 0.3], cover: 'inside' },
  'cingulate-cortex': { direction: [1, 0.35, 0.45], cover: 'inside' },
  'corpus-callosum': { direction: [1, 0.5, 0.5], cover: 'inside' },
  thalamus: { direction: [1, 0.3, 0.5], cover: 'inside' },
  hypothalamus: { direction: [1, 0.1, 0.6], cover: 'inside' },
  hippocampus: { direction: [1, 0.35, 0.6], cover: 'inside' },
  amygdala: { direction: [0.8, 0.15, 1], cover: 'inside' },
  'basal-ganglia': { direction: [1, 0.25, 0.6], cover: 'inside' },
  ventricles: { direction: [1, 0.35, 0.5], cover: 'inside' },
  cerebellum: { direction: [0.8, 0.05, -1], cover: 'surface' },
  midbrain: { direction: [1, 0.1, 0.5], cover: 'inside' },
  pons: { direction: [1, 0.02, 0.6], cover: 'inside' },
  medulla: { direction: [1, -0.05, 0.5], cover: 'inside' },
};
