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

/* Articles: hearing-speech */
export const BF_COCKTAIL_PARTY = senses('The Cocktail Party Problem', 'thinking-and-awareness/2013/the-cocktail-party-problem');
export const BF_PATIENT_TAN = senses('Struggling to Speak: The Brain Map of Patient Tan', 'language/2016/struggling-to-speak-the-brain-map-of-patient-tan-062916');
export const BF_SPEECH_MAP = senses(
  'Our Map of Speech Production in the Brain May Need a Revamp',
  'language/2026/our-map-of-speech-production-in-the-brain-may-need-a-revamp-111926',
);
/** Compares the cochlea, where each place answers to its own pitch, with a piano. */
export const UTH_COCHLEA = uthealth('Auditory System: Structure and Function', '12', 2);
export const INFANT_WORD_LEARNING: SourceLink = {
  title: 'Statistical learning by 8-month-old infants',
  publisher: 'Science (Saffran et al., 1996), abstract',
  url: 'https://doi.org/10.1126/science.274.5294.1926',
};
export const SPEECH_SEGMENTATION = article('Statistical learning for speech segmentation: Age-related changes and underlying mechanisms', 'Psychology and Aging (Palmer et al., 2018)', 6233520);
/** Describes how the experiments with invented words are built. */
export const SYLLABLE_STREAMS = article('The Influence of Different Prosodic Cues on Word Segmentation', 'Frontiers in Psychology (Matzinger et al., 2021)', 8007974);
export const BROCA_CASES_SCANNED: SourceLink = {
  title: 'Paul Broca’s historic cases: high resolution MR imaging of the brains of Leborgne and Lelong',
  publisher: 'Brain (Dronkers et al., 2007), abstract',
  url: 'https://doi.org/10.1093/brain/awm042',
};
export const BEYOND_BROCA_WERNICKE: SourceLink = {
  title: 'Broca and Wernicke are dead, or moving past the classic model of language neurobiology',
  publisher: 'Brain and Language (Tremblay & Dick, 2016), abstract',
  url: 'https://doi.org/10.1016/j.bandl.2016.08.004',
};
/** Gives the year in which Wernicke described the area named after him. */
export const WERNICKE_HISTORY: SourceLink = {
  title: 'Carl Wernicke of the Wernicke Area: A Historical Review',
  publisher: 'World Neurosurgery (Ahmad et al., 2024), abstract',
  url: 'https://doi.org/10.1016/j.wneu.2024.02.103',
};
export const WERNICKE_SPEAKING = article('A neural code for generative speech production in human Wernicke’s area', 'Science (Silva et al., 2026), abstract', 13862206);

/* Articles: hand-movement */
export const GRIP_FORCE = article(
  'Stretching the skin immediately enhances perceived stiffness and gradually enhances the predictive control of grip force',
  'eLife (Farajian et al., 2020)',
  7176431,
);
export const GRIP_WITHOUT_FEELING: SourceLink = {
  title: 'Deficits of anticipatory grip force control after damage to peripheral and central sensorimotor systems',
  publisher: 'Human Movement Science (Hermsdörfer et al., 2004), abstract',
  url: 'https://doi.org/10.1016/j.humov.2004.10.005',
};
export const HANDWRITING_BCI_NEWS: SourceLink = {
  title: 'Brain-computer interface creates text on screen by decoding brain signals associated with handwriting',
  publisher: 'Brown University',
  url: 'https://www.brown.edu/news/2021-05-12/handwriting',
};
export const HANDWRITING_BCI_TEXT: SourceLink = {
  title: 'Composing thoughts: mental handwriting produces brain activity that can be turned into text',
  publisher: 'Wu Tsai Neurosciences Institute, Stanford University',
  url: 'https://neuroscience.stanford.edu/node/1538',
};
export const HANDWRITING_BCI = article('High-performance brain-to-text communication via handwriting', 'Nature (Willett et al., 2021), abstract', 8163299);
export const HAND_KNOB_WHOLE_BODY = article(
  'Hand Knob Area of Premotor Cortex Represents the Whole Body in a Compositional Way',
  'Cell (Willett et al., 2020), abstract',
  7166199,
);
export const PRECENTRAL_MOSAIC = article('A mosaic of whole-body representations on the human precentral gyrus', 'Nature (Deo et al., 2026)', 13489936);
export const READINESS_POTENTIAL = article('What Is the Readiness Potential?', 'Trends in Cognitive Sciences (Schurger et al., 2021)', 8192467);

