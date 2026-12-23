/**
 * Content rules for the reading list: complete, bilingual, unique and ordered from easy to deep.
 */
import { describe, expect, it } from 'vitest';
import {
  getResource,
  RESOURCE_ACCESS,
  RESOURCE_LEVELS,
  RESOURCE_TOPICS,
  RESOURCE_TYPES,
  resources,
} from '../../../src/data/resources/index.ts';
import { LANGUAGES } from '../../../src/i18n/index.ts';
import { checkDate, checkId, checkText, checkUrl, findDuplicates, normalizeUrl } from './checks.ts';

const topicIds = RESOURCE_TOPICS.map((topic) => topic.id);

describe('resources', () => {
  it('has unique ids and links', () => {
    expect(findDuplicates(resources.map((resource) => resource.id))).toEqual([]);
    expect(findDuplicates(resources.map((resource) => normalizeUrl(resource.url)))).toEqual([]);
  });

  it.each(resources.map((resource) => [resource.id, resource] as const))('%s is complete', (id, resource) => {
    expect([
      ...checkId(id),
      ...checkUrl('url', resource.url),
      ...checkText('summary', resource.summary, { minLength: 120, maxLength: 650, minSentences: 2, maxSentences: 4 }),
      ...checkDate('lastChecked', resource.lastChecked),
    ]).toEqual([]);
    expect(resource.title.trim()).not.toBe('');
    expect(resource.publisher.trim()).not.toBe('');
    expect(resource.authors?.trim()).not.toBe('');
    expect(topicIds).toContain(resource.topic);
    expect(RESOURCE_TYPES.map((type) => type.id)).toContain(resource.type);
    expect(RESOURCE_LEVELS.map((level) => level.id)).toContain(resource.level);
    expect(RESOURCE_ACCESS.map((access) => access.id)).toContain(resource.access);
    expect(LANGUAGES).toContain(resource.language);
    if (resource.year !== undefined) {
      expect(resource.year).toBeGreaterThan(1900);
      expect(resource.year).toBeLessThanOrEqual(Number(resource.lastChecked.slice(0, 4)));
    }
  });

  it('is ordered by topic, then from easy to deep', () => {
    const keys = resources.map((resource) => topicIds.indexOf(resource.topic) * 10 + resource.level);
    expect(keys).toEqual([...keys].sort((a, b) => a - b));
  });

  it('starts with an introduction to the brain, not with an opinion piece', () => {
    const [first] = resources;
    expect(first).toMatchObject({ id: 'ninds-know-your-brain', topic: 'overview', type: 'article', level: 1 });
    expect(getResource('deepmind-ai-neuroscience').topic).not.toBe('overview');
  });

  it('uses every topic, and labels every filter option in both languages', () => {
    expect(new Set(resources.map((resource) => resource.topic))).toEqual(new Set(topicIds));
    const options = [...RESOURCE_TOPICS, ...RESOURCE_TYPES, ...RESOURCE_LEVELS, ...RESOURCE_ACCESS];
    expect(options.flatMap((option) => checkText(String(option.id), option.label))).toEqual([]);
  });

  it('finds a resource by id, and fails loudly for an unknown id', () => {
    const [first] = resources;
    expect(getResource(first!.id)).toBe(first);
    expect(() => getResource('no-such-resource')).toThrow('no-such-resource');
  });
});
