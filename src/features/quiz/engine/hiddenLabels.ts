/**
 * Pictures and questions of the mode "Hidden labels": a picture shows several regions with covered labels, the
 * visitor recalls one name, uncovers it and judges the own answer.
 */
import { isRegionId, LAYERS, REGIONS, type Layer, type RegionId } from '../../../data/regions/index.ts';
import type { Direction } from '../../brain/scene/regionViews.ts';
import type { QuestionSource } from './mode.ts';

/** The two ways to judge the own answer. */
export const KNEW = 'knew';
export const MISSED = 'missed';
const OPTIONS: readonly string[] = [KNEW, MISSED];

/**
 * One picture of the brain. Only its labelled regions are coloured; everything else stays grey and is not asked.
 * So a picture shows either whole lobes or parts of lobes: with both, one place would have two names.
 */
export interface Figure {
  id: 'lobes' | 'areas' | 'deep' | 'inner-cortex' | 'brainstem';
  /** The regions with a label. They are drawn even when their layer is not among `visibleLayers`. */
  regions: readonly RegionId[];
  visibleLayers: readonly Layer[];
  /** Where the camera stands. */
  direction: Direction;
}

/** Every picture. A region in several pictures is asked in the first of them and is only company in the others. */
export const FIGURES: readonly Figure[] = [
  {
    id: 'lobes',
    regions: ['frontal-lobe', 'parietal-lobe', 'temporal-lobe', 'occipital-lobe', 'cerebellum'],
    visibleLayers: LAYERS,
    direction: [1, 0.22, -0.12],
  },
  {
    id: 'areas',
    regions: ['prefrontal-cortex', 'motor-cortex', 'somatosensory-cortex', 'temporal-lobe', 'occipital-lobe'],
    visibleLayers: LAYERS,
    direction: [1, 0.4, 0.05],
  },
  {
    id: 'deep',
    regions: ['corpus-callosum', 'ventricles', 'basal-ganglia', 'thalamus', 'hippocampus', 'amygdala'],
    visibleLayers: ['deep', 'brainstem-cerebellum'],
    direction: [1, 0.42, 0.62],
  },
  {
    id: 'inner-cortex',
    regions: ['cingulate-cortex', 'insula', 'corpus-callosum', 'cerebellum'],
    visibleLayers: LAYERS,
    direction: [1, 0.35, 0.45],
  },
  {
    id: 'brainstem',
    regions: ['thalamus', 'hypothalamus', 'midbrain', 'pons', 'medulla', 'cerebellum'],
    visibleLayers: ['brainstem-cerebellum'],
    direction: [1, 0.05, 0.4],
  },
];

/** Returns the picture in which a region is asked. */
export function figureOf(id: RegionId): Figure {
  const figure = FIGURES.find(({ regions }) => regions.includes(id));
  if (!figure) throw new Error(`No picture shows the region: ${id}`);
  return figure;
}

/** One card per region. The answer is the visitor's own judgement, so "knew it" always counts as right. */
export const hiddenLabels: QuestionSource = {
  cards: REGIONS.map(({ id }) => ({ id, regionId: id, level: 1 })),
  build: (cardId) => {
    if (!isRegionId(cardId)) throw new Error(`Unknown region id: ${cardId}`);
    return { cardId, regionId: cardId, options: OPTIONS, answer: KNEW };
  },
  isValid: ({ cardId, regionId, options, answer }) =>
    cardId === regionId &&
    answer === KNEW &&
    options.length === OPTIONS.length &&
    OPTIONS.every((option, index) => options[index] === option),
};
