/**
 * Finds the words of the dictionary by any of their names, and puts them in order.
 */
import { GLOSSARY_GROUPS, TERMS, type GlossaryTerm } from '../../data/glossary/index.ts';
import { REGION_NAMES } from '../../data/regions/index.ts';
import type { Language } from '../../i18n/index.ts';
import { normalizeText, rateMatch } from '../../lib/searchText.ts';

/** Everything a word is called in both languages, prepared once. For a region that includes what the 3D brain finds it by. */
const INDEX = TERMS.map((term) => {
  const { id, name, forms, alsoCalled, region } = term;
  const aliases = region === id ? REGION_NAMES[region].aliases : undefined;
  const names = [name, forms, alsoCalled, aliases].flatMap((texts) => [texts?.en ?? [], texts?.vi ?? []].flat());
  return { term, names: [...new Set(names.map(normalizeText))] };
});

/** Returns the words with a name that fits the query, whatever the language and the accents. All of them if it is empty. */
export function findTerms(input: string): readonly GlossaryTerm[] {
  const query = normalizeText(input);
  if (!query) return TERMS;
  return INDEX.filter(({ names }) => names.some((name) => rateMatch(name, query) < Infinity)).map(({ term }) => term);
}

/**
 * Returns the words under their groups, each group in the order of the alphabet. A group without words is left out.
 * A word that was typed in full comes first, and so does its group: "vỏ não" is also a part of many longer names.
 */
export function groupTerms(terms: readonly GlossaryTerm[], language: Language, input = '') {
  const { compare } = new Intl.Collator(language);
  const query = normalizeText(input);
  /** 0 for the word that was typed, 1 for any other. */
  const rank = ({ name }: GlossaryTerm) => (normalizeText(name[language]) === query ? 0 : 1);
  return GLOSSARY_GROUPS.map((group) => ({
    group,
    terms: terms
      .filter((term) => term.group === group.id)
      .sort((a, b) => rank(a) - rank(b) || compare(a.name[language], b.name[language])),
  }))
    .filter((section) => section.terms.length > 0)
    .sort((a, b) => Math.min(...a.terms.map(rank)) - Math.min(...b.terms.map(rank)));
}
