/**
 * Tests that the dictionary names lessons that really talk about a word, the most helpful one first.
 */
import { describe, expect, it } from 'vitest';
import { LANGUAGES, type Language } from '../../i18n/index.ts';
import { loadArticle, sectionTexts } from '../lessons/articles/index.ts';
import { lessonScenes } from '../lessons/chapters.ts';
import { lessonsAbout } from '../lessons/regionLinks.ts';
import type { LessonId } from '../lessons/titles.ts';
import { TERM_LESSONS, termLessons } from './lessonLinks.ts';
import type { GlossaryTerm } from './schema.ts';
import { TERMS } from './terms.ts';

/** The lesson about these chemicals calls them "chemical messengers" in English. */
const OTHER_WORDING: Readonly<Record<string, readonly LessonId[]>> = { neurotransmitter: ['neurotransmitters'] };

/** Counts how often each lesson uses a word, in its steps and article and in both languages. */
async function countUses({ forms }: GlossaryTerm) {
  const longestFirst = (language: Language) => [...forms[language]].sort((a, b) => b.length - a.length).join('|');
  const patterns = LANGUAGES.map((language) => [language, new RegExp(`(?<![\\p{L}\\p{N}])(?:${longestFirst(language)})(?![\\p{L}\\p{N}])`, 'giu')] as const);
  return Promise.all(lessonScenes.map(async ({ id, phases }) => {
    const texts = [...phases.map(({ text }) => text), ...(await loadArticle(id))!.sections.flatMap(sectionTexts)];
    const uses = patterns.map(([language, pattern]) => texts.reduce((sum, text) => sum + (text[language].match(pattern)?.length ?? 0), 0));
    return { id, uses: Math.min(...uses) };
  }));
}

describe('lessons in the dictionary', () => {
  it('are listed for every word, or come from the region the word stands for', () => {
    const own = TERMS.filter(({ id }) => id in TERM_LESSONS);
    expect(Object.keys(TERM_LESSONS)).toHaveLength(own.length);
    for (const term of TERMS) {
      expect(term.region === term.id, `${term.id} needs its own list, unless it is a region`).toBe(!(term.id in TERM_LESSONS));
      expect(termLessons(term).length, term.id).toBeGreaterThan(0);
      expect(termLessons(term).length, term.id).toBeLessThanOrEqual(3);
      expect(new Set(termLessons(term)).size, term.id).toBe(termLessons(term).length);
      if (term.region === term.id) expect(termLessons(term)).toEqual(lessonsAbout(term.region));
    }
  });

  it.each(TERMS.filter(({ id }) => id in TERM_LESSONS).map((term) => [term.id, term] as const))('use the word in both languages: %s', async (id, term) => {
    const counts = await countUses(term);
    const usesIn = (lesson: LessonId) => counts.find((count) => count.id === lesson)!.uses;
    const lessons = termLessons(term);
    expect(lessons.filter((lesson) => usesIn(lesson) === 0 && !OTHER_WORDING[id]?.includes(lesson))).toEqual([]);
    // The lesson that explains the word stands first. Where none does, it is the one that uses it most.
    const [first] = lessons;
    if (!term.explainedIn?.includes(first!)) expect(usesIn(first!)).toBe(Math.max(...counts.map(({ uses }) => uses)));
  });
});
