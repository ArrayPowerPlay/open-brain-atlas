/**
 * Textbook chapters and reviews cited by the lesson scenes that are not part of the reading list.
 * Every page was opened and read; docs/link-check.md says how much of it.
 */
import type { SourceLink } from '../sources.ts';

/** Builds a link to a chapter of the open textbook "Neuroscience Online", section 1 if no other is given. */
const uthealth = (title: string, chapter: string, section = 1): SourceLink => ({
  title,
  publisher: 'Neuroscience Online, UTHealth Houston',
  url: `https://nba.uth.tmc.edu/neuroscience/m/s${section}/chapter${chapter}.html`,
});

/** Builds a link to an article of BrainFacts.org. */
const brainFacts = (title: string, path: string): SourceLink => ({ title, publisher: 'BrainFacts.org', url: `https://www.brainfacts.org/${path}` });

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
/** The source of the first of BRAIN_NOTES (brainNotes.ts): every lesson on the 3D brain names it. */
export const WHOLE_BRAIN_ACTIVE: SourceLink = {
  title: 'Do we only use 10 percent of our brain?',
  publisher: 'MIT McGovern Institute',
  url: 'https://mcgovern.mit.edu/2024/01/26/do-we-use-only-10-percent-of-our-brain/',
};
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
export const UTH_AMINES = uthealth('Biogenic Amine Neurotransmitters', '12');
export const UTH_AMINO_ACIDS = uthealth('Amino Acid Neurotransmitters', '13');
export const UTH_REFLEXES = uthealth('Spinal Reflexes and Descending Motor Pathways', '02', 3);
export const UTH_HIPPOCAMPUS = uthealth('Limbic System: Hippocampus', '05', 4);
export const UTH_AMYGDALA = uthealth('Limbic System: Amygdala', '06', 4);
export const UTH_MEMORY = uthealth('Learning and Memory', '07', 4);
export const UTH_ASSOCIATION = uthealth('Higher Cortical Functions: Association and Executive Processing', '09', 4);

export const BF_NEUROTRANSMITTERS = brainFacts(
  'Classical Neurotransmitters: Brain Communicators',
  'brain-anatomy-and-function/cells-and-circuits/2012/classical-neurotransmitters-brain-communicators',
);
export const BF_PATIENT_HM = brainFacts('The Curious Case of Patient H.M.', 'in-the-lab/tools-and-techniques/2018/the-curious-case-of-patient-hm-082818');
export const BF_SHAPE_OF_MEMORIES = brainFacts('The Shape of Our Memories', 'thinking-sensing-and-behaving/learning-and-memory/2025/the-shape-of-our-memories-101625');
export const BF_FEAR = brainFacts('How Fear Responses Shape Our Actions', 'thinking-sensing-and-behaving/emotions-stress-and-anxiety/2024/how-fear-responses-shape-our-actions-031324');
export const BF_STRESS = brainFacts('Stress, the Brain, and the Body', 'brain-anatomy-and-function/body-systems/2022/stress-the-brain-and-body-102822');
export const BF_ATTENTION = brainFacts('Attention and Focus', 'thinking-sensing-and-behaving/thinking-and-awareness/2022/attention-and-focus-082922');
export const BF_DECISIONS = brainFacts('Decision-Making', 'thinking-sensing-and-behaving/thinking-and-awareness/2023/decision-making');
export const BF_SLEEP_REGULATION = brainFacts('How Is Sleep Regulated?', 'thinking-sensing-and-behaving/sleep/2012/how-is-sleep-regulated');
export const BF_WHAT_IS_SLEEP = brainFacts('What on Earth Is Sleep?', 'thinking-sensing-and-behaving/sleep/2022/what-on-earth-is-sleep-102522');
export const BF_SLEEP_MEMORY = brainFacts("The Secret to Memory: A Good Night's Sleep", 'thinking-sensing-and-behaving/sleep/2015/the-secret-to-memory-a-good-nights-sleep');
export const NHLBI_SLEEP_STAGES: SourceLink = {
  title: 'How Sleep Works: Sleep Phases and Stages',
  publisher: 'National Heart, Lung, and Blood Institute (NIH)',
  url: 'https://www.nhlbi.nih.gov/health/sleep/stages-of-sleep',
};
export const REM_SLEEP_CORE = article('REM Sleep at its Core – Circuits, Neurotransmitters, and Pathophysiology', 'Frontiers in Neurology (Fraigne et al., 2015)', 4448509);
export const FUNCTIONS_OF_SLEEP = article('The functions of sleep: A cognitive neuroscience perspective', 'PNAS (Simon et al., 2022)', 9636951);
export const DREAMS_AND_SENSES = article('Influencing dreams through sensory stimulation: A systematic review', 'Sleep Medicine Reviews (Salvesen et al., 2024)', 11009489);
export const DREAMING_HOT_ZONE: SourceLink = {
  title: 'Research shows “hot zone” that’s active during dreaming',
  publisher: 'University of Wisconsin–Madison',
  url: 'https://news.wisc.edu/research-shows-hot-zone-thats-active-during-dreaming/',
};
export const NEURAL_CORRELATES_OF_DREAMING = article('The neural correlates of dreaming', 'Nature Neuroscience (Siclari et al., 2017)', 5462120);
export const BRAIN_CLEARANCE = article('Brain clearance is reduced during sleep and anesthesia', 'Nature Neuroscience (Miao et al., 2024)', 11156584);
export const TMR_META_ANALYSIS = article('Promoting memory consolidation during sleep: A meta-analysis of targeted memory reactivation', 'Psychological Bulletin (Hu et al., 2020)', 7144680);
export const ODOR_CUES: SourceLink = {
  title: 'Odor cues during slow-wave sleep prompt declarative memory consolidation',
  publisher: 'Science (Rasch et al., 2007), abstract',
  url: 'https://doi.org/10.1126/science.1138581',
};
export const SLEEP_MEMORY_ROBUST: SourceLink = {
  title: 'How robust are sleep-mediated memory benefits?',
  publisher: 'Current Opinion in Neurobiology (Cordi & Rasch, 2021), abstract',
  url: 'https://doi.org/10.1016/j.conb.2020.06.002',
};
export const BF_AGEING = brainFacts('How the Brain Changes With Age', 'thinking-sensing-and-behaving/aging/2019/how-the-brain-changes-with-age-083019');
export const BF_PLASTIC_BRAIN = brainFacts('The Plastic Brain', 'thinking-sensing-and-behaving/childhood-and-adolescence/2019/the-plastic-brain-092719');
export const BF_TEEN_BRAIN = brainFacts('The Teen Brain in a Grown-Up World', 'thinking-sensing-and-behaving/childhood-and-adolescence/2019/the-teen-brain-in-a-grown-up-world-041919');
export const BF_STROKE = brainFacts('What Are the Different Types of Stroke and How Do They Affect the Brain?', 'diseases-and-disorders/injury/2018/what-are-the-different-types-of-stroke-and-how-do-they-affect-the-brain-111918');
export const BF_ALZHEIMERS = brainFacts("Alzheimer's Disease", 'diseases-and-disorders/neurodegenerative-disorders/2012/alzheimers-disease');
export const BF_PARKINSONS = brainFacts("Parkinson's Disease", 'diseases-and-disorders/neurodegenerative-disorders/2012/parkinsons-disease');
export const NHLBI_STROKE: SourceLink = { title: 'What Is a Stroke?', publisher: 'National Heart, Lung, and Blood Institute (NIH)', url: 'https://www.nhlbi.nih.gov/health/stroke' };
export const BRAIN_FACTS_BOOK = brainFacts('Brain Facts: A Primer on the Brain and Nervous System (8th edition)', 'the-brain-facts-book');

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
export const ISCHAEMIC_STROKE = article(
  'Understanding the Pathophysiology of Ischemic Stroke',
  'Biomolecules (Salaudeen et al., 2024)',
  10968326,
);
export const UTH_BASAL_GANGLIA_DISORDERS = uthealth('Disorders of the Motor System', '06', 3);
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

