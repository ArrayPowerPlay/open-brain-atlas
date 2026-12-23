/**
 * Finds brain regions by their English or Vietnamese name, whatever the interface language.
 * Accents and letter case are ignored, so "hoi hai ma", "thùy trán" and "thuỳ trán" all work.
 */
import { REGION_NAMES, REGIONS, type RegionId } from '../../../data/regions/index.ts';

/** Reduces a text to lowercase words without accents. "đ" is a letter of its own, so it is replaced by hand. */
export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Mark}/gu, '')
    .replaceAll('đ', 'd')
    .replace(/[^\p{Letter}\p{Number}]+/gu, ' ')
    .trim();
}

/** Normalised names and aliases of every region, prepared once. */
const INDEX = REGIONS.map(({ id }) => {
  const { name, aliases } = REGION_NAMES[id];
  return {
    id,
    names: [name.en, name.vi].map(normalizeText),
    aliases: [...aliases.en, ...aliases.vi].map(normalizeText),
  };
});

/** Rates how well one text matches: 0 is best (it starts with the query), Infinity is no match. */
function rate(text: string, query: string): number {
  if (text.startsWith(query)) return 0;
  const words = text.split(' ');
  if (query.split(' ').every((part) => words.some((word) => word.startsWith(part)))) return 1;
  return text.includes(query) ? 2 : Infinity;
}

/** Returns the ids of matching regions, best match first. Any name beats any alias. */
export function searchRegions(input: string): RegionId[] {
  const query = normalizeText(input);
  if (!query) return [];
  return INDEX.map(({ id, names, aliases }) => ({
    id,
    score: Math.min(...names.map((name) => rate(name, query)), ...aliases.map((alias) => 3 + rate(alias, query))),
  }))
    .filter(({ score }) => score < Infinity)
    .sort((a, b) => a.score - b.score)
    .map(({ id }) => id);
}

/** Tells whether a query is the complete name of a region, or another name for it. */
export function isRegionName(input: string): boolean {
  const query = normalizeText(input);
  return INDEX.some(({ names, aliases }) => names.includes(query) || aliases.includes(query));
}
