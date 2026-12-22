/**
 * Citations shared by several brain regions. How much of each page was read is noted in docs/link-check.md.
 * Citations used by a single region are written next to that region.
 */
import type { SourceLink } from '../../sources.ts';

/** Builds a link to a chapter of the open textbook Neuroscience Online. */
function textbook(title: string, section: number, chapter: string): SourceLink {
  return {
    title,
    publisher: 'Neuroscience Online, UTHealth Houston',
    url: `https://nba.uth.tmc.edu/neuroscience/m/s${section}/chapter${chapter}.html`,
  };
}

export const SOMATOSENSORY_PROCESSES = textbook('Somatosensory Processes', 2, '05');
export const VISUAL_PATHWAYS = textbook('Visual Processing: Cortical Pathways', 2, '15');
export const DESCENDING_PATHWAYS = textbook('Spinal Reflexes and Descending Motor Pathways', 3, '02');
export const AUTONOMIC_CONTROL = textbook('Central Control of the Autonomic Nervous System and Thermoregulation', 4, '03');
export const HIGHER_CORTICAL_FUNCTIONS = textbook('Higher Cortical Functions: Association and Executive Processing', 4, '09');
export const HYPOTHALAMUS_STRUCTURE = textbook('Hypothalamus: Structural Organization', 4, '01');
export const PITUITARY_CONTROL = textbook('Hypothalamic Control of Pituitary Hormone', 4, '02');
export const HIPPOCAMPUS_CHAPTER = textbook('Limbic System: Hippocampus', 4, '05');
export const AMYGDALA_CHAPTER = textbook('Limbic System: Amygdala', 4, '06');
export const OLFACTION_CHAPTER = textbook('Chemical Senses: Olfaction and Gustation', 2, '09');

export const MAPPING_THE_BRAIN: SourceLink = {
  title: 'Mapping the Brain',
  publisher: 'BrainFacts/SfN',
  url: 'https://www.brainfacts.org/brain-anatomy-and-function/anatomy/2012/mapping-the-brain',
};

export const LOBES_OF_THE_BRAIN: SourceLink = {
  title: 'Lobes of the brain',
  publisher: 'Queensland Brain Institute, University of Queensland',
  url: 'https://qbi.uq.edu.au/brain/brain-anatomy/lobes-brain',
};

export const WHERE_MEMORIES_ARE_STORED: SourceLink = {
  title: 'Where are memories stored in the brain?',
  publisher: 'Queensland Brain Institute, University of Queensland',
  url: 'https://qbi.uq.edu.au/memory/where-are-memories-stored',
};

export const PHINEAS_GAGE: SourceLink = {
  title: 'Mapping Connectivity Damage in the Case of Phineas Gage',
  publisher: 'PLoS ONE (Van Horn et al., 2012)',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3353935/',
};

export const LEGACY_OF_HM: SourceLink = {
  title: 'The Legacy of Patient H.M. for Neuroscience',
  publisher: 'Neuron (Squire, 2009)',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2649674/',
};

export const RESPIRATORY_CONTROL: SourceLink = {
  title: 'The respiratory control mechanisms in the brainstem and spinal cord: integrative views of the neuroanatomy and neurophysiology',
  publisher: 'The Journal of Physiological Sciences (Ikeda et al., 2017)',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5368202/',
};

export const SLEEP_AND_WAKEFULNESS: SourceLink = {
  title: 'Control of Sleep and Wakefulness',
  publisher: 'Physiological Reviews (Brown et al., 2012)',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3621793/',
};
