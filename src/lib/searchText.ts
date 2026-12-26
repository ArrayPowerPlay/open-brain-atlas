/**
 * Compares short names with what a visitor types into a search box. Accents and letter case are ignored, so "hoi hai ma",
 * "thùy trán" and "thuỳ trán" all work.
 */

/** Reduces a text to lowercase words without accents. "đ" is a letter of its own, so it is replaced by hand. */
export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Mark}/gu, '')
    .replaceAll('đ', 'd')
    .replace(/[^\p{Letter}\p{Number}]+/gu, ' ')
    .trim();
}

/** Rates how well a name matches, both in the form of `normalizeText`: 0 is best (it starts with the query), Infinity is no match. */
export function rateMatch(name: string, query: string): number {
  if (name.startsWith(query)) return 0;
  const words = name.split(' ');
  if (query.split(' ').every((part) => words.some((word) => word.startsWith(part)))) return 1;
  return name.includes(query) ? 2 : Infinity;
}