/* Articles: cerebellum-learning */
export const PRISM_DAMAGE: SourceLink = {
  title: 'Throwing while looking through prisms. I. Focal olivocerebellar lesions impair adaptation',
  publisher: 'Brain (Martin et al., 1996), abstract',
  url: 'https://doi.org/10.1093/brain/119.4.1183',
};
export const PRISM_STORAGE: SourceLink = {
  title: 'Throwing while looking through prisms. II. Specificity and storage of multiple gaze-throw calibrations',
  publisher: 'Brain (Martin et al., 1996), abstract',
  url: 'https://doi.org/10.1093/brain/119.4.1199',
};
export const SELF_TICKLE: SourceLink = {
  title: 'Why can’t a person tickle himself?',
  publisher: 'Scientific American (Blakemore)',
  url: 'https://www.scientificamerican.com/article/why-cant-a-person-tickle/',
};
export const ROBOT_TICKLE: SourceLink = {
  title: 'Spatio-temporal prediction modulates the perception of self-produced stimuli',
  publisher: 'Journal of Cognitive Neuroscience (Blakemore et al., 1999), abstract',
  url: 'https://doi.org/10.1162/089892999563607',
};
export const TICKLE_REVIEW = article('The extraordinary enigma of ordinary tickle behavior: Why gargalesis still puzzles neuroscience', 'Science Advances (Kilteni, 2025)', 12101506);
export const LASTING_SKILLS: SourceLink = {
  title: 'How do you remember how to ride a bike? Thank your cerebellum',
  publisher: 'Harvard John A. Paulson School of Engineering and Applied Sciences',
  url: 'https://seas.harvard.edu/news/2024/10/how-do-you-remember-how-ride-bike-thank-your-cerebellum',
};
export const LASTING_SKILLS_STUDY = article('The cerebellum acts as the analog to the medial temporal lobe for sensorimotor memory', 'PNAS (Hadjiosif et al., 2024)', 11494333);
export const CEREBELLUM_REWARD: SourceLink = {
  title: 'Reward signals in the cerebellum: Origins, targets, and functional implications',
  publisher: 'Neuron (Kostadinov & Häusser, 2022), abstract',
  url: 'https://doi.org/10.1016/j.neuron.2022.02.015',
};
export const CEREBELLUM_REWARD_PEOPLE = article(
  'The Human Cerebellum Encodes Temporally Sensitive Reinforcement Learning Signals',
  'The Journal of Neuroscience (Trach et al., 2026), abstract',
  13326866,
);
export const HALF_A_CEREBELLUM = article(
  'Is unilateral cerebellum sufficient? Insights from new cases of cerebellar agenesis and literature review',
  'Psychoradiology (Deng et al., 2024)',
  11253423,
);
/* Articles: ltp-ltd */
export const LTP_ACCIDENT = article('Long-Term Potentiation: The Accidental Discovery', 'Hippocampus (Lømo, 2025)', 11626224);
export const LTP_FIRST_REPORT: SourceLink = {
  title: 'Long-lasting potentiation of synaptic transmission in the dentate area of the anaesthetized rabbit following stimulation of the perforant path',
  publisher: 'The Journal of Physiology (Bliss & Lømo, 1973), abstract',
  url: 'https://doi.org/10.1113/jphysiol.1973.sp010273',
};
export const LTP_50_YEARS = article('Long-term potentiation: 50 years on: past, present and future', 'Philosophical Transactions of the Royal Society B (Abraham et al., 2024)', 11343267);
export const PLASTICITY_RULES = article(
  'Spike Timing Dependent Plasticity: A Consequence of More Fundamental Learning Rules',
  'Frontiers in Computational Neuroscience (Shouval et al., 2010)',
  2922937,
);
export const NMDA_AND_PLACE_LEARNING: SourceLink = {
  title: 'Selective impairment of learning and blockade of long-term potentiation by an N-methyl-D-aspartate receptor antagonist, AP5',
  publisher: 'Nature (Morris et al., 1986), abstract',
  url: 'https://doi.org/10.1038/319774a0',
};
export const LEARNING_INDUCES_LTP: SourceLink = {
  title: 'Learning induces long-term potentiation in the hippocampus',
  publisher: 'Science (Whitlock et al., 2006), abstract',
  url: 'https://doi.org/10.1126/science.1128134',
};
export const MEMORY_OFF_AND_ON: SourceLink = {
  title: 'How to Erase a Memory – And Restore It',
  publisher: 'University of California San Diego',
  url: 'https://biology.ucsd.edu/about/news/article_060114.html',
};

/* Articles: hebbian-stdp */
export const STDP_IN_CULTURE: SourceLink = {
  title: 'Synaptic modifications in cultured hippocampal neurons: dependence on spike timing, synaptic strength, and postsynaptic cell type',
  publisher: 'Journal of Neuroscience (Bi & Poo, 1998), abstract',
  url: 'https://doi.org/10.1523/JNEUROSCI.18-24-10464.1998',
};
export const STDP_AND_CALCIUM = article('Calcium and Spike Timing-Dependent Plasticity', 'Frontiers in Cellular Neuroscience (Inglebert & Debanne, 2021)', 8488271);
export const STIMULUS_TIMING: SourceLink = {
  title: 'Stimulus timing-dependent plasticity in cortical processing of orientation',
  publisher: 'Neuron (Yao & Dan, 2001), abstract',
  url: 'https://doi.org/10.1016/S0896-6273(01)00460-3',
};
export const PLASTICITY_OVER_SECONDS = article(
  'Bidirectional synaptic plasticity rapidly modifies hippocampal representations',
  'eLife (Milstein et al., 2021)',
  8776257,
);

