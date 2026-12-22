/**
 * Reusable checks for bilingual content data. Resources and facts use them now; brain regions and
 * quiz questions can use the same ones. Each check returns a list of readable problems, and an
 * empty list means the content is fine, so one failing test shows every mistake at once.
 */
import { LANGUAGES, type Localized } from '../../../src/i18n/index.ts';

/** Limits for one localized text. Every limit is optional and applies to each language on its own. */
export interface TextLimits {
  minLength?: number;
  maxLength?: number;
  minSentences?: number;
  maxSentences?: number;
}

/** Counts sentences by their closing punctuation. A decimal point inside a number does not count. */
export function countSentences(text: string): number {
  return (text.match(/[.!?…]["”’)]*(?=\s|$)/g) ?? []).length;
}

/** Checks that both languages are filled in, tidy, different from each other and within the limits. */
export function checkText(where: string, text: Localized, limits: TextLimits = {}): string[] {
  const problems: string[] = [];
  for (const language of LANGUAGES) {
    const value = text[language];
    const label = `${where}.${language}`;
    const sentences = countSentences(value);
    if (value.trim() === '') problems.push(`${label} is empty`);
    if (value !== value.trim() || /\s{2,}/.test(value)) problems.push(`${label} has stray spaces`);
    if (value !== value.normalize('NFC')) problems.push(`${label} is not NFC-normalized`);
    if (value.length < (limits.minLength ?? 1)) problems.push(`${label} is too short (${value.length} characters)`);
    if (value.length > (limits.maxLength ?? Infinity)) problems.push(`${label} is too long (${value.length} characters)`);
    if (sentences < (limits.minSentences ?? 0)) problems.push(`${label} has too few sentences (${sentences})`);
    if (sentences > (limits.maxSentences ?? Infinity)) problems.push(`${label} has too many sentences (${sentences})`);
  }
  if (text.en === text.vi) problems.push(`${where} is the same in both languages`);
  return problems;
}

/** Checks that an id is kebab-case, so it is safe in URLs and storage keys. */
export function checkId(id: string): string[] {
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) ? [] : [`"${id}" is not kebab-case`];
}

/** Checks that a link is a complete https address without spaces. */
export function checkUrl(where: string, url: string): string[] {
  const valid = URL.canParse(url) && new URL(url).protocol === 'https:' && !/\s/.test(url);
  return valid ? [] : [`${where} is not a valid https URL: ${url}`];
}

/** Checks that a date is a real calendar day written as YYYY-MM-DD and is not before the project started. */
export function checkDate(where: string, date: string): string[] {
  const parsed = new Date(`${date}T00:00:00Z`);
  const real = !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date);
  return real && date.length === 10 && date >= '2026-01-01' ? [] : [`${where} is not a valid date: ${date}`];
}

/** Returns each value that appears more than once. */
export function findDuplicates(values: readonly string[]): string[] {
  return [...new Set(values.filter((value, index) => values.indexOf(value) !== index))];
}

/** Reduces a URL to the part that identifies the page, so near-identical links count as duplicates. */
export function normalizeUrl(url: string): string {
  const { hostname, pathname, search } = new URL(url);
  return `${hostname.replace(/^www\./, '')}${pathname.replace(/\/$/, '')}${search}`.toLowerCase();
}
