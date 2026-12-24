/**
 * Links between brain regions and lesson scenes that explicitly discuss those regions in their own text.
 * Used by the personal pathway to attach a lesson link to a quiz-based region review suggestion ONLY when
 * the lesson genuinely talks about that region.
 *
 * How to add links when Chapter 3 and 4 scenes are written:
 * 1. Read the scene's file in `src/data/lessons/scenes/`.
 * 2. Only if the scene's text explicitly names a brain region, add that scene id under that region here.
 * 3. Run `src/data/lessons/regionLinks.test.ts` to verify every region id and scene id exists.
 */
import type { RegionId } from '../regions/index.ts';

/** Maps a brain region to open lesson scene ids whose text genuinely mentions that region. */
export const REGION_LESSON_LINKS: Readonly<Partial<Record<RegionId, readonly string[]>>> = {
  // ltp-ltd.ts: "studied mostly in the hippocampus" / "nghiên cứu chủ yếu ở hồi hải mã"
  hippocampus: ['ltp-ltd'],
  // dopamine-prediction-error.ts: "this midbrain dopamine neuron" / "Neuron dopamine này ở não giữa"
  midbrain: ['dopamine-prediction-error'],
};
