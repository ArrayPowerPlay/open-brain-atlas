/**
 * The lessons that the dictionary names beside a word, at most three. The lesson that explains the word comes first, or the one
 * that uses it most where none explains it; the others follow in the order in which they help a newcomer.
 *
 * A word for a region of the 3D brain has no list here: it shares the one of that region, so both places name the same lessons.
 * After changing the texts of a lesson, run lessonLinks.test.ts.
 */
import { lessonsAbout } from '../lessons/regionLinks.ts';
import type { LessonId } from '../lessons/titles.ts';
import type { GlossaryTerm } from './schema.ts';

export const TERM_LESSONS: Readonly<Record<string, readonly LessonId[]>> = {
  cortex: ['brain-map', 'sleep', 'fear-response'],
  'auditory-cortex': ['hearing-speech'],
  'primary-visual-cortex': ['vision'],
  brainstem: ['brain-map', 'sleep', 'hand-movement'],
  'spinal-cord': ['reflex-arc', 'touch-pain', 'hand-movement'],
  'white-matter': ['brain-map'],
  'grey-matter': ['brain-lifespan'],

  neuron: ['neuron-anatomy', 'neuron-types', 'network-firing'],
  axon: ['neuron-anatomy', 'myelin', 'glia'],
  dendrite: ['neuron-anatomy', 'neuron-types', 'hebbian-stdp'],
  myelin: ['myelin', 'glia', 'neuron-anatomy'],
  'action-potential': ['action-potential', 'excitation-inhibition', 'network-firing'],
  synapse: ['synapse', 'ltp-ltd', 'hebbian-stdp'],
  glia: ['glia', 'neuron-anatomy'],
  astrocyte: ['glia', 'synapse'],
  ion: ['action-potential', 'synapse'],
  ltp: ['ltp-ltd'],
  ltd: ['ltp-ltd'],
  stdp: ['hebbian-stdp'],

  neurotransmitter: ['synapse', 'neurotransmitters', 'neuron-anatomy'],
  acetylcholine: ['neurotransmitters', 'hand-movement', 'sleep'],
  receptor: ['synapse', 'ltp-ltd', 'neurotransmitters'],
  // Both lessons are mostly about dopamine; the first one follows a single neuron that releases it.
  dopamine: ['dopamine-prediction-error', 'neurotransmitters', 'brain-disorders'],
  calcium: ['synapse', 'ltp-ltd', 'hebbian-stdp'],
  hormone: ['fear-response'],
  glutamate: ['neurotransmitters', 'ltp-ltd', 'glia'],
  gaba: ['neurotransmitters', 'excitation-inhibition'],

  electrode: ['ltp-ltd', 'hearing-speech', 'excitation-inhibition'],
  epilepsy: ['brain-map', 'network-firing', 'hearing-speech'],
  dementia: ['brain-disorders'],
  stroke: ['brain-disorders'],
  eeg: ['sleep'],
  // No lesson talks about it.
  fmri: [],
  'brain-waves': ['sleep'],
  'rem-sleep': ['sleep'],
};

/** Returns the lessons to name beside a word. */
export function termLessons({ id, region }: GlossaryTerm): readonly LessonId[] {
  return TERM_LESSONS[id] ?? (region ? lessonsAbout(region) : []);
}
