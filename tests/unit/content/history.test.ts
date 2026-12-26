/**
 * Content rules for the History timeline: complete in both languages, in time order, honest labels,
 * reusable pictures that really exist, and links to regions and lessons that really exist.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  formatHistoryYear,
  getHistoryEra,
  getHistoryEvent,
  HISTORY_ERAS,
  HISTORY_LICENSES,
  HISTORY_LINK_KINDS,
  HISTORY_VERDICTS,
  historyEvents,
  type HistoryImage,
} from '../../../src/data/history/index.ts';
import { lessonScenes } from '../../../src/data/lessons/index.ts';
import { isRegionId } from '../../../src/data/regions/index.ts';
import { checkId, checkText, checkUrl, findDuplicates, normalizeUrl } from './checks.ts';

const PUBLIC_DIR = resolve(import.meta.dirname, '../../../public');
/** Largest picture file, so that a page with two dozen of them stays light. */
const MAX_IMAGE_BYTES = 90 * 1024;
const SENTENCE = { minLength: 40, maxLength: 420, minSentences: 1, maxSentences: 4 };

const images = historyEvents.flatMap(({ image }) => (image.kind === 'picture' ? [image] : []));
const lessonIds: readonly string[] = lessonScenes.map((scene) => scene.id);

/** Reads the pixel size from the header of a WebP file, in its simple lossy or its extended form. */
function webpSize(file: string): { width: number; height: number } {
  const bytes = readFileSync(file);
  const format = bytes.toString('latin1', 0, 4) + bytes.toString('latin1', 8, 16);
  // The extended form stores each side minus one in three bytes.
  if (format === 'RIFFWEBPVP8X') return { width: bytes.readUIntLE(24, 3) + 1, height: bytes.readUIntLE(27, 3) + 1 };
  expect(format).toBe('RIFFWEBPVP8 ');
  return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff };
}

/** Lists the problems of one picture: its texts, credit, file, weight and stored size. */
function checkImage(image: HistoryImage): string[] {
  const file = resolve(PUBLIC_DIR, image.src);
  if (!existsSync(file)) return [`${image.src} does not exist`];
  const size = webpSize(file);
  return [
    ...checkText('alt', image.alt, { minLength: 20, maxLength: 220 }),
    ...checkText('changes', image.credit.changes, { minLength: 8 }),
    // A plain year is the same in both languages, but words are not.
    ...(/^\d{4}$/.test(image.credit.date.en) && image.credit.date.vi === image.credit.date.en ? [] : checkText('date', image.credit.date)),
    ...checkUrl('image source', image.credit.sourceUrl),
    ...(image.credit.title.trim() && image.credit.author.trim() ? [] : ['credit is incomplete']),
    ...(image.credit.license in HISTORY_LICENSES ? [] : [`licence ${image.credit.license} is not allowed`]),
    ...(statSync(file).size <= MAX_IMAGE_BYTES ? [] : [`${image.src} is too heavy`]),
    ...(size.width === image.width && size.height === image.height ? [] : [`${image.src} is ${size.width}x${size.height}`]),
  ];
}