export const UTH_TOUCH = uthealth('Somatosensory Systems', '02', 2);
export const UTH_CEREBELLUM = uthealth('Cerebellum', '05', 3);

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
/** Section 5: the startle reflex is generated in the brainstem; its primary circuit, through the pons, is only mapped in rats. */
export const STARTLE_REFLEX = article(
  'Prepulse Inhibition of the Auditory Startle Reflex Assessment as a Hallmark of Brainstem Sensorimotor Gating Mechanisms',
  'Brain Sciences (Gómez-Nieto et al., 2020)',
  7563436,
);
export const PYRAMIDAL_CELLS = article(
  'Pyramidal Cells in Prefrontal Cortex of Primates: Marked Differences in Neuronal Structure Among Species',
  'Frontiers in Neuroanatomy (Elston et al., 2011)',
  3039119,
);

/** Builds a link to an article on BrainFacts.org about sensing, thinking and behaving. */
const senses = (title: string, path: string): SourceLink => ({
  title,
  publisher: 'BrainFacts.org',
  url: `https://www.brainfacts.org/thinking-sensing-and-behaving/${path}`,
});

export const UTH_SOMATOSENSORY_PATHWAYS = uthealth('Somatosensory Pathways', '04', 2);
export const UTH_SOMATOSENSORY_PROCESSES = uthealth('Somatosensory Processes', '05', 2);
export const UTH_PAIN = uthealth('Pain Tracts and Sources', '07', 2);
export const UTH_PAIN_MODULATION = uthealth('Pain Modulation and Mechanisms', '08', 2);
/** Its questions say that all senses but smell pass through the thalamus. */
export const UTH_HEARING_PATHWAYS = uthealth('Auditory System: Pathways and Reflexes', '13', 2);
export const UTH_VISUAL_PROCESSING = uthealth('Visual Processing: Cortical Pathways', '15', 2);
export const UTH_MOTOR_UNITS = uthealth('Motor Units and Muscle Receptors', '01', 3);
export const BF_TOUCH = senses('The Neuroscience of Touch and Pain', 'touch/2020/the-neuroscience-of-touch-and-pain-013020');
export const BF_VISION = senses('A Look Inside Vision', 'vision/2020/a-look-inside-vision-013120');
export const BF_HEARING = senses('How Hearing Works', 'hearing/2020/how-hearing-works-011020');
export const BF_LANGUAGE = senses('The Foundations of Language Processing', 'language/2012/language-processing');
export const BF_MOVEMENT = senses('Performing Complex Movements', 'movement/2012/complex-movements');
export const BF_CEREBELLUM: SourceLink = {
  title: 'The Cerebellum',
  publisher: 'BrainFacts.org',
  url: 'https://www.brainfacts.org/archives/2012/the-cerebellum',
};

export const WHITE_MATTER_REVIEW = article(
  'A narrative review of the anatomy and function of the white matter tracts in language production and comprehension',
  'Frontiers in Human Neuroscience (Shekari & Nozari, 2023)',
  10083342,
);
export const MOTOR_CORTEX_NETWORK = article(
  'A somato-cognitive action network alternates with effector regions in motor cortex',
  'Nature (Gordon et al., 2023)',
  10172144,
);
