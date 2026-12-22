/**
 * Datasets behind the 3D model, in short. CREDITS.md in the repository has the complete record.
 */

/** One dataset with its licence. */
export interface ModelSource {
  title: string;
  authors: string;
  url: string;
  licence: { name: string; url: string };
}

const CC0 = { name: 'CC0 1.0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' };
/** Licence of the Allen atlas, and of our model because it contains parts of that atlas. */
export const CC_BY = { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' };

export const CREDITS_URL = 'https://github.com/ArrayPowerPlay/open-brain-atlas/blob/main/CREDITS.md';

export const MODEL_SOURCES: readonly ModelSource[] = [
  {
    title: 'Allen Human Reference Atlas – 3D, 2020',
    authors: 'Ding et al. © 2019 Allen Institute for Brain Science',
    url: 'https://community.brain-map.org/t/allen-human-reference-atlas-3d-2020-new/405',
    licence: CC_BY,
  },
  {
    title: 'The Midnight Scan Club, participant MSC01 (OpenNeuro ds000224)',
    authors: 'Gordon et al., 2017',
    url: 'https://openneuro.org/datasets/ds000224',
    licence: CC0,
  },
  {
    title: '7 Tesla MRI of the ex vivo human brain at 100 micron resolution (OpenNeuro ds002179)',
    authors: 'Edlow et al., 2019',
    url: 'https://openneuro.org/datasets/ds002179',
    licence: CC0,
  },
];