/* Articles: dopamine-prediction-error */
export const BF_DOPAMINE = brainFacts(
  'Discovering Dopamine’s Role in Reward Prediction Error',
  'brain-anatomy-and-function/genes-and-molecules/2021/discovering-dopamines-role-in-reward-prediction-error-122121',
);
export const DOPAMINE_CAUSES_LEARNING = article('A causal link between prediction errors, dopamine neurons and learning', 'Nature Neuroscience (Steinberg et al., 2013)', 3705924);
export const DOPAMINE_AND_CHOICES: SourceLink = {
  title: 'Dopamine-dependent prediction errors underpin reward-seeking behaviour in humans',
  publisher: 'Nature (Pessiglione et al., 2006), abstract',
  url: 'https://doi.org/10.1038/nature05051',
};
export const TASTE_WITHOUT_DOPAMINE: SourceLink = {
  title: 'What is the role of dopamine in reward: hedonic impact, reward learning, or incentive salience?',
  publisher: 'Brain Research Reviews (Berridge & Robinson, 1998), abstract',
  url: 'https://doi.org/10.1016/S0165-0173(98)00019-8',
};
export const LIKING_AND_WANTING: SourceLink = {
  title: 'Liking, wanting, and the incentive-sensitization theory of addiction',
  publisher: 'American Psychologist (Berridge & Robinson, 2016), abstract',
  url: 'https://doi.org/10.1037/amp0000059',
};
export const DOPAMINE_BEYOND_REWARD = article('Dopamine, Prediction Error and Beyond', 'The Neuroscientist (Diederen & Fletcher, 2021)', 7804370);
export const DOPAMINE_AND_CAUSES: SourceLink = {
  title: 'Mesolimbic dopamine release conveys causal associations',
  publisher: 'Science (Jeong et al., 2022), abstract',
  url: 'https://doi.org/10.1126/science.abq6740',
};
export const DOPAMINE_AND_CONTINGENCY: SourceLink = {
  title: 'Prospective contingency explains behavior and dopamine signals during associative learning',
  publisher: 'Nature Neuroscience (Qian et al., 2025), abstract',
  url: 'https://doi.org/10.1038/s41593-025-01915-4',
};
export const DOPAMINE_DEBATE: SourceLink = {
  title: 'Reward-learning algorithm hardwired into dopamine circuit',
  publisher: 'The Transmitter',
  url: 'https://www.thetransmitter.org/systems-neuroscience/reward-learning-algorithm-hardwired-into-dopamine-circuit/',
};
/* Articles: synapse */
export const UTH_TRANSMITTER_RELEASE = uthealth('Mechanisms of Neurotransmitter Release', '05');
export const BERNARD_KATZ: SourceLink = {
  title: 'Sir Bernard Katz: Facts',
  publisher: 'NobelPrize.org',
  url: 'https://www.nobelprize.org/prizes/medicine/1970/katz/facts/',
};
export const RELEASE_PROBABILITY = article(
  'Molecular Machines Regulating the Release Probability of Synaptic Vesicles at the Active Zone',
  'Frontiers in Synaptic Neuroscience (Körber & Kuner, 2016)',
  4773589,
);
export const UNRELIABLE_SYNAPSES = article(
  'An evaluation of causes for unreliability of synaptic transmission',
  'PNAS (Allen & Stevens, 1994), abstract',
  45023,
);
export const SOUP_AND_SPARKS: SourceLink = {
  title: 'Henry Dale and the Discovery of Chemical Synaptic Transmission',
  publisher: 'European Neurology (Todman, 2008)',
  url: 'https://doi.org/10.1159/000145336',
};
export const ELECTRICAL_SYNAPSES = article(
  'Function and Plasticity of Electrical Synapses in the Mammalian Brain: Role of Non-Junctional Mechanisms',
  'Biology (Curti et al., 2022)',
  8773336,
);

/* Articles: excitation-inhibition */
export const GLYCINE_HISTORY = article(
  'Early History of Glycine Receptor Biology in Mammalian Spinal Cord Circuits',
  'Frontiers in Molecular Neuroscience (Callister & Graham, 2010)',
  2889717,
);
export const BALANCED_CORTEX = article('Synaptic E-I Balance Underlies Efficient Neural Coding', 'Frontiers in Neuroscience (Zhou & Yu, 2018)', 5801300);
export const INHIBITION_REVIEW = article('How inhibition shapes cortical activity', 'Neuron (Isaacson & Scanziani, 2011), abstract', 3236361);
export const GABA_IN_YOUNG_BRAINS = article(
  'Refuting the challenges of the developmental shift of polarity of GABA actions: GABA more exciting than ever!',
  'Frontiers in Cellular Neuroscience (Ben-Ari et al., 2012)',
  3428604,
);
export const GABA_ARTIFACT = article(
  'Excitatory GABA: How a Correct Observation May Turn Out to be an Experimental Artifact',
  'Frontiers in Pharmacology (Bregestovski & Bernard, 2012)',
  3329772,
);
export const GABA_IN_LIVING_PUPS: SourceLink = {
  title: 'GABA depolarizes immature neurons and inhibits network activity in the neonatal neocortex in vivo',
  publisher: 'Nature Communications (Kirmse et al., 2015), abstract',
  url: 'https://doi.org/10.1038/ncomms8750',
};
export const SYNAPSE_COUNT: SourceLink = {
  title: 'Total number and distribution of inhibitory and excitatory synapses on hippocampal CA1 pyramidal cells',
  publisher: 'Neuroscience (Megías et al., 2001), abstract',
  url: 'https://doi.org/10.1016/S0306-4522(00)00496-6',
};

