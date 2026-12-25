/**
 * Content rules for the articles below the lessons: long enough to learn from, short enough to finish, the same in both
 * languages, and every section backed by sources.
 */
import { describe, expect, it } from 'vitest';
import { ARTICLE_LESSONS, countWords, loadArticle, sectionTexts } from '../../../src/data/lessons/articles/index.ts';
import { lessonScenes } from '../../../src/data/lessons/index.ts';
import { resolveSource } from '../../../src/data/sources.ts';
import { checkId, checkText, checkUrl, findDuplicates } from './checks.ts';

/** Set by the owner of the site, for each language. */
const WORDS = { min: 500, max: 900 };

describe('articles below the lessons', () => {
  it('are there for every lesson, in the order of the lessons', () => {
    expect(ARTICLE_LESSONS).toEqual(lessonScenes.map(({ id }) => id));
  });

  it('belong to lessons that exist', () => {
    expect(ARTICLE_LESSONS.filter((id) => !lessonScenes.some((scene) => scene.id === id))).toEqual([]);
    expect(loadArticle('no-such-lesson')).toBeUndefined();
    expect(loadArticle('constructor')).toBeUndefined();
  });

  it.each(ARTICLE_LESSONS)('%s is between 500 and 900 words in each language', async (id) => {
    const words = countWords((await loadArticle(id))!);
    for (const count of [words.en, words.vi]) {
      expect(count).toBeGreaterThanOrEqual(WORDS.min);
      expect(count).toBeLessThanOrEqual(WORDS.max);
    }
  });

  it.each(ARTICLE_LESSONS)('%s is complete in both languages, in small parts', async (id) => {
    const { sections } = (await loadArticle(id))!;
    expect(sections.length).toBeGreaterThanOrEqual(3);
    expect(findDuplicates(sections.map((section) => section.id))).toEqual([]);
    expect(sections.flatMap((section) => [
      ...checkId(section.id),
      ...checkText(`${section.id}.title`, section.title, { maxLength: 60 }),
      // Titles, paragraphs, list items and boxes are pairs, so the two languages always have equally many of each.
      ...sectionTexts(section).flatMap((text, index) => checkText(`${section.id}[${index}]`, text, { maxLength: 620, maxSentences: 7 })),
    ])).toEqual([]);
  });

  it.each(ARTICLE_LESSONS)('%s names sources for every section', async (id) => {
    for (const section of (await loadArticle(id))!.sections) {
      const urls = section.sources.map((source) => resolveSource(source).url);
      expect(urls.length, section.id).toBeGreaterThanOrEqual(1);
      expect(findDuplicates(urls), section.id).toEqual([]);
      expect(urls.flatMap((url) => checkUrl(section.id, url))).toEqual([]);
    }
  });

  it.each(ARTICLE_LESSONS)('%s does not repeat a step of the lesson word for word', async (id) => {
    const scene = lessonScenes.find((candidate) => candidate.id === id)!;
    const texts = (await loadArticle(id))!.sections.flatMap(sectionTexts);
    for (const language of ['en', 'vi'] as const) {
      const article = texts.map((text) => text[language]).join(' ');
      const sentences = scene.phases.flatMap(({ text }) => text[language].match(/[^.!?]+[.!?]/g) ?? []);
      expect(sentences.map((sentence) => sentence.trim()).filter((sentence) => article.includes(sentence))).toEqual([]);
    }
  });
});
