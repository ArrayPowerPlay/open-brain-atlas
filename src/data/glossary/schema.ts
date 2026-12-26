/**
 * Shape of one entry in the list of difficult words. Visitors open an entry by pressing the word where it stands in a text.
 */
import type { Localized } from '../../i18n/index.ts';
import type { RegionId } from '../regions/index.ts';
import type { SourceRef } from '../sources.ts';

export interface GlossaryTerm {
  /** Kebab-case id. */
  id: string;
  /** Title of the explanation. Vietnamese shows it together with the English name if the two differ. */
  name: Localized;
  /** Every way the word is written in the texts, plurals included. Letter case does not matter; the longest match wins. */
  forms: Localized<readonly string[]>;
  /** Other common names, each found in at least two independent sources in that language (one is enough in English). The texts do not use them. */
  alsoCalled?: Partial<Localized<readonly string[]>>;
  /** One or two sentences for somebody who has never heard the word. */
  meaning: Localized;
  /** The region whose page says more, if there is one. */
  region?: RegionId;
  /**
   * Lessons where the word stays unmarked because marking it would only distract: they explain it right where they use it,
   * mean something else by it, or already have many marked words.
   */
  explainedIn?: readonly string[];
  /** Pages that were opened, read and support the meaning. */
  sources: readonly [SourceRef, ...SourceRef[]];
}