/* Articles: neurotransmitters */
export const CAFFEINE_AND_ADENOSINE = article(
  'Adenosine, caffeine, and sleep–wake regulation: state of the science and perspectives',
  'Journal of Sleep Research (Reichert et al., 2022)',
  9541543,
);
export const BF_DOPAMINE_MOVEMENT = senses('Dopamine and Movement', 'movement/2015/dopamine-and-movement');
export const NOBEL_2000: SourceLink = {
  title: 'The Nobel Prize in Physiology or Medicine 2000: Press release',
  publisher: 'NobelPrize.org',
  url: 'https://www.nobelprize.org/prizes/medicine/2000/press-release/',
};
export const COTRANSMISSION = article('General Principles of Neuronal Co-transmission: Insights From Multiple Model Systems', 'Frontiers in Neural Circuits (Svensson et al., 2019)', 6352749);
export const LOCUS_COERULEUS = article(
  'Locus Coeruleus Norepinephrine in Learned Behavior: Anatomical Modularity and Spatiotemporal Integration in Targets',
  'Frontiers in Neural Circuits (Breton-Provencher et al., 2021)',
  8215268,
);
export const SEROTONIN_DIVERSITY = article(
  'Functional Diversity of Serotonin Neurons in the Dorsal and Median Raphe Nuclei in Emotional Responses',
  'Neuropsychopharmacology Reports (Ohmura & Nagayasu, 2025)',
  12010045,
);

/* Articles: network-firing */
export const BERGER_REVIEW = article(
  'An appraisal to Hans Berger by the time of his 150th birthday: the human EEG and tales of blood flow, heat and brain waves',
  'Arquivos de Neuro-Psiquiatria (Caeira et al., 2023)',
  10756801,
);
export const GAMMA_WITH_LIGHT = article('Driving fast-spiking cells induces gamma rhythm and controls sensory responses', 'Nature (Cardin et al., 2009)', 3655711);
export const GAMMA_IN_VISION = article('Gamma rhythms in the visual cortex: functions and mechanisms', 'Cognitive Neurodynamics (Han et al., 2022)', 9279528);
export const ALPHA_AND_EYES = article('Visual Modulation of Resting State α Oscillations', 'eNeuro (Webster & Ro, 2020)', 6944479);
/* Articles: reflex-arc */
export const SHERRINGTON_NOBEL: SourceLink = {
  title: 'Inhibition as a Coordinative Factor',
  publisher: 'Nobel Lecture (Charles Sherrington, 1932), NobelPrize.org',
  url: 'https://www.nobelprize.org/prizes/medicine/1932/sherrington/lecture/',
};
export const REFLEX_TRAINING = article(
  'Operant conditioning of spinal reflexes: from basic science to clinical therapy',
  'Frontiers in Integrative Neuroscience (Thompson & Wolpaw, 2014)',
  3957063,
);
export const ARM_REFLEX_FIXED = article(
  'The nociceptive withdrawal reflex does not adapt to joint position change and short-term motor practice',
  'F1000Research (Eckert & Riley, 2013)',
  3886789,
);
export const ARM_REFLEX_ADAPTS: SourceLink = {
  title: 'Withdrawal reflexes in the upper limb adapt to arm posture and stimulus location',
  publisher: 'Muscle & Nerve (Peterson et al., 2014), abstract',
  url: 'https://doi.org/10.1002/mus.23987',
};

/* Articles: brain-map */
export const BRAIN_FOLDING = article('Physical biology of human brain development', 'Frontiers in Cellular Neuroscience (Budday et al., 2015)', 4495345);
export const PHRENOLOGY_TEST = article('An empirical, 21st century evaluation of phrenology', 'Cortex (Parker Jones et al., 2018)', 6143440);
export const CORTEX_PARCELLATION = article('A multi-modal parcellation of human cerebral cortex', 'Nature (Glasser et al., 2016)', 4990127);
export const SPLIT_BRAIN_REVIEW = article(
  'Split-Brain: What We Know Now and Why This is Important for Understanding Consciousness',
  'Neuropsychology Review (de Haan et al., 2020)',
  7305066,
);
export const NETWORK_NAMES = article(
  'Towards a Universal Taxonomy of Macro-scale Functional Human Brain Networks',
  'Brain Topography (Uddin et al., 2019), abstract',
  7325607,
);

/* Articles: touch-pain */
export const UTH_PAIN_PRINCIPLES = uthealth('Pain Principles', '06', 2);
export const TOUCH_GENE_NEWS: SourceLink = {
  title: '“Sixth sense” may be more than just a feeling',
  publisher: 'National Center for Complementary and Integrative Health (NIH)',
  url: 'https://www.nccih.nih.gov/news/press-releases/sixth-sense-may-be-more-than-just-a-feeling',
};
export const TOUCH_GENE = article('The Role of PIEZO2 in Human Mechanosensation', 'New England Journal of Medicine (Chesler et al., 2016), abstract', 5911918);
export const GATE_THEORY_50 = article(
  'The golden anniversary of Melzack and Wall’s gate control theory of pain: Celebrating 50 years of pain research and management',
  'Pain Research & Management (Katz & Rosenbloom, 2015)',
  4676495,
);
export const PLACEBO_META = article(
  'Meta-analysis of neural systems underlying placebo analgesia from individual participant fMRI data',
  'Nature Communications (Zunhammer et al., 2021)',
  7925520,
);
export const PLACEBO_SPINAL: SourceLink = {
  title: 'Direct evidence for spinal cord involvement in placebo analgesia',
  publisher: 'Science (Eippert et al., 2009), abstract',
  url: 'https://doi.org/10.1126/science.1180142',
};
export const PAIN_SIGNATURE = article('An fMRI-based neurologic signature of physical pain', 'New England Journal of Medicine (Wager et al., 2013), abstract', 3691100);
export const S1_AND_PAIN = article(
  'Human primary somatosensory cortex is differentially involved in vibrotaction and nociception',
  'Journal of Neurophysiology (Lenoir et al., 2017), abstract',
  5498736,
);
export const GATE_SIMULATION: SourceLink = {
  title: 'Primary Afferent Depolarization and the Gate Control Theory of Pain: A Tutorial Simulation',
  publisher: 'Journal of Undergraduate Neuroscience Education (Heitler, 2023), abstract',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10768827/',
};
export const GATE_REVIEW = article('Constructing and deconstructing the gate theory of pain', 'Pain (Mendell, 2014), abstract', 4009371);
export const REJECTION_AND_PAIN = article(
  'Social rejection shares somatosensory representations with physical pain',
  'PNAS (Kross et al., 2011), abstract',
  3076808,
);

