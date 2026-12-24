/**
 * Links between brain regions and lesson scenes that explicitly discuss those regions in their own text.
 * Used by the personal pathway to attach a lesson link to a quiz-based region review suggestion ONLY when
 * the lesson genuinely talks about that region.
 *
 * How to add links for a new scene:
 * 1. Read the scene's file in `src/data/lessons/scenes/`.
 * 2. Only if the scene's text explicitly names a brain region, add that scene id under that region here.
 * 3. Run `src/data/lessons/regionLinks.test.ts` to verify every region id and scene id exists.
 */
import type { RegionId } from '../regions/index.ts';

/** Maps a brain region to open lesson scene ids whose text genuinely mentions that region. */
export const REGION_LESSON_LINKS: Readonly<Partial<Record<RegionId, readonly string[]>>> = {
  // ltp-ltd.ts: "studied mostly in the hippocampus"; the others name it as a part that takes part
  hippocampus: ['ltp-ltd', 'memory-formation', 'fear-response', 'sleep'],
  // dopamine-prediction-error.ts: "this midbrain dopamine neuron"; neurotransmitters.ts: "Dopamine from the midbrain"
  midbrain: ['dopamine-prediction-error', 'neurotransmitters'],
  // neurotransmitters.ts: "A tiny spot in the pons"
  pons: ['neurotransmitters'],
  // fear-response.ts, sleep.ts: "neurons in the hypothalamus inhibits these systems"
  hypothalamus: ['sleep', 'fear-response'],
  // fear-response.ts: "The amygdala gets the news in two ways", "run through the thalamus to the visual cortex"
  amygdala: ['fear-response'],
  thalamus: ['fear-response'],
  // attention-decision.ts: "areas in the frontal and parietal lobes", "signals from the motor cortex"; brain-lifespan.ts: "the frontal lobe late"
  'frontal-lobe': ['attention-decision', 'brain-lifespan'],
  'parietal-lobe': ['attention-decision'],
  'motor-cortex': ['attention-decision'],
  'prefrontal-cortex': ['attention-decision', 'memory-formation', 'fear-response', 'brain-lifespan'],
  // memory-formation.ts: "deep in the temporal lobe", "the basal ganglia, the cerebellum and the prefrontal cortex"
  'temporal-lobe': ['memory-formation'],
  cerebellum: ['memory-formation'],
  // brain-disorders.ts: "Their signals to the basal ganglia weaken"
  'basal-ganglia': ['memory-formation', 'brain-disorders'],
};
