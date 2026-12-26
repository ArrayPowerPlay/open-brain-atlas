/**
 * Shape of one entry in the list of difficult words. Visitors open an entry by pressing the word where it stands in a text.
 */
import type { Localized } from '../../i18n/index.ts';
import type { RegionId } from '../regions/index.ts';
import type { SourceRef } from '../sources.ts';

/** The groups of the dictionary, from the places in the brain to how it is studied. */
export const GLOSSARY_GROUPS = [
  { id: 'surface', label: { en: 'Surface of the brain', vi: 'Bề mặt não' } },
  { id: 'deep', label: { en: 'Deep parts, cerebellum, brainstem and spinal cord', vi: 'Phần sâu, tiểu não, thân não và tuỷ sống' } },
  { id: 'cells', label: { en: 'Cells and signals', vi: 'Tế bào và tín hiệu' } },
  { id: 'chemicals', label: { en: 'Substances in the brain', vi: 'Các chất trong não' } },
  { id: 'research', label: { en: 'Sleep, illness and how we measure', vi: 'Giấc ngủ, bệnh và cách đo' } },
] as const satisfies readonly { id: string; label: Localized }[];

export type GlossaryGroupId = (typeof GLOSSARY_GROUPS)[number]['id'];

export interface GlossaryTerm {
  /** Kebab-case id, also used in the address `#/glossary/<id>`. A word for a region of the 3D brain has the id of that region. */
  id: string;
  /** Where the word stands in the dictionary. */
  group: GlossaryGroupId;
  /** Title of the explanation. Vietnamese shows it together with the English name if the two differ. */
  name: Localized;
  /** Every way the word is written in the texts, plurals included. Letter case does not matter; the longest match wins. */
  forms: Localized<readonly string[]>;
  /** Other common names, each found in at least two independent sources in that language (one is enough in English). They stand only here, not in the meaning. */
  alsoCalled?: Partial<Localized<readonly string[]>>;
  /** One or two sentences for somebody who has never heard the word. */
  meaning: Localized;
  /** The region whose page says more, if there is one. */
  region?: RegionId;
  /**
   * Places where the word stays unmarked because marking it would only distract: they explain it right where they use it,
   * mean something else by it, or already have many marked words. A lesson is named by its id; see `createMarker` for the others.
   */
  explainedIn?: readonly string[];
  /** Pages that were opened, read and support the meaning. */
  sources: readonly [SourceRef, ...SourceRef[]];
}
