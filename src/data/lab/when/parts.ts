/**
 * The parts of the brain that the experiment "When you…" can follow through all situations. They are large on purpose:
 * two situations may use the same lobe, but rarely the same few cells in it.
 */
import type { Localized } from '../../../i18n/index.ts';

/** Names as they stand in the middle of a sentence. The order is that of every list on the page. */
export const PARTS = {
  frontal: { en: 'frontal lobe', vi: 'thuỳ trán' },
  parietal: { en: 'parietal lobe', vi: 'thuỳ đỉnh' },
  temporal: { en: 'temporal lobe', vi: 'thuỳ thái dương' },
  occipital: { en: 'occipital lobe', vi: 'thuỳ chẩm' },
  thalamus: { en: 'thalamus', vi: 'đồi thị' },
  hypothalamus: { en: 'hypothalamus', vi: 'vùng dưới đồi' },
  hippocampus: { en: 'hippocampus', vi: 'hồi hải mã' },
  amygdala: { en: 'amygdala', vi: 'hạch hạnh nhân' },
  basalGanglia: { en: 'basal ganglia', vi: 'hạch nền' },
  cerebellum: { en: 'cerebellum', vi: 'tiểu não' },
  brainstem: { en: 'brainstem', vi: 'thân não' },
} as const satisfies Record<string, Localized>;

export type PartId = keyof typeof PARTS;
export const PART_IDS = Object.keys(PARTS) as PartId[];

/** Writes the first letter as a capital, for the beginning of a sentence or a label. */
const capital = (text: string) => text.charAt(0).toLocaleUpperCase() + text.slice(1);
/** Returns the name as it stands on its own. */
export const partName = (id: PartId): Localized => ({ en: capital(PARTS[id].en), vi: capital(PARTS[id].vi) });