describe('history timeline', () => {
  it('has 18 to 24 events with unique ids', () => {
    expect(historyEvents.length).toBeGreaterThanOrEqual(18);
    expect(historyEvents.length).toBeLessThanOrEqual(24);
    expect(findDuplicates(historyEvents.map((event) => event.id))).toEqual([]);
  });

  it('runs from the oldest event to the newest', () => {
    const years = historyEvents.map((event) => event.year);
    expect(years).toEqual([...years].sort((a, b) => a - b));
    expect(years[0]).toBeLessThan(0);
    expect(years).not.toContain(0);
  });

  it('uses every verdict and every era, with labels in both languages', () => {
    const verdicts = HISTORY_VERDICTS.map(({ id }) => id);
    expect(new Set(historyEvents.map((event) => event.verdict))).toEqual(new Set(verdicts));
    expect(new Set(historyEvents.map(getHistoryEra))).toEqual(new Set(HISTORY_ERAS));
    const options = [...HISTORY_VERDICTS, ...HISTORY_ERAS, ...HISTORY_LINK_KINDS];
    expect(options.flatMap(({ id, label }) => checkText(id, label))).toEqual([]);
  });

  it.each(historyEvents.map((event) => [event.id, event] as const))('%s is complete', (id, event) => {
    const { image } = event;
    expect([
      ...checkId(id),
      ...checkText('name', event.name, { minLength: 8, maxLength: 80 }),
      ...checkText('summary', event.summary, { ...SENTENCE, minLength: 80 }),
      ...checkText('right', event.review.right, SENTENCE),
      ...checkText('missed', event.review.missed, SENTENCE),
      ...checkText('today', event.review.today, SENTENCE),
      ...(event.yearLabel ? checkText('yearLabel', event.yearLabel, { minLength: 3, maxLength: 30 }) : []),
      ...(image.kind === 'picture' ? checkImage(image) : checkText('no picture', image.reason, { minLength: 20 })),
      ...event.links.flatMap((link) => [
        ...checkUrl('link', link.url),
        ...checkText('link summary', link.summary, { minLength: 40, maxLength: 330, minSentences: 1, maxSentences: 3 }),
        ...(link.title.trim() && link.publisher.trim() ? [] : [`${link.url} has no title or publisher`]),
        ...(HISTORY_LINK_KINDS.some(({ id: kind }) => kind === link.kind) ? [] : [`${link.kind} is unknown`]),
      ]),
    ]).toEqual([]);
    expect(findDuplicates(event.links.map(({ url }) => normalizeUrl(url)))).toEqual([]);
    // A video alone is not evidence: something that can be read has to support the text.
    expect(event.links.some(({ kind }) => kind !== 'video')).toBe(true);
    expect(event.regions.filter((region) => !isRegionId(region))).toEqual([]);
    expect(event.lessons.filter((lesson) => !lessonIds.includes(lesson))).toEqual([]);
    expect(findDuplicates([...event.regions, ...event.lessons])).toEqual([]);
  });

  it('has a picture for most events, and keeps no unused picture files', () => {
    expect(images.length).toBeGreaterThanOrEqual(18);
    expect(readdirSync(resolve(PUBLIC_DIR, 'history')).sort()).toEqual(
      images.map(({ src }) => src.replace('history/', '')).sort(),
    );
  });

  it('credits every picture in CREDITS.md with its source and licence', () => {
    const credits = readFileSync(resolve(PUBLIC_DIR, '../CREDITS.md'), 'utf8').split('\n');
    const missing = images.filter(({ src, credit }) => {
      const line = credits.find((text) => text.includes(`\`${src.replace('history/', '')}\``)) ?? '';
      return !line.includes(credit.sourceUrl) || !line.includes(`| ${credit.date.en} | [${HISTORY_LICENSES[credit.license].name.en}]`);
    });
    expect(missing.map(({ src }) => src)).toEqual([]);
  });

  it('writes years for readers, including years before the common era', () => {
    const [first] = historyEvents;
    expect(formatHistoryYear(first!, 'en')).toMatch(/BCE$/);
    expect(formatHistoryYear(first!, 'vi')).toMatch(/TCN$/);
    expect(formatHistoryYear({ year: 1848 }, 'vi')).toBe('1848');
    expect(formatHistoryYear({ year: -400 }, 'en')).toBe('400 BCE');
    expect(formatHistoryYear({ year: -400 }, 'vi')).toBe('400 TCN');
  });

  it('finds an event by id, and returns undefined for an unknown id from the address bar', () => {
    const [first] = historyEvents;
    expect(getHistoryEvent(first!.id)).toBe(first);
    expect(getHistoryEvent('no-such-event')).toBeUndefined();
  });
});
