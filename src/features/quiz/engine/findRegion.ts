/**
 * Questions of the mode "Find the region": a name is given, the place on the 3D brain is wanted.
 */
import { getRegion, isRegionId, REGIONS, type RegionId } from '../../../data/regions/index.ts';
import type { QuestionSource } from './mode.ts';
import { pickWrongRegions } from './nameRegion.ts';
import { regionOf, type Question } from './round.ts';
import { shuffle } from './random.ts';

/** How many regions are offered as descriptions, for people who cannot point at the brain. */
const DESCRIBED = 4;

/**
 * Returns the answer that a click on the brain gives. The model reports the smallest region under the pointer, so
 * a click on a part of the wanted lobe counts as the lobe. The other way round it does not: a lobe is not its part.
 */
export function answerForPick(question: Question, picked: RegionId): RegionId {
  const regionId = regionOf(question);
  return getRegion(picked).parent === regionId ? regionId : picked;
}

/** Returns the regions to offer as descriptions: the right one and three others, in the order drawn. */
export const describedRegions = ({ options }: Question): RegionId[] => options.slice(0, DESCRIBED).filter(isRegionId);

/** Every region can be clicked, so every region is an option. The described ones come first. */
export const findRegion: QuestionSource = {
  cards: REGIONS.map(({ id }) => ({ id, group: id, level: 1 })),
  build: (cardId, random) => {
    if (!isRegionId(cardId)) throw new Error(`Unknown region id: ${cardId}`);
    const described = shuffle([cardId, ...pickWrongRegions(cardId, random)], random);
    const others = REGIONS.map(({ id }) => id).filter((id) => !described.includes(id));
    return { cardId, regionId: cardId, options: [...described, ...others], answer: cardId };
  },
  isValid: (question) => {
    const { cardId, regionId, options, answer } = question;
    return (
      regionId !== undefined &&
      cardId === regionId &&
      answer === regionId &&
      options.length === REGIONS.length &&
      REGIONS.every(({ id }) => options.includes(id)) &&
      describedRegions(question).includes(regionId)
    );
  },
};
