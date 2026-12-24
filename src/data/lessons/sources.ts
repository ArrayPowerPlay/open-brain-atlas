/**
 * Textbook chapters and reviews cited by the lesson scenes that are not part of the reading list.
 * Every page was opened and read; docs/link-check.md says how much of it.
 */
import type { SourceLink } from '../sources.ts';

/** Builds a link to a chapter of the open textbook "Neuroscience Online", section 1. */
const uthealth = (title: string, chapter: string, section = 1): SourceLink => ({
  title,
  publisher: 'Neuroscience Online, UTHealth Houston',
  url: `https://nba.uth.tmc.edu/neuroscience/m/s${section}/chapter${chapter}.html`,
});

/** Builds a link to an article in PubMed Central. */
const article = (title: string, publisher: string, id: number): SourceLink => ({
  title,
  publisher,
  url: `https://pmc.ncbi.nlm.nih.gov/articles/PMC${id}/`,
});

export const UTH_INTRO: SourceLink = {
  title: 'Introduction to Neurons and Neuronal Networks',
  publisher: 'Neuroscience Online, UTHealth Houston',
  url: 'https://nba.uth.tmc.edu/neuroscience/m/s1/introduction.html',
};
/** Chapter 1 of section 2, "Sensory Systems". */
export const UTH_NERVOUS_SYSTEM: SourceLink = {
  title: 'Overview of the Nervous System',
  publisher: 'Neuroscience Online, UTHealth Houston',
  url: 'https://nba.uth.tmc.edu/neuroscience/m/s2/chapter01.html',
};
/** Chapter 13 of section 2. Its questions say that all senses but smell pass through the thalamus. */
export const UTH_HEARING_PATHWAYS: SourceLink = {
  title: 'Auditory System: Pathways and Reflexes',
  publisher: 'Neuroscience Online, UTHealth Houston',
  url: 'https://nba.uth.tmc.edu/neuroscience/m/s2/chapter13.html',
};
/** The source of the first of BRAIN_NOTES (brainNotes.ts): every lesson on the 3D brain names it. */
export const WHOLE_BRAIN_ACTIVE: SourceLink = {
  title: 'Do we only use 10 percent of our brain?',
  publisher: 'MIT McGovern Institute',
  url: 'https://mcgovern.mit.edu/2024/01/26/do-we-use-only-10-percent-of-our-brain/',
};
export const WHITE_MATTER_REVIEW = article(
  'A narrative review of the anatomy and function of the white matter tracts in language production and comprehension', 'Frontiers in Human Neuroscience (2023)', 10083342,
);
export const BF_NEURAL_NETWORKS: SourceLink = {
  title: 'Communicating Across Neural Networks',
  publisher: 'BrainFacts.org',
  url: 'https://www.brainfacts.org/brain-anatomy-and-function/cells-and-circuits/2022/neural-networks-110822',
};
export const UTH_IONIC_MECHANISMS = uthealth('Ionic Mechanisms and Action Potentials', '02');
export const UTH_PROPAGATION = uthealth('Propagation of the Action Potential', '03');
export const UTH_CENTRAL_SYNAPSES = uthealth('Synaptic Transmission in the Central Nervous System', '06');
export const UTH_PLASTICITY = uthealth('Synaptic Plasticity', '07');
export const UTH_CELL_TYPES = uthealth('Organization of Cell Types', '08');
export const UTH_ACETYLCHOLINE = uthealth('Acetylcholine Neurotransmission', '11');
export const UTH_AMINO_ACIDS = uthealth('Amino Acid Neurotransmitters', '13');
export const UTH_REFLEXES = uthealth('Spinal Reflexes and Descending Motor Pathways', '02', 3);

export const MEASURING_POTENTIALS = article(
  'Tools to measure membrane potential of neurons',
  'Biomedical Journal (2022)',
  9661650,
);
export const MYELINATED_AXONS = article(
  'Myelinated axon physiology and regulation of neural circuit function',
  'Glia (Suminaite et al., 2019)',
  6772175,
);
export const SALTATORY_CONDUCTION = article(
  'Saltatory Conduction along Myelinated Axons Involves a Periaxonal Nanocircuit',
  'Cell (Cohen et al., 2020)',
  6978798,
);
export const WHITE_MATTER = article(
  'White Matter Plasticity Keeps the Brain in Tune: Axons Conduct While Glia Wrap',
  'Frontiers in Cellular Neuroscience (Chorghay et al., 2018)',
  6251003,
);
export const AMPA_RECEPTORS = article(
  'AMPA Receptors in Synaptic Plasticity, Memory Function, and Brain Diseases',
  'Cellular and Molecular Neurobiology (de León-López et al., 2025)',
  11754374,
);
export const DOPAMINE_PREDICTION_ERROR = article(
  'Dopamine reward prediction error coding',
  'Dialogues in Clinical Neuroscience (Schultz, 2016)',
  4826767,
);
export const GAMMA_OSCILLATIONS = article(
  'Mechanisms of Gamma Oscillations',
  'Annual Review of Neuroscience (Buzsáki & Wang, 2012)',
  4049541,
);
export const CORTICAL_INTERNEURONS = article(
  'Diversity and Function of Somatostatin-Expressing Interneurons in the Cerebral Cortex',
  'International Journal of Molecular Sciences (2019)',
  6627222,
);

/** Builds a link to a chapter of the same textbook outside section 1. */
const uthealthIn = (section: number, title: string, chapter: string): SourceLink => ({
  title,
  publisher: 'Neuroscience Online, UTHealth Houston',
  url: `https://nba.uth.tmc.edu/neuroscience/m/s${section}/chapter${chapter}.html`,
});

export const UTH_TOUCH = uthealthIn(2, 'Somatosensory Systems', '02');
export const UTH_MOTOR_UNITS = uthealthIn(3, 'Motor Units and Muscle Receptors', '01');
export const UTH_CEREBELLUM = uthealthIn(3, 'Cerebellum', '05');

export const QBI_NEURON_TYPES: SourceLink = {
  title: 'Types of neurons',
  publisher: 'Queensland Brain Institute, University of Queensland',
  url: 'https://qbi.uq.edu.au/brain/brain-anatomy/types-neurons',
};
export const SPINAL_INTERNEURONS = article(
  'The Functional Role of Spinal Interneurons Following Traumatic Spinal Cord Injury',
  'Frontiers in Cellular Neuroscience (Zavvarian et al., 2020)',
  7247430,
);
export const PYRAMIDAL_CELLS = article(
  'Pyramidal Cells in Prefrontal Cortex of Primates: Marked Differences in Neuronal Structure Among Species',
  'Frontiers in Neuroanatomy (Elston et al., 2011)',
  3039119,
);
