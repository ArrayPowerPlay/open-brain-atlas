/**
 * Sources of the experiments that are not part of the reading list. All were opened and read; docs/link-check.md says how much.
 */
import type { SourceLink } from '../sources.ts';

export const UTH_POTENTIALS: SourceLink = {
  title: 'Resting Potentials and Action Potentials',
  publisher: 'Neuroscience Online, UTHealth Houston',
  url: 'https://nba.uth.tmc.edu/neuroscience/m/s1/chapter01.html',
};
export const INTEGRATE_AND_FIRE: SourceLink = {
  title: '1.3 Integrate-And-Fire Models',
  publisher: 'Neuronal Dynamics, Cambridge University Press',
  url: 'https://neuronaldynamics.epfl.ch/online/Ch1.S3.html',
};
export const FIRING_PATTERNS: SourceLink = {
  title: '1.4 Limitations of the Leaky Integrate-and-Fire Model',
  publisher: 'Neuronal Dynamics, Cambridge University Press',
  url: 'https://neuronaldynamics.epfl.ch/online/Ch1.S4.html',
};
export const SODIUM_CLUSTERING: SourceLink = {
  title: 'Mechanisms of sodium channel clustering and its influence on axonal impulse conduction',
  publisher: 'Cellular and Molecular Life Sciences (Freeman et al., 2016)',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4735253/',
};
export const DEMYELINATED_AXONS: SourceLink = {
  title: 'Conduction in segmentally demyelinated mammalian central axons',
  publisher: 'Journal of Neuroscience (Felts et al., 1997)',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6573430/',
};
export const STDP_OVERVIEW: SourceLink = {
  title: 'Spike-timing dependent plasticity',
  publisher: 'Scholarpedia (Sjöström & Gerstner, 2010)',
  url: 'http://www.scholarpedia.org/article/Spike-timing_dependent_plasticity',
};
export const SYNFIRE_CHAINS: SourceLink = {
  title: 'Synfire chains',
  publisher: 'Scholarpedia (Abeles, 2009)',
  url: 'http://www.scholarpedia.org/article/Synfire_chains',
};

/** Shortens the entries of the two sites that explain most of "When you…". */
const page = (publisher: string, base: string) => (title: string, path: string): SourceLink => ({ title, publisher, url: base + path });
const uth = page('Neuroscience Online, UTHealth Houston', 'https://nba.uth.tmc.edu/neuroscience/m/');
const facts = page('BrainFacts.org, Society for Neuroscience', 'https://www.brainfacts.org/');
export const WHEN_SOURCES = {
  amygdala: uth('Limbic System: Amygdala', 's4/chapter06.html'),
  learning: uth('Learning and Memory', 's4/chapter07.html'),
  association: uth('Higher Cortical Functions: Association and Executive Processing', 's4/chapter09.html'),
  vision: uth('Visual Processing: Cortical Pathways', 's2/chapter15.html'),
  hearing: uth('Auditory System: Pathways and Reflexes', 's2/chapter13.html'),
  motorCortex: uth('Motor Cortex', 's3/chapter03.html'),
  basalGanglia: uth('Basal Ganglia', 's3/chapter04.html'),
  cerebellum: uth('Cerebellum', 's3/chapter05.html'),
  reading: facts('This Is Where Your Brain Reads', 'thinking-sensing-and-behaving/language/2025/this-is-where-your-brain-reads-090925'),
  decisions: facts('Important Brain Regions for Decision-Making', 'thinking-sensing-and-behaving/thinking-and-awareness/2023/decision-making'),
  sleepSwitch: facts('How is Sleep Regulated?', 'thinking-sensing-and-behaving/sleep/2012/how-is-sleep-regulated'),
  sleepWaves: facts('What on Earth is Sleep?', 'thinking-sensing-and-behaving/sleep/2022/what-on-earth-is-sleep-102522'),
  sleepMemory: facts('The Secret to Memory? A Good Night’s Sleep', 'thinking-sensing-and-behaving/sleep/2015/the-secret-to-memory-a-good-nights-sleep'),
  memoryShape: facts('The Shape of Our Memories', 'thinking-sensing-and-behaving/learning-and-memory/2025/the-shape-of-our-memories-101625'),
  music: facts('Music: A Full Brain Workout', 'thinking-sensing-and-behaving/hearing/2020/music-a-full-brain-workout-110920'),
  reactivation: {
    title: 'The ghosts of brain states past: remembering reactivates the brain regions engaged during encoding',
    publisher: 'Psychological Bulletin (Danker & Anderson, 2010)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2853176/',
  },
  recallTeam: {
    title: 'Interplay of hippocampus and prefrontal cortex in memory',
    publisher: 'Current Biology (Preston & Eichenbaum, 2013)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3789138/',
  },
  musicTraining: {
    title: 'How Musical Training Shapes the Adult Brain: Predispositions and Neuroplasticity',
    publisher: 'Frontiers in Neuroscience (Olszewska et al., 2021)', url: 'https://www.frontiersin.org/journals/neuroscience/articles/10.3389/fnins.2021.630829/full',
  },
} as const satisfies Record<string, SourceLink>;