/* Articles: vision */
export const UTH_EYE = uthealth('Visual Processing: Eye and Retina', '14', 2);
export const BLIND_SPOT_TEST: SourceLink = {
  title: 'Neuroscience for Kids: Vision Experiments',
  publisher: 'University of Washington (Eric Chudler)',
  url: 'https://faculty.washington.edu/chudler/chvision.html',
};
export const BLIND_SPOT_PLACE = article(
  'Did you see it? A Python tool for psychophysical assessment of the human blind spot',
  'PLOS ONE (Ling et al., 2021)',
  8568268,
);
export const HUBEL_NOBEL: SourceLink = {
  title: 'Evolution of Ideas on the Primary Visual Cortex, 1955–1978: A Biased Historical Account',
  publisher: 'Nobel Lecture (David Hubel, 1981), NobelPrize.org',
  url: 'https://www.nobelprize.org/prizes/medicine/1981/hubel/lecture/',
};
export const HUBEL_WIESEL_STORY: SourceLink = {
  title: 'How 1 Scientist Cracked the Brain’s Visual Code',
  publisher: 'Scientific American',
  url: 'https://www.scientificamerican.com/article/how-1-scientist-cracked-the-brains-visual-code/',
};
export const PATIENT_DF = article(
  'The Two Visual Systems Hypothesis: New Challenges and Insights from Visual form Agnosic Patient DF',
  'Frontiers in Neurology (Whitwell et al., 2014)',
  4259122,
);
export const VISUAL_STREAMS = article('How do the two visual streams interact with each other?', 'Experimental Brain Research (Milner, 2017)', 5380689);
export const FEATURE_BINDING: SourceLink = {
  title: 'Solving the binding problem: Assemblies form when neurons enhance their firing rate—they don’t need to oscillate or synchronize',
  publisher: 'Neuron (Roelfsema, 2023), abstract',
  url: 'https://doi.org/10.1016/j.neuron.2023.03.016',
};
export const BINDING_UNSOLVED = article(
  'Hierarchical feature binding in a spiking neural network model of the primate ventral visual pathway',
  'PLoS Computational Biology (Gardner et al., 2026)',
  13581216,
);
/* Articles: memory-formation */
export const FLASHBULB_MEMORIES: SourceLink = {
  title: 'A ten-year follow-up of a study of memory for the attack of September 11, 2001: Flashbulb memories and memories for flashbulb events',
  publisher: 'Journal of Experimental Psychology: General (Hirst et al., 2015)',
  url: 'https://doi.org/10.1037/xge0000055',
};
export const FALSE_MEMORIES: SourceLink = {
  title: 'Creating False Memories',
  publisher: 'Scientific American (Loftus, 1997), on the author’s university page',
  url: 'https://staff.washington.edu/eloftus/Articles/sciam.htm',
};
export const TEST_ENHANCED_LEARNING: SourceLink = {
  title: 'Test-Enhanced Learning: Taking Memory Tests Improves Long-Term Retention',
  publisher: 'Psychological Science (Roediger & Karpicke, 2006)',
  url: 'https://doi.org/10.1111/j.1467-9280.2006.01693.x',
};
export const SYSTEMS_CONSOLIDATION = article(
  'Has the concept of systems consolidation outlived its usefulness? Identification and evaluation of premises underlying systems consolidation',
  'Faculty Reviews (Moscovitch & Gilboa, 2022)',
  9720899,
);
export const RECONSOLIDATION_IN_RATS: SourceLink = {
  title: 'Fear memories require protein synthesis in the amygdala for reconsolidation after retrieval',
  publisher: 'Nature (Nader et al., 2000)',
  url: 'https://doi.org/10.1038/35021052',
};
export const RECONSOLIDATION_REPLICATION = article(
  'Demarcating the boundary conditions of memory reconsolidation: An unsuccessful replication',
  'Scientific Reports (Stemerding et al., 2022)',
  8831535,
);

/* Articles: fear-response */
export const HORN_AND_COLOURS: SourceLink = {
  title: 'Double dissociation of conditioning and declarative knowledge relative to the amygdala and hippocampus in humans',
  publisher: 'Science (Bechara et al., 1995)',
  url: 'https://doi.org/10.1126/science.7652558',
};
export const FEARLESS_PATIENT = article('The human amygdala and the induction and experience of fear', 'Current Biology (Feinstein et al., 2011)', 3030206);
export const PANIC_WITHOUT_AMYGDALA = article('Fear and panic in humans with bilateral amygdala damage', 'Nature Neuroscience (Feinstein et al., 2013)', 3739474);
export const AMYGDALA_MANY_ROADS = article(
  'Emotion processing and the amygdala: from a ‘low road’ to ‘many roads’ of evaluating biological significance',
  'Nature Reviews Neuroscience (Pessoa & Adolphs, 2010)',
  3025529,
);
export const FAST_AMYGDALA_PATHWAY: SourceLink = {
  title: 'A fast pathway for fear in human amygdala',
  publisher: 'Nature Neuroscience (Méndez-Bértolo et al., 2016)',
  url: 'https://doi.org/10.1038/nn.4324',
};
export const COMING_TO_TERMS_WITH_FEAR = article('Coming to terms with fear', 'PNAS (LeDoux, 2014)', 3939902);

