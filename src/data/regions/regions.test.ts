/**
 * Tests for region names, colours and lookups.
 */
import { describe, expect, it } from 'vitest';
import css from '../../styles/tokens.css?raw';
import {
  displayName,
  getChildRegions,
  getRegion,
  getRegionContent,
  isRegionId,
  REGION_NAMES,
  REGIONS,
  regionContent,
} from './index.ts';

describe('region names', () => {
  it('names every region in both languages, without repeats', () => {
    expect(Object.keys(REGION_NAMES).sort()).toEqual(REGIONS.map((region) => region.id).sort());
    for (const language of ['en', 'vi'] as const) {
      const names = Object.values(REGION_NAMES).map(({ name }) => name[language].trim());
      expect(names).not.toContain('');
      expect(new Set(names).size).toBe(names.length);
    }
  });

  it('gives every region its own colour token that exists', () => {
    const colors = Object.values(REGION_NAMES).map((names) => names.color);
    expect(new Set(colors).size).toBe(colors.length);
    for (const color of colors) expect(css).toContain(`${color}:`);
  });

  it('shows the English name next to the Vietnamese one', () => {
    expect(displayName('hippocampus', 'vi')).toBe('Hồi hải mã (Hippocampus)');
    expect(displayName('hippocampus', 'en')).toBe('Hippocampus');
  });
});

describe('region lookups', () => {
  it('recognises region ids only', () => {
    expect(isRegionId('insula')).toBe(true);
    expect(isRegionId('white-matter')).toBe(false);
    expect(isRegionId(undefined)).toBe(false);
  });

  it('finds children and structure', () => {
    expect(getChildRegions('frontal-lobe').map((region) => region.id)).toEqual(['prefrontal-cortex', 'motor-cortex']);
    expect(getChildRegions('insula')).toEqual([]);
    expect(getRegion('motor-cortex').parent).toBe('frontal-lobe');
  });

  it('returns the content of a region once it is written, and undefined before', () => {
    for (const { id } of REGIONS) {
      expect(getRegionContent(id)).toBe(regionContent.find((content) => content.id === id));
    }
  });
});
