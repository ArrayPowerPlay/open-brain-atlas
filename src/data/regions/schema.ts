/**
 * Shape of the names and the written content of brain regions. Geometry and hierarchy are in structure.ts.
 */
import type { Localized } from '../../i18n/index.ts';
import type { SourceRef } from '../sources.ts';
import type { RegionId } from './structure.ts';

/** Name, search words and colour of one region. */
export interface RegionNames {
  /** The Vietnamese name alone; use `displayName()` to show it together with the English one. */
  name: Localized;
  /** Other names people may type in the search box. Accents and letter case do not matter. */
  aliases: Localized<readonly string[]>;
  /** Colour token on the model and in lists. */
  color: `--region-${number}`;
}

/** Text shown in the information panel of one region. */
export interface RegionContent {
  id: RegionId;
  /** Where it is, in everyday words. */
  location: Localized;
  /** One sentence for a beginner. */
  summary: Localized;
  /** 2–4 main points. A region takes part in many functions, so avoid "this region = that function". */
  functions: Localized<string[]>;
  /** 2–4 short paragraphs for "Learn more". */
  basics: Localized<string[]>;
  /** What the model or the text simplifies. */
  note?: Localized;
  /** Where the content comes from. */
  sources: SourceRef[];
  /** Ids of entries in src/data/resources. */
  furtherReading: string[];
}