/* Articles: attention-decision */
export const GORILLA_AGAIN = article(
  'Monkeying around with the gorillas in our midst: familiarity with an inattentional-blindness task does not improve the detection of unexpected events',
  'i-Perception (Simons, 2010)',
  3563049,
);
export const GORILLA_RADIOLOGISTS = article(
  'The invisible gorilla strikes again: Sustained inattentional blindness in expert observers',
  'Psychological Science (Drew et al., 2013)',
  3964612,
);
export const OWN_NAME: SourceLink = {
  title: 'The cocktail party phenomenon revisited: How frequent are attention shifts to one’s name in an irrelevant auditory channel?',
  publisher: 'Journal of Experimental Psychology: Learning, Memory, and Cognition (Wood & Cowan, 1995)',
  url: 'https://doi.org/10.1037/0278-7393.21.1.255',
};
export const TWO_TASKS_BOTTLENECK = article('Isolation of a central bottleneck of information processing with time-resolved fMRI', 'Neuron (Dux et al., 2006)', 2527865);
export const MULTITASKING_TRAINING = article(
  'Training conquers multitasking costs by dividing task representations in the frontoparietal-subcortical system',
  'PNAS (Garner & Dux, 2015)',
  4655506,
);
export const MOVING_DOTS: SourceLink = {
  title: 'Neural basis of a perceptual decision in the parietal cortex (area LIP) of the rhesus monkey',
  publisher: 'Journal of Neurophysiology (Shadlen & Newsome, 2001)',
  url: 'https://doi.org/10.1152/jn.2001.86.4.1916',
};
export const MARSHMALLOW_REPLICATION = article(
  'Revisiting the Marshmallow Test: A Conceptual Replication Investigating Links Between Early Delay of Gratification and Later Outcomes',
  'Psychological Science (Watts et al., 2018)',
  6050075,
);
export const MARSHMALLOW_SAME_DATA = article(
  'Same Data Set, Different Conclusions: Preschool Delay of Gratification Predicts Later Behavioral Outcomes in a Preregistered Study',
  'Psychological Science (Michaelson & Munakata, 2020)',
  7197218,
);
export const MARSHMALLOW_ADULTS = article(
  'Delay of gratification and adult outcomes: The Marshmallow Test does not reliably predict adult functioning',
  'Child Development (Sperber et al., 2024)',
  11581930,
);
export const RATIONAL_SNACKING = article(
  'Rational snacking: Young children’s decision-making on the marshmallow task is moderated by beliefs about environmental reliability',
  'Cognition (Kidd et al., 2013)',
  3730121,
);
export const MARSHMALLOW_TRUST: SourceLink = {
  title: 'The Marshmallow Study Revisited',
  publisher: 'University of Rochester (2012)',
  url: 'https://rochester.edu/news/email.php?refno=4622',
};

/* Articles: brain-lifespan */
export const PROJECT_PRAKASH: SourceLink = {
  title: 'Project Prakash Enlightens Our Understanding of Vision',
  publisher: 'National Eye Institute (NIH)',
  url: 'https://www.nei.nih.gov/about/our-impact/nei-research-initiatives/international-vision-research/project-prakash-enlightens-our-understanding-vision',
};
export const TAXI_TRAINEES = article(
  'Acquiring “the Knowledge” of London’s Layout Drives Structural Brain Changes',
  'Current Biology (Woollett & Maguire, 2011)',
  3268356,
);
export const COGNITIVE_PEAKS = article(
  'When does cognitive functioning peak? The asynchronous rise and fall of different cognitive abilities across the life span',
  'Psychological Science (Hartshorne & Germine, 2015)',
  4441622,
);
export const MIT_COGNITIVE_PEAKS: SourceLink = {
  title: 'The rise and fall of cognitive skills',
  publisher: 'MIT News (2015)',
  url: 'https://news.mit.edu/2015/brain-peaks-at-different-ages-0306',
};
export const BF_BRAIN_ADULTING = brainFacts('When the Brain Starts Adulting', 'thinking-sensing-and-behaving/aging/2018/when-the-brain-starts-adulting-112018');
export const BRAIN_TURNING_POINTS = article('Topological turning points across the human lifespan', 'Nature Communications (Mousley et al., 2025)', 12647875);
export const NO_NEW_NEURONS_IN_ADULTS = article(
  'Human hippocampal neurogenesis drops sharply in children to undetectable levels in adults',
  'Nature (Sorrells et al., 2018)',
  6179355,
);
export const NEW_NEURONS_IN_ADULTS: SourceLink = {
  title: 'Adult hippocampal neurogenesis is abundant in neurologically healthy subjects and drops sharply in patients with Alzheimer’s disease',
  publisher: 'Nature Medicine (Moreno-Jiménez et al., 2019)',
  url: 'https://doi.org/10.1038/s41591-019-0375-9',
};
export const DIVIDING_CELLS_IN_ADULTS: SourceLink = {
  title: 'Identification of proliferating neural progenitors in the adult human hippocampus',
  publisher: 'Science (Dumitru et al., 2025)',
  url: 'https://doi.org/10.1126/science.adu9575',
};

