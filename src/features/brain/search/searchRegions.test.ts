/**
 * Tests for finding regions by name.
 */
import { describe, expect, it } from 'vitest';
import { isRegionName, normalizeText, searchRegions } from './searchRegions.ts';

describe('normalizeText', () => {
  it.each([
    ['Hồi hải mã', 'hoi hai ma'],
    ['ĐỒI thị', 'doi thi'],
    ['thuỳ', 'thuy'],
    ['thùy', 'thuy'],
    ['  corpus-callosum  ', 'corpus callosum'],
    // The same letters typed as separate combining marks.
    ['Thuỳ đảo'.normalize('NFD'), 'thuy dao'],
  ])('turns %j into %j', (input, expected) => {
    expect(normalizeText(input)).toBe(expected);
  });
});

describe('searchRegions', () => {
  it.each([
    ['hippo', 'hippocampus'],
    ['hồi hải mã', 'hippocampus'],
    ['hoi hai ma', 'hippocampus'],
    ['chan hai ma', 'hippocampus'],
    ['thùy trán', 'frontal-lobe'],
    ['THUỲ TRÁN', 'frontal-lobe'],
    ['doi thi', 'thalamus'],
    ['đồi thị', 'thalamus'],
    ['thalamus', 'thalamus'],
    ['tieu nao', 'cerebellum'],
    ['callosum corpus', 'corpus-callosum'],
    ['the hanh nhan', 'amygdala'],
    // Names that Vietnamese books use and the site does not.
    ['nhân nền', 'basal-ganglia'],
    ['trung não', 'midbrain'],
    ['hành tuỷ', 'medulla'],
    ['vùng hạ đồi', 'hypothalamus'],
    ['vỏ não đai', 'cingulate-cortex'],
    ['vỏ thính giác', 'temporal-lobe'],
    ['vỏ não thính giác', 'temporal-lobe'],
    ['vỏ não thị giác', 'occipital-lobe'],
    ['vỏ tiền vận động', 'frontal-lobe'],
    ['vỏ não tiền vận động', 'frontal-lobe'],
  ])('%j finds %s first', (query, expected) => {
    expect(searchRegions(query)[0]).toBe(expected);
  });

  it('puts matches at the start of a name before matches inside it and matches in aliases', () => {
    expect(searchRegions('thuy')).toEqual(
      expect.arrayContaining(['frontal-lobe', 'parietal-lobe', 'temporal-lobe', 'occipital-lobe', 'insula']),
    );
    expect(searchRegions('thalamus')).toEqual(['thalamus', 'hypothalamus']);
    expect(searchRegions('brainstem')).toEqual(['midbrain', 'pons', 'medulla']);
  });

  it('finds nothing for an empty query or an unknown word', () => {
    expect(searchRegions('  ')).toEqual([]);
    expect(searchRegions('xyz')).toEqual([]);
    expect(searchRegions('hippo xyz')).toEqual([]);
  });
});

describe('isRegionName', () => {
  it('knows complete names and aliases in both languages, however they are typed', () => {
    for (const query of ['Hippocampus', 'hoi hai ma', 'Hồi hải mã', 'seahorse']) expect(isRegionName(query)).toBe(true);
    for (const query of ['', 'hippo', 'memory']) expect(isRegionName(query)).toBe(false);
  });
});
