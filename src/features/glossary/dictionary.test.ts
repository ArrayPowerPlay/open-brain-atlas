/**
 * Tests for finding and ordering the words of the dictionary.
 */
import { describe, expect, it } from 'vitest';
import { GLOSSARY_GROUPS, TERMS } from '../../data/glossary/index.ts';
import { LANGUAGES } from '../../i18n/index.ts';
import { findTerms, groupTerms } from './dictionary.ts';

const idsOf = (query: string) => findTerms(query).map(({ id }) => id);

describe('findTerms', () => {
  it.each([
    ['hồi hải mã', 'hippocampus'],
    ['hoi hai ma', 'hippocampus'],
    ['HIPPO', 'hippocampus'],
    ['thùy đảo', 'insula'],
    ['nhan nen', 'basal-ganglia'],
    ['đuôi gai', 'dendrite'],
    ['khop than kinh', 'synapse'],
    ['medulla oblongata', 'medulla'],
    ['dien the hoat dong', 'action-potential'],
    ['action potential', 'action-potential'],
    // Another name of the region, which only the 3D brain knows.
    ['V1', 'occipital-lobe'],
    ['REM', 'rem-sleep'],
  ])('%j finds %s', (query, id) => {
    expect(idsOf(query)).toContain(id);
  });

  it('finds every word by each of its names, with and without accents', () => {
    const lost = TERMS.flatMap(({ id, name, alsoCalled }) =>
      LANGUAGES.flatMap((language) => [name[language], ...(alsoCalled?.[language] ?? [])])
        .flatMap((text) => [text, text.normalize('NFD').replace(/\p{Mark}/gu, '').replaceAll('đ', 'd').replaceAll('Đ', 'D')])
        .filter((text) => !idsOf(text).includes(id)));
    expect(lost).toEqual([]);
  });

  it('returns everything for an empty query, and nothing for an unknown word', () => {
    expect(findTerms('  ')).toEqual(TERMS);
    expect(findTerms('xyz')).toEqual([]);
  });
});

describe('groupTerms', () => {
  it.each(LANGUAGES)('puts every word into its group, in the order of the alphabet (%s)', (language) => {
    const groups = groupTerms(TERMS, language);
    expect(groups.map(({ group }) => group)).toEqual([...GLOSSARY_GROUPS]);
    expect(groups.flatMap(({ terms }) => terms)).toHaveLength(TERMS.length);
    for (const { group, terms } of groups) {
      expect(terms.every((term) => term.group === group.id)).toBe(true);
      const names = terms.map(({ name }) => name[language]);
      expect(names).toEqual([...names].sort(new Intl.Collator(language).compare));
    }
  });

  it.each(LANGUAGES)('puts the word that was typed in full first, ahead of others that only contain it (%s)', (language) => {
    const wrong = TERMS.filter(({ id, name }) => {
      const query = name[language].normalize('NFD').replace(/\p{Mark}/gu, '').replaceAll('đ', 'd').replaceAll('Đ', 'D');
      return groupTerms(findTerms(query), language, query)[0]?.terms[0]?.id !== id;
    });
    expect(wrong.map(({ id }) => id)).toEqual([]);
  });

  it('leaves out groups without words', () => {
    expect(groupTerms(findTerms('dopamine'), 'en')).toHaveLength(1);
  });
});
