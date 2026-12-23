/**
 * Content rules for facts and myths: bilingual, sourced, and a balanced mix of both kinds.
 */
import { describe, expect, it } from 'vitest';
import { facts, getFactSources } from '../../../src/data/facts/index.ts';
import { checkId, checkText, checkUrl, findDuplicates, normalizeUrl } from './checks.ts';

/** Limits for the one-line texts: a claim, a correction or a statement. */
const HEADLINE = { minLength: 15, maxLength: 170, minSentences: 1, maxSentences: 2 };

describe('facts', () => {
  it('does not rest the crossed wiring on a single page', () => {
    const crossed = facts.find(({ id }) => id === 'crossed-wiring');
    expect(crossed && getFactSources(crossed).length).toBeGreaterThanOrEqual(2);
  });

  it('has 12 to 16 entries with unique ids', () => {
    expect(facts.length).toBeGreaterThanOrEqual(12);
    expect(facts.length).toBeLessThanOrEqual(16);
    expect(findDuplicates(facts.map((fact) => fact.id))).toEqual([]);
  });

  it('has at least five of each kind', () => {
    const myths = facts.filter((fact) => fact.kind === 'myth').length;
    expect(myths).toBeGreaterThanOrEqual(5);
    expect(facts.length - myths).toBeGreaterThanOrEqual(5);
  });

  it.each(facts.map((fact) => [fact.id, fact] as const))('%s is complete and sourced', (id, fact) => {
    const headlines =
      fact.kind === 'myth'
        ? [...checkText('claim', fact.claim, HEADLINE), ...checkText('reality', fact.reality, HEADLINE)]
        : checkText('statement', fact.statement, HEADLINE);
    const explanation = { minLength: 120, maxLength: 650, minSentences: 2, maxSentences: 4 };
    const sources = getFactSources(fact);
    expect([
      ...checkId(id),
      ...headlines,
      ...checkText('explanation', fact.explanation, explanation),
      ...sources.flatMap((source) => checkUrl('source', source.url)),
    ]).toEqual([]);
    expect(sources.length).toBeGreaterThanOrEqual(1);
    expect(findDuplicates(sources.map((source) => normalizeUrl(source.url)))).toEqual([]);
    for (const source of sources) {
      expect(source.title.trim()).not.toBe('');
      expect(source.publisher.trim()).not.toBe('');
    }
  });
});
