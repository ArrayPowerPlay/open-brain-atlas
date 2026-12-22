/**
 * Shape of the “Facts & myths” entries.
 */
import type { Localized } from '../../i18n/index.ts';
import type { SourceRef } from '../sources.ts';

/** What every entry has. */
interface FactBase {
  /** Stable kebab-case id. */
  id: string;
  /** Background in 2–4 short sentences, including how sure we are. */
  explanation: Localized;
  /** At least one source that was opened, read and supports this entry. */
  sources: readonly [SourceRef, ...SourceRef[]];
}

/** Something surprising that is true. */
export interface TrueFact extends FactBase {
  kind: 'fact';
  statement: Localized;
}

/** Something people often say, and what the evidence shows instead. */
export interface Myth extends FactBase {
  kind: 'myth';
  claim: Localized;
  reality: Localized;
}

export type Fact = TrueFact | Myth;
