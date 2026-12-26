/**
 * Finds brain regions by what they do or where they are, in the English and the Vietnamese texts at once. The texts
 * are large, so load this file on demand; searchRegions.ts finds names without it.
 */
import { regionContent, type RegionId } from '../../../data/regions/index.ts';
import type { Localized } from '../../../i18n/index.ts';
import { normalizeText } from '../../../lib/searchText.ts';

/** A region that fits, with the sentence that tells why. */
export interface ContentMatch {
  id: RegionId;
  kind: 'function' | 'location';
  reason: Localized;
}

/** Shorter queries would match almost every text. */
const MIN_LENGTH = 2;
/** From this length on, the last word may be unfinished. Shorter beginnings fit too many Vietnamese words. */
const MIN_PREFIX = 3;

/** Words for the same thing, of which the texts often use only one. */
const SYNONYMS: readonly (readonly string[])[] = [
  ['trí nhớ', 'ký ức', 'ghi nhớ'],
  ['thị giác', 'nhìn', 'mắt'],
  ['thính giác', 'âm thanh', 'nghe'],
  ['vận động', 'cử động'],
  ['nói', 'lời nói', 'ngôn ngữ'],
  ['vision', 'sight', 'eyes'],
  ['hearing', 'sound'],
  ['speech', 'language'],
  ['thở', 'hô hấp'],
  ['spatial', 'space'],
];

/** Reduces a text to lowercase words with their accents, separated and surrounded by single spaces. */
const toWords = (text: string) => ` ${text.toLowerCase().normalize('NFC').replace(/[^\p{Letter}\p{Number}]+/gu, ' ').trim()} `;

/** Turns the English plural "memories" into "memory", so that either finds the other. */
const toSingular = (text: string) => text.replace(/(\p{Letter}{3})ies(?= |$)/gu, '$1y');

/** The two forms in which a text can be searched: with its accents, and without. */
const formsOf = (text: string) => ({
  accented: toSingular(toWords(text)),
  plain: toSingular(` ${normalizeText(text)} `),
});

/** Splits a text into its sentences, side by side in both languages, or keeps it whole where they do not pair up. */
function splitSentences(text: Localized): Localized[] {
  const [en, vi] = [text.en, text.vi].map((part) => part.split(/(?<=[.!?]) /));
  if (!en || !vi || en.length !== vi.length) return [text];
  return en.map((sentence, index) => ({ en: sentence, vi: vi[index] ?? '' }));
}

/** Every sentence to search in, prepared once. A lower `rank` tells more about a region: its summary comes first. */
const INDEX = regionContent.map(({ id, summary, functions, location }) => ({
  id,
  sentences: [
    { rank: 0, reason: summary },
    ...functions.en.map((en, index) => ({ rank: 1, reason: { en, vi: functions.vi[index] ?? '' } })),
    ...splitSentences(location).map((reason) => ({ rank: 2, reason })),
  ].map((sentence) => ({ ...sentence, forms: [formsOf(sentence.reason.en), formsOf(sentence.reason.vi)] })),
}));

/** A match with the rank of its best sentence, and the length of its summary if that fits (otherwise 0). */
type RankedMatch = ContentMatch & { rank: number; length: number };

/**
 * Returns the matches for words in one form. Every region appears once, with its shortest sentence that fits; one
 * about its place only if nothing else does.
 */
function find(words: readonly string[], form: 'accented' | 'plain'): RankedMatch[] {
  const wanted = words.map((word) => {
    const text = formsOf(word)[form].trimEnd();
    return text.trim().length < MIN_PREFIX ? `${text} ` : text;
  });
  return INDEX.flatMap(({ id, sentences }) => {
    const fitting = sentences.filter(({ forms }) => forms.some((texts) => wanted.some((text) => texts[form].includes(text))));
    const [best] = fitting;
    if (!best) return [];
    const kind = best.rank < 2 ? 'function' : 'location';
    const { reason } = fitting
      .filter(({ rank }) => kind === 'location' || rank < 2)
      .reduce((shortest, next) => (next.reason.en.length < shortest.reason.en.length ? next : shortest));
    return [{ id, kind, reason, rank: best.rank, length: best.rank === 0 ? best.reason.en.length : 0 }];
  });
}

/**
 * Returns the regions whose texts contain the query as a phrase, the most telling ones first. Regions with it in their
 * summary lead, and among them the shortest summary, as it is about little else. Accents that are typed count, as they
 * tell "thở" from "thơ"; if nothing fits, or if there are none, they are ignored.
 */
export function searchContent(input: string): ContentMatch[] {
  const query = normalizeText(input);
  if (query.length < MIN_LENGTH) return [];
  const group = SYNONYMS.find((words) => words.some((word) => normalizeText(word) === query));
  const isAccented = toWords(input).trim() !== query;
  // Synonyms are written with accents, so they are only looked for exactly as written.
  const others = group ? find(group.filter((word) => normalizeText(word) !== query), 'accented') : [];
  const typed = isAccented ? find([input], 'accented') : [];
  const own = typed.length > 0 ? typed : find([input], 'plain');
  const all = [...own, ...others.filter(({ id }) => !own.some((match) => match.id === id))];
  return all.sort((a, b) => a.rank - b.rank || a.length - b.length).map(({ id, kind, reason }) => ({ id, kind, reason }));
}
