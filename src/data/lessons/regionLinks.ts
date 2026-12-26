/**
 * Links between brain regions and the lessons that really talk about them. Two places use them:
 * - the panel of a region on the 3D brain names the first lessons of its list (`lessonsAbout`),
 * - the personal pathway attaches the first lesson to a suggestion to review a region.
 *
 * So the order matters: the lesson that says most about the region comes first. What the steps say counts more than the
 * article below, because everyone sees the steps. Between equals, the easier lesson comes first.
 *
 * How to add links when a new lesson is written:
 * 1. Read its steps in `src/data/lessons/scenes/` and its article in `src/data/lessons/articles/`.
 * 2. Only if they name a brain region and say something about it, add the id of the lesson under that region here.
 * 3. Run `src/data/lessons/regionLinks.test.ts`.
 */
import type { RegionId } from '../regions/index.ts';
import type { LessonId } from './titles.ts';

/** How many lessons the panel of a region names. More would push the rest of the panel too far down. */
const MAX_LESSONS_SHOWN = 3;

/** Maps a brain region to the lessons about it, the most helpful one first. A region without lessons is left out. */
export const REGION_LESSON_LINKS: Readonly<Partial<Record<RegionId, readonly LessonId[]>>> = {
  // hearing-speech: "Frontal areas, temporal lobe and motor cortex team up", its article tells of Broca’s patient
  // attention-decision: "areas in the frontal and parietal lobes are active"; brain-lifespan: "the frontal lobe late"
  'frontal-lobe': ['hearing-speech', 'attention-decision', 'brain-lifespan', 'brain-map'],
  // attention-decision: two steps and the article; fear-response: "helps you judge again"
  // brain-lifespan: matures late; hand-movement: "helps to choose the action"; memory-formation: one name in a list
  'prefrontal-cortex': ['attention-decision', 'fear-response', 'brain-lifespan', 'hand-movement', 'memory-formation'],
  // hand-movement: "the left motor cortex’s hand area is active", its article tells how the area was mapped
  'motor-cortex': ['hand-movement', 'cerebellum-learning', 'attention-decision', 'hearing-speech'],
  // attention-decision: two steps, and the article on neurons that foretell a choice; vision: "where is it, how does it move?"
  'parietal-lobe': ['attention-decision', 'vision', 'brain-map'],
  // touch-pain: two steps, a note and the article; hand-movement: signals from skin and muscles return to it
  'somatosensory-cortex': ['touch-pain', 'hand-movement'],
  // hearing-speech: three steps and the article; vision: "The other reaches the temporal lobe: what is it?"
  'temporal-lobe': ['hearing-speech', 'vision', 'memory-formation', 'brain-map'],
  // vision: two steps and the article
  'occipital-lobe': ['vision', 'brain-map'],
  insula: ['touch-pain'],
  'cingulate-cortex': ['touch-pain'],
  // brain-map: "the largest is the corpus callosum", its article gives its length and number of axons
  'corpus-callosum': ['brain-map'],
  // vision: a whole step, "Through the thalamus"; brain-map: "passes on signals from most senses"; the others: a stop on the way
  thalamus: ['vision', 'brain-map', 'touch-pain', 'hearing-speech', 'hand-movement', 'cerebellum-learning', 'fear-response'],
  // sleep: two steps on staying awake and falling asleep; fear-response: "signals go to the hypothalamus"
  hypothalamus: ['sleep', 'fear-response'],
  // memory-formation: four steps and the article; sleep and fear-response: a step and the article
  // ltp-ltd: only a note and the article, and it is one of the harder lessons
  hippocampus: ['memory-formation', 'sleep', 'fear-response', 'ltp-ltd'],
  amygdala: ['fear-response'],
  // hand-movement: two steps and a note; brain-map: "help guide movement"; brain-disorders: signals to them weaken in Parkinson’s
  'basal-ganglia': ['hand-movement', 'brain-map', 'brain-disorders', 'cerebellum-learning', 'memory-formation'],
  // cerebellum-learning: the whole lesson; brain-map: "helps coordinate movement"; neuron-types: its fan-shaped cell
  cerebellum: ['cerebellum-learning', 'brain-map', 'neuron-types', 'hand-movement', 'memory-formation'],
  // dopamine-prediction-error: the whole lesson follows one neuron of the midbrain; neurotransmitters: "Dopamine from the midbrain"
  // touch-pain: "Signals run down from the midbrain and weaken pain signals"
  midbrain: ['dopamine-prediction-error', 'neurotransmitters', 'touch-pain', 'brain-disorders', 'hearing-speech', 'hand-movement'],
  // neurotransmitters: a step and the article on its noradrenaline neurons; the others: a stop on the way
  pons: ['neurotransmitters', 'cerebellum-learning', 'hand-movement'],
  // hand-movement and touch-pain: the pathways cross there; cerebellum-learning: a cluster that reports the error
  medulla: ['hand-movement', 'touch-pain', 'cerebellum-learning'],
};

/** Returns the lessons to name beside a region, at most three. Empty when no lesson talks about it. */
export function lessonsAbout(region: RegionId): readonly LessonId[] {
  return (REGION_LESSON_LINKS[region] ?? []).slice(0, MAX_LESSONS_SHOWN);
}
