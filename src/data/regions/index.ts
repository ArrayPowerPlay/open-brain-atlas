/**
 * Entry point of the brain region data: structure, names and written content, with lookups by id.
 */
import type { Language } from '../../i18n/index.ts';
import { regionContent } from './content.ts';
import { REGION_NAMES } from './names.ts';
import type { RegionContent } from './schema.ts';
import { REGION_STRUCTURE, type RegionId, type RegionStructure } from './structure.ts';

export * from './schema.ts';
export * from './structure.ts';
export { REGION_NAMES, regionContent };

/** One region with its exact id type. */
export interface Region extends RegionStructure {
  readonly id: RegionId;
  readonly parent: RegionId | null;
}

/** Every region in display order: a parent is directly followed by its children. */
export const REGIONS: readonly Region[] = REGION_STRUCTURE;

/** Tells whether a text, for example from the address bar, is the id of a region. */
export function isRegionId(value: string | null | undefined): value is RegionId {
  return REGIONS.some((region) => region.id === value);
}

/** Returns the structure of a region. */
export function getRegion(id: RegionId): Region {
  const region = REGIONS.find((candidate) => candidate.id === id);
  if (!region) throw new Error(`Unknown region id: ${id}`);
  return region;
}

/** Returns the regions directly inside a region, or an empty list. */
export function getChildRegions(id: RegionId): readonly Region[] {
  return REGIONS.filter((region) => region.parent === id);
}

/** Returns the written content of a region, or undefined while nobody has written it. */
export function getRegionContent(id: RegionId): RegionContent | undefined {
  return regionContent.find((content) => content.id === id);
}

/** Returns the name to show: "Hippocampus" in English, "Hồi hải mã (Hippocampus)" in Vietnamese. */
export function displayName(id: RegionId, language: Language): string {
  const { name } = REGION_NAMES[id];
  return language === 'vi' ? `${name.vi} (${name.en})` : name.en;
}
