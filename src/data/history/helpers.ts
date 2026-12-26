/**
 * Small builders that keep the event files short. They add no meaning of their own.
 */
import type { Localized } from '../../i18n/index.ts';
import type { HistoryImage, HistoryLink } from './schema.ts';

/** Pairs the two languages. */
export const t = (en: string, vi: string): Localized => ({ en, vi });

/** Builds a link of any kind. */
export function link(kind: HistoryLink['kind'], title: string, publisher: string, url: string, summary: Localized): HistoryLink {
  return { kind, title, publisher, url, summary };
}

/** Builds the address of an article in PubMed Central. */
export const pmc = (id: number): string => `https://pmc.ncbi.nlm.nih.gov/articles/PMC${id}/`;

/** The usual change made to a picture. */
export const RESIZED = t('Resized and saved as WebP.', 'Thu nhỏ và lưu thành WebP.');

/** Builds a picture that comes from Wikimedia Commons; `file` is the exact file name there. A date in both languages
 * may be given as one text if it is a plain year. */
export function commons(
  name: string,
  [width, height]: readonly [number, number],
  alt: Localized,
  file: string,
  { date, ...credit }: Pick<HistoryImage['credit'], 'author' | 'license'> & { date: Localized | string },
  changes: Localized = RESIZED,
): HistoryImage {
  const page = encodeURIComponent(file.replaceAll(' ', '_')).replaceAll('%2C', ',');
  return {
    kind: 'picture',
    src: `history/${name}.webp`,
    width,
    height,
    alt,
    credit: { title: file.replace(/\.\w+$/, ''), ...credit, date: typeof date === 'string' ? t(date, date) : date, sourceUrl: `https://commons.wikimedia.org/wiki/File:${page}`, changes },
  };
}
