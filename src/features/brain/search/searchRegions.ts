/**
 * Finds brain regions by their English or Vietnamese name, whatever the interface language.
 */
import { normalizeText, rateMatch } from '../../../lib/searchText.ts';
import { REGION_NAMES, REGIONS, type RegionId } from '../../../data/regions/index.ts';

/** Normalised names and aliases of every region, prepared once. */
const INDEX = REGIONS.map(({ id }) => {
  const { name, aliases } = REGION_NAMES[id];
  return {
    id,
    names: [name.en, name.vi].map(normalizeText),
    aliases: [...aliases.en, ...aliases.vi].map(normalizeText),
  };
});

/** Returns the ids of matching regions, best match first. Any name beats any alias. */
export function searchRegions(input: string): RegionId[] {
  const query = normalizeText(input);
  if (!query) return [];
  return INDEX.map(({ id, names, aliases }) => ({
    id,
    score: Math.min(...names.map((name) => rateMatch(name, query)), ...aliases.map((alias) => 3 + rateMatch(alias, query))),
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
