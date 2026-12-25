/**
 * The articles below the lessons. Each one is a download of its own, so that the lessons open as fast with 25 articles as
 * with one. To add an article, write its file and name it here by the id of its lesson.
 */
import type { LessonArticle } from './schema.ts';

export * from './schema.ts';

const LOADERS: Readonly<Record<string, () => Promise<LessonArticle>>> = {
  'neuron-anatomy': () => import('./neuron-anatomy.ts').then(({ article }) => article),
  'neuron-types': () => import('./neuron-types.ts').then(({ article }) => article),
  'action-potential': () => import('./action-potential.ts').then(({ article }) => article),
  myelin: () => import('./myelin.ts').then(({ article }) => article),
  glia: () => import('./glia.ts').then(({ article }) => article),
  synapse: () => import('./synapse.ts').then(({ article }) => article),
  'excitation-inhibition': () => import('./excitation-inhibition.ts').then(({ article }) => article),
  neurotransmitters: () => import('./neurotransmitters.ts').then(({ article }) => article),
  'network-firing': () => import('./network-firing.ts').then(({ article }) => article),
  'ltp-ltd': () => import('./ltp-ltd.ts').then(({ article }) => article),
  'hebbian-stdp': () => import('./hebbian-stdp.ts').then(({ article }) => article),
  'dopamine-prediction-error': () => import('./dopamine-prediction-error.ts').then(({ article }) => article),
  'reflex-arc': () => import('./reflex-arc.ts').then(({ article }) => article),
  'brain-map': () => import('./brain-map.ts').then(({ article }) => article),
  'touch-pain': () => import('./touch-pain.ts').then(({ article }) => article),
  vision: () => import('./vision.ts').then(({ article }) => article),
  'hearing-speech': () => import('./hearing-speech.ts').then(({ article }) => article),
  'hand-movement': () => import('./hand-movement.ts').then(({ article }) => article),
  'cerebellum-learning': () => import('./cerebellum-learning.ts').then(({ article }) => article),
  'memory-formation': () => import('./memory-formation.ts').then(({ article }) => article),
  'fear-response': () => import('./fear-response.ts').then(({ article }) => article),
  'attention-decision': () => import('./attention-decision.ts').then(({ article }) => article),
  sleep: () => import('./sleep.ts').then(({ article }) => article),
  'brain-lifespan': () => import('./brain-lifespan.ts').then(({ article }) => article),
  'brain-disorders': () => import('./brain-disorders.ts').then(({ article }) => article),
};

/** Lessons that have an article. */
export const ARTICLE_LESSONS: readonly string[] = Object.keys(LOADERS);

const started = new Map<string, Promise<LessonArticle>>();

/** Returns the article of a lesson, or undefined if nobody has written it. The same promise comes back each time, as React's `use` needs. */
export function loadArticle(lesson: string): Promise<LessonArticle> | undefined {
  const load = Object.hasOwn(LOADERS, lesson) ? LOADERS[lesson] : undefined;
  if (load && !started.has(lesson)) started.set(lesson, load());
  return started.get(lesson);
}
