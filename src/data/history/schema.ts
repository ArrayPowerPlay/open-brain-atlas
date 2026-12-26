/**
 * Shape of the History timeline: what people thought about the brain, and how well it has held up.
 */
import type { Localized } from '../../i18n/index.ts';
import type { lessonScenes } from '../lessons/index.ts';
import type { RegionId } from '../regions/index.ts';

/** How well the idea has held up. Shown as a word, never by colour alone. */
export const HISTORY_VERDICTS = [
  { id: 'right', label: { en: 'Right', vi: 'Đúng' } },
  { id: 'partly', label: { en: 'Partly right', vi: 'Đúng một phần' } },
  { id: 'wrong', label: { en: 'Wrong', vi: 'Sai' } },
  { id: 'debated', label: { en: 'Still debated', vi: 'Còn tranh luận' } },
] as const satisfies readonly { id: string; label: Localized }[];

export type HistoryVerdict = (typeof HISTORY_VERDICTS)[number]['id'];

/** A stretch of the timeline. It lasts until the next one starts. */
export interface HistoryEra {
  id: string;
  label: Localized;
  /** First year of the era; negative years are before the common era. */
  from: number;
}

/** Eras from oldest to newest. The era of an event follows from its year. */
export const HISTORY_ERAS = [
  { id: 'ancient-medieval', label: { en: 'Before 1500', vi: 'Trước năm 1500' }, from: -Infinity },
  { id: 'early-modern', label: { en: '1500–1799', vi: 'Từ 1500 đến 1799' }, from: 1500 },
  { id: 'nineteenth-century', label: { en: '19th century', vi: 'Thế kỷ 19' }, from: 1800 },
  { id: 'early-twentieth', label: { en: '1900–1949', vi: 'Từ 1900 đến 1949' }, from: 1900 },
  { id: 'late-twentieth', label: { en: '1950–1999', vi: 'Từ 1950 đến 1999' }, from: 1950 },
  { id: 'twenty-first-century', label: { en: '21st century', vi: 'Thế kỷ 21' }, from: 2000 },
] as const satisfies readonly HistoryEra[];

/** What kind of page a link opens. */
export const HISTORY_LINK_KINDS = [
  { id: 'original', label: { en: 'Original work', vi: 'Tài liệu gốc' } },
  { id: 'review', label: { en: 'Research paper', vi: 'Bài nghiên cứu' } },
  { id: 'article', label: { en: 'Easy read', vi: 'Bài dễ đọc' } },
  { id: 'video', label: { en: 'Video', vi: 'Phim ngắn' } },
] as const satisfies readonly { id: string; label: Localized }[];

export interface HistoryLink {
  kind: (typeof HISTORY_LINK_KINDS)[number]['id'];
  /** Original title, never translated. */
  title: string;
  publisher: string;
  url: string;
  /** What the reader will find there, in our own words. */
  summary: Localized;
}

/** Licences that allow publishing a picture again, also after changes. The short names of Creative Commons are never translated. */
export const HISTORY_LICENSES = {
  'public-domain': { name: { en: 'Public domain', vi: 'Phạm vi công cộng' }, url: 'https://creativecommons.org/publicdomain/mark/1.0/' },
  'cc-by-4.0': { name: { en: 'CC BY 4.0', vi: 'CC BY 4.0' }, url: 'https://creativecommons.org/licenses/by/4.0/' },
  'cc-by-sa-3.0': { name: { en: 'CC BY-SA 3.0', vi: 'CC BY-SA 3.0' }, url: 'https://creativecommons.org/licenses/by-sa/3.0/' },
  'cc-by-sa-3.0-de': { name: { en: 'CC BY-SA 3.0 DE', vi: 'CC BY-SA 3.0 DE' }, url: 'https://creativecommons.org/licenses/by-sa/3.0/de/' },
  'cc-by-sa-4.0': { name: { en: 'CC BY-SA 4.0', vi: 'CC BY-SA 4.0' }, url: 'https://creativecommons.org/licenses/by-sa/4.0/' },
} as const satisfies Record<string, { name: Localized; url: string }>;

/** A picture stored in `public/history/`, with everything its credit line needs. */
export interface HistoryImage {
  kind: 'picture';
  /** Path below the public folder. */
  src: string;
  /** Real pixel size, so the page does not jump while the picture loads. */
  width: number;
  height: number;
  alt: Localized;
  credit: {
    /** Title of the file at the source, never translated. */
    title: string;
    author: string;
    /** When the picture was made, as the source states it. A plain year is the same in both languages. */
    date: Localized;
    license: keyof typeof HISTORY_LICENSES;
    sourceUrl: string;
    /** What this project changed. */
    changes: Localized;
  };
}

/** Says why an event has no picture; the page then draws one of its own. */
export interface NoHistoryImage {
  kind: 'none';
  reason: Localized;
}

/** One stop on the timeline. */
export interface HistoryEvent {
  /** Stable kebab-case id, used in the address. */
  id: string;
  /** Year used for sorting; negative means before the common era. */
  year: number;
  /** Wording for years that are not exact. Without it the plain year is shown. */
  yearLabel?: Localized;
  name: Localized;
  /** What happened, in a few short sentences. */
  summary: Localized;
  verdict: HistoryVerdict;
  review: {
    /** What they got right at the time. */
    right: Localized;
    /** What was wrong, missing or harmful. */
    missed: Localized;
    /** How it is understood today. */
    today: Localized;
  };
  image: HistoryImage | NoHistoryImage;
  links: readonly [HistoryLink, ...HistoryLink[]];
  regions: readonly RegionId[];
  lessons: readonly (typeof lessonScenes)[number]['id'][];
}