/* Articles: brain-disorders */
export const DISCOVERY_OF_ALZHEIMERS = article(
  'The discovery of Alzheimer’s disease',
  'Dialogues in Clinical Neuroscience (Hippius & Neundörfer, 2003)',
  3181715,
);
export const FEELINGS_WITHOUT_MEMORY = article(
  'Feelings without memory in Alzheimer disease',
  'Cognitive and Behavioral Neurology (Guzmán-Vélez et al., 2014)',
  4175156,
);
export const SHAKING_PALSY: SourceLink = {
  title: 'An Essay on the Shaking Palsy',
  publisher: 'James Parkinson, 1817 (Project Gutenberg)',
  url: 'https://www.gutenberg.org/ebooks/23777',
};
export const JAMES_PARKINSON: SourceLink = {
  title: 'The Enlightened Mr Parkinson',
  publisher: 'University of Bristol (2017)',
  url: 'https://www.bristol.ac.uk/news/2017/april/james-parkinson.html',
};
/* Articles: neuron-anatomy */
export const ANTEROGRADE_TRANSPORT = article(
  'Anterograde Axonal Transport in Neuronal Homeostasis and Disease',
  'Frontiers in Molecular Neuroscience (Guillaud et al., 2020)',
  7531239,
);
export const LOCAL_TRANSLATION = article(
  'Axonal Transport and Local Translation of mRNA in Neurodegenerative Diseases',
  'Frontiers in Molecular Neuroscience (Nagano & Araki, 2021)',
  8236635,
);
export const AXONAL_TRANSPORT = article('Axonal transport: cargo-specific mechanisms of motility and regulation', 'Neuron (Maday et al., 2014), abstract', 4269290);
export const GOLGI_LIFE = article(
  'Camillo Golgi (1843–1926): scientist extraordinaire and pioneer figure of modern neurology',
  'Anatomy & Cell Biology (Ghosh, 2020)',
  7769101,
);
export const CAJAL_LEGACY = article(
  'Cajal’s legacy in the digital era: from neuroscience foundations to deep learning',
  'Frontiers in Neuroanatomy (García-Lorenzo et al., 2025)',
  12568619,
);
export const GOLGI_NOBEL: SourceLink = {
  title: 'How Golgi Shared the 1906 Nobel Prize in Physiology or Medicine with Cajal',
  publisher: 'NobelPrize.org',
  url: 'https://www.nobelprize.org/prizes/medicine/1906/article/',
};
export const ADULT_NEUROGENESIS_DOUBTS = article(
  'Positive Controls in Adults and Children Support That Very Few, If Any, New Neurons Are Born in the Adult Human Hippocampus',
  'Journal of Neuroscience (Sorrells et al., 2021), abstract',
  8018729,
);
export const NEURAL_PROGENITORS: SourceLink = {
  title: 'New research confirms that neurons form in the adult brain',
  publisher: 'Karolinska Institutet',
  url: 'https://news.ki.se/new-research-confirms-that-neurons-form-in-the-adult-brain',
};

/* Articles: neuron-types */
export const HUMAN_PURKINJE_CELLS = article(
  'Non-allometric expansion and enhanced compartmentalization of Purkinje cell dendrites in the human cerebellum',
  'eLife (Busch & Hansel, 2025)',
  11999696,
);
export const AGRP_FEEDING = article(
  'AGRP neurons are sufficient to orchestrate feeding behavior rapidly and without training',
  'Nature Neuroscience (Aponte et al., 2011)',
  3049940,
);
export const ROSEHIP_NEWS: SourceLink = {
  title: 'Scientists identify a new kind of human brain cell',
  publisher: 'Allen Institute',
  url: 'https://alleninstitute.org/news/scientists-identify-a-new-kind-of-human-brain-cell',
};
export const HUMAN_CELL_ATLAS: SourceLink = {
  title: 'Transcriptomic diversity of cell types across the adult human brain',
  publisher: 'Science (Siletti et al., 2023), abstract',
  url: 'https://doi.org/10.1126/science.add7046',
};
export const HUMAN_CELL_ATLAS_NEWS: SourceLink = {
  title: 'This Is the Largest Map of the Human Brain Ever Made',
  publisher: 'Scientific American',
  url: 'https://www.scientificamerican.com/article/this-is-the-largest-map-of-the-human-brain-ever-made/',
};

/* Articles: action-potential */
export const ADRIAN_LECTURE: SourceLink = {
  title: 'The Activity of the Nerve Fibres (Nobel Lecture, 1932)',
  publisher: 'NobelPrize.org (Edgar Adrian)',
  url: 'https://www.nobelprize.org/prizes/medicine/1932/adrian/lecture/',
};
export const NEURAL_CODE_AT_100: SourceLink = {
  title: 'The neural code at 100',
  publisher: 'The Transmitter',
  url: 'https://www.thetransmitter.org/history-of-neuroscience/the-neural-code-at-100/',
};
export const LOCAL_ANESTHETICS = article(
  'Sodium Channels and Local Anesthetics—Old Friends With New Perspectives',
  'Frontiers in Pharmacology (Körner et al., 2022)',
  8996304,
);
export const FIRST_SPIKES: SourceLink = {
  title: 'First spikes in ensembles of human tactile afferents code complex spatial fingertip events',
  publisher: 'Nature Neuroscience (Johansson & Birznieks, 2004), abstract',
  url: 'https://doi.org/10.1038/nn1177',
};
export const TACTILE_INFORMATION = article(
  'Information about complex fingertip parameters in individual human tactile afferent neurons',
  'Journal of Neuroscience (Saal et al., 2009), abstract',
  6666033,
);
export const SPIKE_TIMING_TOUCH = article(
  'Millisecond precision spike timing shapes tactile perception',
  'Journal of Neuroscience (Mackevicius et al., 2012), abstract',
  3752122,
);

