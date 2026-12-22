/**
 * Questions of the mode "Which region is this?": one region lights up, four names to choose from.
 */
import { getRegion, isRegionId, REGIONS, type RegionId } from '../../../data/regions/index.ts';
import type { QuestionSource } from './mode.ts';
import { shuffle, type Random } from './random.ts';

/** How many of the three wrong names come from the same layer. The third comes from anywhere. */
const NEARBY = 2;

/** Tells whether one region contains the other. Both light up together, so they never share a question. */
function overlap(a: RegionId, b: RegionId): boolean {
  return getRegion(a).parent === b || getRegion(b).parent === a;
}

/** Returns three wrong but believable regions to set beside the right one. */
export function pickWrongRegions(id: RegionId, random: Random): RegionId[] {
  const others = shuffle(REGIONS.filter((region) => region.id !== id && !overlap(region.id, id)), random);
  const near = others.filter(({ layer }) => layer === getRegion(id).layer).slice(0, NEARBY);
  const rest = others.filter((region) => !near.includes(region));
  return [...near, ...rest].slice(0, 3).map((region) => region.id);
}

export const nameRegion: QuestionSource = {
  cards: REGIONS.map(({ id }) => ({ id, regionId: id, level: 1 })),
  build: (cardId, random) => {
    if (!isRegionId(cardId)) throw new Error(`Unknown region id: ${cardId}`);
    const options = shuffle([cardId, ...pickWrongRegions(cardId, random)], random);
    return { cardId, regionId: cardId, options, answer: cardId };
  },
  isValid: ({ cardId, regionId, options, answer }) =>
    cardId === regionId && answer === regionId && options.length === 4 && options.includes(answer) && options.every(isRegionId),
};
