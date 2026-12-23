/**
 * Content rules for the lesson scenes: complete in both languages, short, honest about
 * simplifications, and backed by sources that exist.
 */
import { describe, expect, it } from 'vitest';
import { lessonScenes, phaseIndexAt, phaseRange, sceneDuration } from '../../../src/data/lessons/index.ts';
import { resolveSource } from '../../../src/data/sources.ts';
import { checkId, checkText, checkUrl, findDuplicates } from './checks.ts';

/** Most syllables (Vietnamese) or words (English) per second that a beginner can read while watching the picture. */
const PACE = { vi: 4, en: 3 };

/** Counts what spaces separate: words in English, syllables in Vietnamese. */
const countWords = (text: string) => text.split(/\s+/).length;

describe('lesson scenes', () => {
  it('have unique ids and titles', () => {
    expect(findDuplicates(lessonScenes.map((scene) => scene.id))).toEqual([]);
    expect(findDuplicates(lessonScenes.map((scene) => scene.title.en))).toEqual([]);
  });

  it.each(lessonScenes.map((scene) => [scene.id, scene] as const))('%s is complete', (id, scene) => {
    expect([
      ...checkId(id),
      ...checkText('title', scene.title, { maxLength: 40 }),
      ...checkText('description', scene.description, { minLength: 60, maxLength: 320, minSentences: 1, maxSentences: 2 }),
      ...scene.phases.flatMap((phase) => [
        ...checkId(phase.id),
        ...checkText(`${phase.id}.title`, phase.title, { maxLength: 45 }),
        ...checkText(`${phase.id}.text`, phase.text, { minLength: 40, maxLength: 260, minSentences: 1, maxSentences: 3 }),
      ]),
      ...Object.values(scene.labels).flatMap((label) => checkText('label', label, { maxLength: 28 })),
      ...scene.simplified.flatMap((note) =>
        checkText('simplified', note, { minLength: 30, maxLength: 260, minSentences: 1, maxSentences: 2 }),
      ),
    ]).toEqual([]);
    expect(findDuplicates(scene.phases.map((phase) => phase.id))).toEqual([]);
    expect(scene.phases.length).toBeGreaterThanOrEqual(3);
    expect(scene.simplified.length).toBeGreaterThanOrEqual(2);
    expect(scene.sources.length).toBeGreaterThanOrEqual(2);
    expect(scene.sources.map(resolveSource).flatMap(({ url }) => checkUrl('source', url))).toEqual([]);
  });

  it.each(lessonScenes.map((scene) => [scene.id, scene] as const))('%s gives each phase time to be read', (_, scene) => {
    for (const phase of scene.phases) expect(phase.seconds, phase.id).toBeGreaterThanOrEqual(3);
    expect(sceneDuration(scene)).toBeLessThanOrEqual(45);
    const tooFast = scene.phases.flatMap(({ id, seconds, text }) =>
      (['vi', 'en'] as const).flatMap((language) => {
        const pace = countWords(text[language]) / seconds;
        return pace > PACE[language] ? [`${id} (${language}): ${pace.toFixed(1)} per second`] : [];
      }),
    );
    expect(tooFast).toEqual([]);
  });

  it('are written in British English, like the rest of the site', () => {
    const texts = lessonScenes.flatMap((scene) => [
      scene.title, scene.description, ...scene.phases.flatMap(({ title, text }) => [title, text]), ...Object.values(scene.labels), ...scene.simplified,
    ]);
    const american = /\b(\w*meters?|neighbor\w*|\w*colou?r(?<!colour)|center\w*|fiber\w*|behavior\w*|gray|\w+(?<!s)ize[ds]?(?<!size[ds]?))\b/i;
    expect(texts.map(({ en }) => en).filter((text) => american.test(text))).toEqual([]);
  });

  it('never break a line between a number and its unit', () => {
    const texts = lessonScenes.flatMap((scene) => [...scene.phases.map(({ text }) => text), ...scene.simplified]);
    const breakable = /\d (ms|mV|milliseconds|metres|mili giây|mét)\b/;
    expect(texts.flatMap(({ en, vi }) => [en, vi]).filter((text) => breakable.test(text))).toEqual([]);
  });

  it('introduce every ion by name before they use its symbol', () => {
    const names = { 'Na⁺': ['sodium', 'natri'], 'K⁺': ['potassium', 'kali'], 'Ca²⁺': ['calcium', 'canxi'], 'Mg²⁺': ['magnesium', 'magiê'] };
    for (const scene of lessonScenes) {
      for (const [symbol, [en, vi]] of Object.entries(names)) {
        const first = scene.phases.find(({ text }) => text.en.replaceAll('Na⁺/K⁺', '').includes(symbol));
        if (!first) continue;
        expect(first.text.en, `${scene.id} ${first.id}`).toMatch(new RegExp(`${en}\\b[^.]*\\(${symbol}\\)`, 'i'));
        expect(first.text.vi, `${scene.id} ${first.id}`).toMatch(new RegExp(`${vi}\\s\\(${symbol}\\)`, 'i'));
      }
    }
  });
});

describe('phase timing', () => {
  const scene = {
    phases: [
      { id: 'one', seconds: 2 },
      { id: 'two', seconds: 3 },
    ],
  };

  it('adds up the phases', () => {
    expect(sceneDuration(scene)).toBe(5);
    expect(phaseRange(scene, 'two')).toEqual({ start: 2, end: 5 });
  });

  it('finds the phase of a moment; a boundary belongs to the next phase and the end to the last', () => {
    expect([0, 1.99, 2, 5, 9].map((time) => phaseIndexAt(scene, time))).toEqual([0, 0, 1, 1, 1]);
  });
});