/* Articles: myelin */
export const BF_MYELIN = brainFacts('Myelin: An Overview', 'brain-anatomy-and-function/anatomy/2015/myelin');
export const WHITE_MATTER_ADULT = article('White Matter Plasticity in the Adult Brain', 'Neuron (Sampaio-Baptista & Johansen-Berg, 2017)', 5766826);
export const JUGGLING_WHITE_MATTER = article('Training induces changes in white-matter architecture', 'Nature Neuroscience (Scholz et al., 2009)', 2770457);
export const NEW_MYELIN_LEARNING = article('Motor skill learning requires active central myelination', 'Science (McKenzie et al., 2014), abstract', 6324726);
export const MYELIN_TURNOVER: SourceLink = {
  title: 'Dynamics of oligodendrocyte generation and myelination in the human brain',
  publisher: 'Cell (Yeung et al., 2014), abstract',
  url: 'https://doi.org/10.1016/j.cell.2014.10.011',
};
/** Men and women aged 18 to 93: about 176,000 and 149,000 km at the age of 20, and 45 per cent less at 80. */
export const MYELINATED_FIBRE_LENGTH: SourceLink = {
  title: 'Marked loss of myelinated nerve fibers in the human brain with age',
  publisher: 'Journal of Comparative Neurology (Marner et al., 2003), abstract',
  url: 'https://doi.org/10.1002/cne.10714',
};

/* Articles: glia */
export const GLUTAMATE_UPTAKE = article(
  'Astrocytes Maintain Glutamate Homeostasis in the CNS by Controlling the Balance between Glutamate Uptake and Release',
  'Cells (Mahmoud et al., 2019)',
  6406900,
);
/** Its abstract says that the whole human brain holds about as many glia as neurons, not ten times more. */
export const GLIA_COUNTS = article(
  'The Search for True Numbers of Neurons and Glial Cells in the Human Brain: A Review of 150 Years of Cell Counting',
  'Journal of Comparative Neurology (von Bartheld et al., 2016), abstract',
  5063692,
);
export const VIRCHOW_GLIA = article(
  'Rudolf Virchow and the discovery of the Müller cell',
  'Graefe’s Archive for Clinical and Experimental Ophthalmology (Kettenmann, 2024)',
  11584505,
);
export const GLIA_AROUND_1900 = article('The Concept of Neuroglia – the State of the Art Circa 1900', 'Glia (Kettenmann et al., 2025)', 11920685);
export const SYNAPTIC_EFFICACY_GLIA: SourceLink = {
  title: 'Synaptic efficacy enhanced by glial cells in vitro',
  publisher: 'Science (Pfrieger & Barres, 1997), abstract',
  url: 'https://doi.org/10.1126/science.277.5332.1684',
};
export const SYNAPSE_NUMBER_GLIA: SourceLink = {
  title: 'Control of synapse number by glia',
  publisher: 'Science (Ullian et al., 2001), abstract',
  url: 'https://doi.org/10.1126/science.291.5504.657',
};
export const BF_MICROGLIA = brainFacts('Recasting Microglia', 'brain-anatomy-and-function/cells-and-circuits/2016/recasting-microglia-042116');
export const HUMAN_GLIA_IN_MICE = article(
  'Forebrain engraftment by human glial progenitor cells enhances synaptic plasticity and learning in adult mice',
  'Cell Stem Cell (Han et al., 2013), abstract',
  3700554,
);
export const HUMAN_GLIA_NEWS: SourceLink = {
  title: 'Support Cells Found in Human Brain Make Mice Smarter',
  publisher: 'University of Rochester Medical Center',
  url: 'https://www.urmc.rochester.edu/news/story/support-cells-found-in-human-brain-make-mice-smarter',
};
export const MICROGLIA_DISPENSABLE = article(
  'Microglia are dispensable for experience-dependent refinement of mouse visual circuitry',
  'Nature Neuroscience (Brown et al., 2024), abstract',
  12778394,
);
export const MICROGLIA_PRUNING_DEBATE: SourceLink = {
  title: 'Microglia’s pruning function called into question',
  publisher: 'The Transmitter',
  url: 'https://www.thetransmitter.org/spectrum/microglias-pruning-function-called-into-question/',
};
export const GLIOTRANSMISSION_DOUBTS = article(
  'Multiple Lines of Evidence Indicate That Gliotransmission Does Not Occur under Physiological Conditions',
  'Journal of Neuroscience (Fiacco & McCarthy, 2018), abstract',
  5761435,
);
export const GLUTAMATE_ASTROCYTES = article(
  'Specialized astrocytes mediate glutamatergic gliotransmission in the CNS',
  'Nature (de Ceglia et al., 2023)',
  10550825,
);
