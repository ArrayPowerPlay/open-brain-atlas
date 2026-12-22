/**
 * Tests for the content checks themselves: a check that never fails would protect nothing.
 */
import { describe, expect, it } from 'vitest';
import { checkDate, checkId, checkText, checkUrl, countSentences, findDuplicates, normalizeUrl } from './checks.ts';

describe('content checks', () => {
  it('counts sentences without being fooled by decimals', () => {
    expect(countSentences('It lasts 1.5 ms. Then it stops! Why?')).toBe(3);
    expect(countSentences('They call it “glue.” It is not.')).toBe(2);
  });

  it('accepts a good text and reports each kind of mistake', () => {
    expect(checkText('ok', { en: 'One brain.', vi: 'Một bộ não.' }, { minSentences: 1, maxSentences: 1 })).toEqual([]);
    expect(checkText('x', { en: 'One.', vi: '' })).toContain('x.vi is empty');
    expect(checkText('x', { en: 'Same.', vi: 'Same.' })).toContain('x is the same in both languages');
    expect(checkText('x', { en: 'A  b.', vi: 'C.' })).toContain('x.en has stray spaces');
    expect(checkText('x', { en: 'One. Two.', vi: 'Một.' }, { minSentences: 2 })).toEqual(['x.vi has too few sentences (1)']);
    expect(checkText('x', { en: 'One. Two.', vi: 'Một.' }, { maxSentences: 1 })).toEqual(['x.en has too many sentences (2)']);
    expect(checkText('x', { en: 'Long text.', vi: 'Ngắn.' }, { minLength: 6 })).toEqual(['x.vi is too short (5 characters)']);
    expect(checkText('x', { en: 'Long text.', vi: 'Ngắn.' }, { maxLength: 6 })).toEqual(['x.en is too long (10 characters)']);
    expect(checkText('x', { en: 'A.', vi: 'Não.'.normalize('NFD') })).toContain('x.vi is not NFC-normalized');
  });

  it('checks ids, links and dates', () => {
    expect(checkId('fine-id-2')).toEqual([]);
    expect(checkId('Not_Fine')).toHaveLength(1);
    expect(checkUrl('u', 'https://example.org/a')).toEqual([]);
    expect(checkUrl('u', 'http://example.org/a')).toHaveLength(1);
    expect(checkUrl('u', 'example.org')).toHaveLength(1);
    expect(checkDate('d', '2026-12-23')).toEqual([]);
    expect(checkDate('d', '2026-02-30')).toHaveLength(1);
    expect(checkDate('d', 'soon')).toHaveLength(1);
  });

  it('finds duplicates, also between near-identical links', () => {
    expect(findDuplicates(['a', 'b', 'a'])).toEqual(['a']);
    expect(normalizeUrl('https://www.example.org/A/')).toBe(normalizeUrl('https://example.org/a'));
  });
});
