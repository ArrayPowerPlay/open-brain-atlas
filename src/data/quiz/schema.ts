/**
 * Shape of the written quiz questions ("guess by function"). The other quiz modes build their questions from the
 * brain region data and need no written content.
 */
import type { Localized } from '../../i18n/index.ts';
import { displayName, type RegionId } from '../regions/index.ts';
import type { SourceRef } from '../sources.ts';

/** How hard a question is: 1 is easy, 2 is medium, 3 is hard. */
export type Difficulty = 1 | 2 | 3;

/** One of the four answers. */
export interface QuestionOption {
  /** Unique within its question. For a region answer this is the region id. */
  id: string;
  text: Localized;
  /** Set only when the answer is a brain region. */
  regionId?: RegionId;
}

/** The four answers of a question. The interface must shuffle them: the data often lists the right one first. */
export type QuestionOptions = readonly [QuestionOption, QuestionOption, QuestionOption, QuestionOption];

/** One question with four answers, exactly one of which is right. */
export interface FunctionQuestion {
  /** Stable kebab-case id, used to store progress. Never reuse or rename one. */
  id: string;
  prompt: Localized;
  options: QuestionOptions;
  /** Id of the right option. */
  answer: string;
  /** One to three sentences shown after answering. */
  explanation: Localized;
  /** The region the question is about, for the button that opens its page. */
  regionId: RegionId;
  difficulty: Difficulty;
  /** Pages that support the right answer. At least one. */
  sources: readonly SourceRef[];
}

/** Builds one region answer, named the same way as everywhere else in the app. */
function regionOption(regionId: RegionId): QuestionOption {
  return { id: regionId, regionId, text: { en: displayName(regionId, 'en'), vi: displayName(regionId, 'vi') } };
}

/** Builds the four answers of a question whose answers are all brain regions. */
export function regionOptions(a: RegionId, b: RegionId, c: RegionId, d: RegionId): QuestionOptions {
  return [regionOption(a), regionOption(b), regionOption(c), regionOption(d)];
}
