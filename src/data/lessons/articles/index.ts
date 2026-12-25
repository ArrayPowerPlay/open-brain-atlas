/**
 * The articles below the lessons. Each one is a download of its own, so that the lessons open as fast with 25 articles as
 * with one. To add an article, write its file and name it here by the id of its lesson.
 */
import type { LessonArticle } from './schema.ts';

export * from './schema.ts';

const LOADERS: Readonly<Record<string, () => Promise<LessonArticle>>> = {
  sleep: () => import('./sleep.ts').then(({ article }) => article),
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
