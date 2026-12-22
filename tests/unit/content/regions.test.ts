/**
 * Content rules for the information panel: every region is written once, in both languages, short enough for a
 * narrow panel, and backed by at least two sources.
 */
import { describe, expect, it } from 'vitest';
import { REGIONS, regionContent } from '../../../src/data/regions/index.ts';
import { resources } from '../../../src/data/resources/index.ts';
import { resolveSource } from '../../../src/data/sources.ts';
import type { Localized } from '../../../src/i18n/index.ts';
import { checkText, checkUrl, findDuplicates, normalizeUrl, type TextLimits } from './checks.ts';

const LOCATION = { minLength: 40, maxLength: 300, minSentences: 1, maxSentences: 3 };
const SUMMARY = { minLength: 40, maxLength: 200, minSentences: 1, maxSentences: 1 };
const FUNCTION = { minLength: 20, maxLength: 160, minSentences: 1, maxSentences: 1 };
const PARAGRAPH = { minLength: 80, maxLength: 480, minSentences: 2, maxSentences: 4 };
const NOTE = { minLength: 40, maxLength: 360, minSentences: 1, maxSentences: 3 };

/** Checks a bilingual list: both languages have the same number of items, within the range and the text limits. */
function checkList(where: string, list: Localized<string[]>, [min, max]: [number, number], limits: TextLimits): string[] {
  const { en, vi } = list;
  if (en.length !== vi.length) return [`${where} has ${en.length} items in English but ${vi.length} in Vietnamese`];
  const size = en.length < min || en.length > max ? [`${where} has ${en.length} items`] : [];
  return [...size, ...en.flatMap((text, i) => checkText(`${where}[${i}]`, { en: text, vi: vi[i] ?? '' }, limits))];
}

describe('region content', () => {
  it('covers every region exactly once', () => {
    expect(regionContent.map((content) => content.id).sort()).toEqual(REGIONS.map((region) => region.id).sort());
  });

  it.each(regionContent.map((content) => [content.id, content] as const))('%s is complete and bilingual', (_, content) => {
    expect([
      ...checkText('location', content.location, LOCATION),
      ...checkText('summary', content.summary, SUMMARY),
      ...checkList('functions', content.functions, [2, 4], FUNCTION),
      ...checkList('basics', content.basics, [2, 4], PARAGRAPH),
      ...(content.note ? checkText('note', content.note, NOTE) : []),
    ]).toEqual([]);
  });

  it.each(regionContent.map((content) => [content.id, content] as const))('%s has valid sources and links', (_, content) => {
    const sources = content.sources.map(resolveSource);
    expect(sources.length).toBeGreaterThanOrEqual(2);
    expect(sources.flatMap((source) => checkUrl('source', source.url))).toEqual([]);
    expect(findDuplicates(sources.map((source) => normalizeUrl(source.url)))).toEqual([]);
    for (const source of sources) {
      expect(source.title.trim()).not.toBe('');
      expect(source.publisher.trim()).not.toBe('');
    }

    const resourceIds = resources.map((resource) => resource.id);
    expect(content.furtherReading.length).toBeGreaterThanOrEqual(1);
    expect(content.furtherReading.length).toBeLessThanOrEqual(4);
    expect(findDuplicates(content.furtherReading)).toEqual([]);
    expect(content.furtherReading.filter((id) => !resourceIds.includes(id))).toEqual([]);
  });
});
