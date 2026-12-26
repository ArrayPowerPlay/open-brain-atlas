/**
 * Finds the difficult words in a text. Authors do not mark anything: they write as usual, and every word of the list is
 * found by the forms given there. `createMarker` remembers what it has marked, so each word is marked once per text.
 */
import { LANGUAGES, type Language } from '../../i18n/index.ts';
import type { GlossaryTerm } from './schema.ts';
import { NOT_TERMS, TERMS } from './terms.ts';

/** A stretch of text, with the term it stands for if it is a difficult word. */
export interface Piece {
  text: string;
  term?: GlossaryTerm;
}

/** Marks the next text. Texts must be given in reading order. */
export type Marker = (text: string) => readonly Piece[];

interface Finder {
  pattern: RegExp;
  /** Terms by form in lower case. Expressions from NOT_TERMS are found, too, but have no term. */
  terms: ReadonlyMap<string, GlossaryTerm>;
}

/**
 * Builds the search of one language. Longer forms come first, so that "motor cortex" is not taken for "cortex", and a form
 * must stand between spaces or punctuation.
 */
function createFinder(language: Language): Finder {
  const terms = new Map(TERMS.flatMap((term) => term.forms[language].map((form) => [form.toLowerCase(), term] as const)));
  const forms = [...terms.keys(), ...NOT_TERMS[language]].sort((a, b) => b.length - a.length);
  return { pattern: new RegExp(`(?<![\\p{L}\\p{N}])(?:${forms.join('|')})(?![\\p{L}\\p{N}])`, 'giu'), terms };
}

const FINDERS = Object.fromEntries(LANGUAGES.map((language) => [language, createFinder(language)])) as Record<Language, Finder>;

/**
 * Returns a function that splits texts into pieces. It leaves out terms that it has marked before, or that the place where the
 * texts stand explains itself.
 * @param context That place: the id of a lesson, or `lab/<id>`, `history/<id>`, `facts/<id>` or `region/<id>`. The page of a region
 * is all about that region, so its name is never marked there.
 */
export function createMarker(language: Language, context: string): Marker {
  const { pattern, terms } = FINDERS[language];
  const seen = new Set<string>();
  const isExplained = ({ id, explainedIn }: GlossaryTerm) => context === `region/${id}` || explainedIn?.includes(context);
  return (text) => {
    const pieces: Piece[] = [];
    let end = 0;
    for (const match of text.matchAll(pattern)) {
      const term = terms.get(match[0].toLowerCase());
      if (!term || seen.has(term.id) || isExplained(term)) continue;
      seen.add(term.id);
      if (match.index > end) pieces.push({ text: text.slice(end, match.index) });
      pieces.push({ text: match[0], term });
      end = match.index + match[0].length;
    }
    if (end < text.length) pieces.push({ text: text.slice(end) });
    return pieces;
  };
}
