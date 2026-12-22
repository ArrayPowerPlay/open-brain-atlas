/**
 * Textbook chapters and reviews cited by the neuron scenes that are not part of the reading list.
 * Every page was opened and read; docs/link-check.md says how much of it.
 */
import type { SourceLink } from '../sources.ts';

/** Builds a link to a chapter of the open textbook "Neuroscience Online", section 1. */
const uthealth = (title: string, chapter: string): SourceLink => ({
  title,
  publisher: 'Neuroscience Online, UTHealth Houston',
  url: `https://nba.uth.tmc.edu/neuroscience/m/s1/chapter${chapter}.html`,
});

/** Builds a link to an article in PubMed Central. */
const article = (title: string, publisher: string, id: number): SourceLink => ({
  title,
  publisher,
  url: `https://pmc.ncbi.nlm.nih.gov/articles/PMC${id}/`,
});

export const UTH_IONIC_MECHANISMS = uthealth('Ionic Mechanisms and Action Potentials', '02');
export const UTH_PROPAGATION = uthealth('Propagation of the Action Potential', '03');
export const UTH_CENTRAL_SYNAPSES = uthealth('Synaptic Transmission in the Central Nervous System', '06');
export const UTH_PLASTICITY = uthealth('Synaptic Plasticity', '07');
export const UTH_CELL_TYPES = uthealth('Organization of Cell Types', '08');
export const UTH_ACETYLCHOLINE = uthealth('Acetylcholine Neurotransmission', '11');
export const UTH_AMINO_ACIDS = uthealth('Amino Acid Neurotransmitters', '13');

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
