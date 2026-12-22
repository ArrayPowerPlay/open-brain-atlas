/**
 * Citations used by the quiz that are not exported by the brain region content. Each page was opened and the cited
 * point was found in it.
 */
import type { SourceLink } from '../sources.ts';

/** Builds a link to an article in PubMed Central. */
function article(title: string, publisher: string, pmcId: number): SourceLink {
  return { title, publisher, url: `https://pmc.ncbi.nlm.nih.gov/articles/PMC${pmcId}/` };
}

export const BROCA_AREA = article(
  'Broca’s Area Is Not a Natural Kind',
  'Trends in Cognitive Sciences (Fedorenko & Blank, 2020)',
  7211504,
);
export const MOTOR_MAP_2023 = article(
  'A somato-cognitive action network alternates with effector regions in motor cortex',
  'Nature (Gordon et al., 2023)',
  10172144,
);
export const SPATIAL_NEGLECT = article('The anatomy of spatial neglect', 'Neuropsychologia (Karnath & Rorden, 2012)', 3348466);
export const CINGULATE_REVIEW = article(
  'The cingulate cortex and limbic systems for emotion, action, and memory',
  'Brain Structure and Function (Rolls, 2019)',
  6875144,
);
export const COGNITIVE_THALAMUS = article(
  'The Cognitive Thalamus as a Gateway to Mental Representations',
  'The Journal of Neuroscience (Wolff & Vann, 2019)',
  6325267,
);
export const TAXI_DRIVERS = article(
  'Navigation-related structural change in the hippocampi of taxi drivers',
  'PNAS (Maguire et al., 2000)',
  18253,
);
export const FEAR_AND_FACES = article(
  'Fear, Faces, and the Human Amygdala',
  'Current Opinion in Neurobiology (Adolphs, 2008)',
  2580742,
);
export const VENTRICLE_ENLARGEMENT = article(
  'Exploring mechanisms of ventricular enlargement in idiopathic normal pressure hydrocephalus: a role of cerebrospinal fluid dynamics and motile cilia',
  'Fluids and Barriers of the CNS (Yamada et al., 2021)',
  8056523,
);
export const FLUID_CIRCULATION = article(
  'A new look at cerebrospinal fluid circulation',
  'Fluids and Barriers of the CNS (Brinker et al., 2014)',
  4016637,
);
export const PERIAQUEDUCTAL_GRAY = article(
  'The contribution of periaqueductal gray in the regulation of physiological and pathological behaviors',
  'Frontiers in Neuroscience (Zhang et al., 2024)',
  11034386,
);
export const LOCKED_IN_SYNDROME = article(
  'Locked-in syndrome revisited',
  'Therapeutic Advances in Neurological Disorders (Schnetzer et al., 2023)',
  10064471,
);

export const LIMBIC_SYSTEM: SourceLink = {
  title: 'The limbic system',
  publisher: 'Queensland Brain Institute, University of Queensland',
  url: 'https://qbi.uq.edu.au/brain/brain-anatomy/limbic-system',
};
