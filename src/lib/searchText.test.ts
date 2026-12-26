/**
 * Tests for comparing names with what a visitor types.
 */
import { describe, expect, it } from 'vitest';
import { normalizeText } from './searchText.ts';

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
