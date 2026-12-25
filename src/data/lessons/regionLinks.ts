/**
 * Links between brain regions and lesson scenes that explicitly discuss those regions in their own text.
 * Used by the personal pathway to attach a lesson link to a quiz-based region review suggestion ONLY when
 * the lesson genuinely talks about that region.
 *
 * The pathway suggests the first scene of a list, so the one that says most about the region comes first.
 *
 * How to add links when a new scene is written:
 * 1. Read the scene's file in `src/data/lessons/scenes/`.
 * 2. Only if the scene's text explicitly names a brain region, add that scene id under that region here.
 * 3. Run `src/data/lessons/regionLinks.test.ts` to verify every region id and scene id exists.
 */
import type { RegionId } from '../regions/index.ts';

/** Maps a brain region to open lesson scene ids whose text genuinely mentions that region. */
export const REGION_LESSON_LINKS: Readonly<Partial<Record<RegionId, readonly string[]>>> = {
  // ltp-ltd.ts: "studied mostly in the hippocampus"; the others name it as a part that takes part
  hippocampus: ['ltp-ltd', 'memory-formation', 'fear-response', 'sleep'],
  // fear-response.ts: "The amygdala gets the news in two ways", "run through the thalamus to the visual cortex"
  amygdala: ['fear-response'],
  // fear-response.ts, sleep.ts: "neurons in the hypothalamus inhibits these systems"
  hypothalamus: ['sleep', 'fear-response'],
  // hand-movement.ts: "The prefrontal cortex helps to choose the action"
  'prefrontal-cortex': ['attention-decision', 'memory-formation', 'fear-response', 'brain-lifespan', 'hand-movement'],
  // hand-movement.ts: "the hand area of the left motor cortex"; cerebellum-learning.ts: "The left motor cortex sends the command"
  'motor-cortex': ['hand-movement', 'cerebellum-learning', 'hearing-speech', 'attention-decision'],
  // attention-decision.ts: "areas in the frontal and parietal lobes", "signals from the motor cortex"; brain-lifespan.ts: "the frontal lobe late"
  // hearing-speech.ts: "It runs to the frontal lobe, mainly on the left"
  'frontal-lobe': ['brain-lifespan', 'hearing-speech'],
  // vision.ts: "One reaches the parietal lobe", "One reaches the temporal lobe", "fan out to the occipital lobe"
  'parietal-lobe': ['vision', 'attention-decision'],
  'occipital-lobe': ['vision'],
  // hearing-speech.ts: "the auditory cortex, at the top of both temporal lobes"
  // memory-formation.ts: "deep in the temporal lobe", "the basal ganglia, the cerebellum and the prefrontal cortex"
  'temporal-lobe': ['hearing-speech', 'vision', 'memory-formation'],
  // touch-pain.ts: "it reaches the somatosensory cortex", "The somatosensory cortex, the insula, the cingulate cortex and others"
  'somatosensory-cortex': ['touch-pain', 'hand-movement'],
  insula: ['touch-pain'],
  'cingulate-cortex': ['touch-pain'],
  // vision.ts: "Both paths pass through the thalamus"; the others name it as a stop on the way as well
  thalamus: ['vision', 'touch-pain', 'hearing-speech', 'hand-movement', 'cerebellum-learning', 'fear-response'],
  // hand-movement.ts: "Signals loop through the basal ganglia and thalamus"; cerebellum-learning.ts: "motor cortex, basal ganglia and others"
  // brain-disorders.ts: "Their signals to the basal ganglia weaken"
  'basal-ganglia': ['hand-movement', 'cerebellum-learning', 'memory-formation', 'brain-disorders'],
  // cerebellum-learning.ts: the whole scene; hand-movement.ts: "return to the somatosensory cortex and the cerebellum"
  cerebellum: ['cerebellum-learning', 'hand-movement', 'memory-formation'],
  // dopamine-prediction-error.ts: "this midbrain dopamine neuron"; neurotransmitters.ts: "Dopamine from the midbrain"
  // touch-pain.ts: "Signals run down from the midbrain and weaken pain signals"
  midbrain: ['dopamine-prediction-error', 'neurotransmitters', 'touch-pain', 'hand-movement', 'hearing-speech'],
  // cerebellum-learning.ts: "a copy goes via the pons"; hand-movement.ts: "down through the midbrain and pons"
  // neurotransmitters.ts: "A tiny spot in the pons"
  pons: ['cerebellum-learning', 'hand-movement', 'neurotransmitters'],
  // hand-movement.ts: "In the lower medulla, about 90% of these fibres cross"
  medulla: ['hand-movement', 'touch-pain', 'cerebellum-learning'],
};
