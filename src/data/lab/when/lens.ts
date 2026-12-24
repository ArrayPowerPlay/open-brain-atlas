/**
 * What the visitor can look at in "When you…", and the words for it: one situation step by step, two situations side by
 * side, or one part of the brain through all situations. The last two are put together from the roles in situations.ts.
 */
import type { Localized } from '../../../i18n/index.ts';
import { PART_IDS, partName, PARTS, type PartId } from './parts.ts';
import { SITUATIONS, type Situation } from './situations.ts';

/** Values of the setting `lens`: 0 for one situation, then one for each to compare with, then one for each part. */
const COMPARE = 1;
const FOLLOW = 11;

export type Lens =
  | { kind: 'steps' }
  | { kind: 'compare'; other: number }
  | { kind: 'follow'; part: PartId };

/** Reads a value of the setting. */
export function readLens(value: number): Lens {
  const part = PART_IDS[value - FOLLOW];
  if (part) return { kind: 'follow', part };
  return value >= COMPARE && value < COMPARE + SITUATIONS.length ? { kind: 'compare', other: value - COMPARE } : { kind: 'steps' };
}
/** Returns the value of the setting for a situation to compare with, or for a part to follow. */
export const compareWith = (id: (typeof SITUATIONS)[number]['id']): number => COMPARE + SITUATIONS.findIndex((item) => item.id === id);
export const followPart = (part: PartId): number => FOLLOW + PART_IDS.indexOf(part);

/** The options of the setting, in groups. */
export const LENS_GROUPS = [
  { options: [{ value: 0, label: { en: 'Step by step', vi: 'Từng bước một' } }] },
  {
    label: { en: 'Compare with', vi: 'So với' },
    options: SITUATIONS.map((item, index) => ({ value: COMPARE + index, label: { en: `Compare: ${item.clause.en}`, vi: `So với: ${item.clause.vi}` } })),
  },
  {
    label: { en: 'Follow one part through all five situations', vi: 'Theo một vùng qua cả năm tình huống' },
    options: PART_IDS.map((part, index) => ({ value: FOLLOW + index, label: { en: `Follow: ${PARTS[part].en}`, vi: `Theo: ${PARTS[part].vi}` } })),
  },
];

/** What is written about a step. */
export interface Said {
  title: Localized;
  text: Localized;
}

/** The parts that a situation names, in the usual order. */
export const partsOf = ({ roles }: Situation): PartId[] => PART_IDS.filter((part) => roles[part]);

/** Joins names to a list for a sentence. */
function list(parts: readonly PartId[], language: 'en' | 'vi'): string {
  const names = parts.map((part) => PARTS[part][language]);
  const and = language === 'en' ? ' and ' : ' và ';
  return names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + and + names.at(-1)!;
}

export interface CompareStep extends Said {
  kind: 'first' | 'second' | 'shared';
  parts: PartId[];
}

/** Returns the steps of a comparison: what only one situation names, then what both do. A step without parts is left out. */
export function compareSteps(first: Situation, second: Situation): CompareStep[] {
  const [mine, others] = [partsOf(first), partsOf(second)];
  /** Describes the parts that only one of the two names. */
  const only = (kind: 'first' | 'second', { clause }: Situation, parts: PartId[]): CompareStep => ({
    kind,
    parts,
    title: { en: `Mentioned only ${clause.en}`, vi: `Chỉ nói tới ${clause.vi}` },
    text: {
      en: `The ${list(parts, 'en')}. The other story does not mention ${parts.length > 1 ? 'them, but they' : 'it, but it'} never ${parts.length > 1 ? 'switch' : 'switches'} off.`,
      vi: `Đó là ${list(parts, 'vi')}. Tình huống kia không nhắc tới ${parts.length > 1 ? 'các vùng này, nhưng chúng' : 'vùng này, nhưng ở đó vùng này'} không hề tắt.`,
    },
  });
  const shared = mine.filter((part) => others.includes(part));
  const steps: CompareStep[] = [
    only('first', first, mine.filter((part) => !others.includes(part))),
    only('second', second, others.filter((part) => !mine.includes(part))),
    {
      kind: 'shared',
      parts: shared,
      title: { en: `In both: ${shared.length} parts`, vi: `Có ở cả hai: ${shared.length} vùng` },
      text: {
        en: `The ${list(shared, 'en')}. The same part does a different job each time, often in a different spot within it.`,
        vi: `Đó là ${list(shared, 'vi')}. Cùng một vùng nhưng mỗi lần làm việc khác, và nhiều khi ở chỗ khác trong vùng đó.`,
      },
    },
  ];
  return steps.filter(({ parts }) => parts.length > 0);
}

/** One stop on the way of a part through the situations. */
export interface FollowStep extends Said {
  situation: number;
}

/** Returns what a part has to do in every situation that names it. */
export function followSteps(part: PartId): FollowStep[] {
  const all: readonly Situation[] = SITUATIONS;
  return all.flatMap(({ roles, clause }, situation) => {
    const role = roles[part];
    const name = partName(part);
    return role ? [{ situation, title: { en: `${name.en}, ${clause.en}`, vi: `${name.vi}, ${clause.vi}` }, text: role }] : [];
  });
}

/** Shown when a situation is compared with itself. */
export const SAME: Said = {
  title: { en: 'That is the same situation', vi: 'Hai tình huống này là một' },
  text: { en: 'Choose another one to compare it with, or go back to “Step by step”.', vi: 'Hãy chọn một tình huống khác để so sánh, hoặc quay về “Từng bước một”.' },
};
