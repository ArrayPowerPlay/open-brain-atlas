/**
 * Tests for the difficult words that can be pressed outside of the lessons: which entries mark words, that they stay few, and
 * that both languages mark the same ones.
 */
import { describe, expect, it } from 'vitest';
import { facts } from '../../../src/data/facts/index.ts';
import type { Piece } from '../../../src/data/glossary/index.ts';
import { historyEvents } from '../../../src/data/history/index.ts';
import { experiments, type LabExperiment } from '../../../src/data/lab/index.ts';
import { compareSteps, followPart, PART_IDS, SITUATIONS, type Situation } from '../../../src/data/lab/when/index.ts';
import { regionContent } from '../../../src/data/regions/index.ts';
import { markEvent, markFact, markNotes, markOutcome, markRegion, markTelling } from '../../../src/features/glossary/pageMarks.ts';
import { createWhen } from '../../../src/features/lab/when/live.ts';
import { initialSettings } from '../../../src/features/lab/settings.ts';
import { LANGUAGES, type Language } from '../../../src/i18n/index.ts';
import { when } from '../../../src/data/lab/when/index.ts';

type Texts = readonly (readonly Piece[])[];

/** The same limit as for a lesson. */
const MOST_WORDS = 9;

const all: readonly LabExperiment[] = experiments;
const situations: readonly Situation[] = SITUATIONS;

/** Returns what each step of a story in "When you…" marks. */
function tellingsOf(settings: { what?: number; lens?: number }, language: Language): Texts {
  const simulation = createWhen({ ...initialSettings(when), ...settings });
  const { steps } = simulation.getReport().telling!;
  return Array.from({ length: steps }, (_none, step) => {
    simulation.goTo!(step);
    return markTelling(simulation.getReport().telling!, language);
  });
}

/** Everything that is read as one: an entry of a list, the panel of a region, or one story. */
const PLACES: readonly (readonly [string, (language: Language) => Texts])[] = [
  ...facts.map((fact) => [`facts/${fact.id}`, (language: Language) => [markFact(fact, language)]] as const),
  ...historyEvents.map((event) => [`history/${event.id}`, (language: Language) => {
    const { summary, right, missed, today } = markEvent(event, language);
    return [summary, right, missed, today];
  }] as const),
  ...regionContent.map((content) => [`region/${content.id}`, (language: Language) => {
    const { summary, location, functions, basics, note } = markRegion(content, language);
    return [summary, location, ...functions, ...basics, ...(note ? [note] : [])];
  }] as const),
  ...all.map((experiment) => [`lab/${experiment.id}`, (language: Language) => markNotes(experiment, language)] as const),
  ...all.flatMap((experiment) => Object.entries(experiment.outcomes).map(([name, text]) =>
    [`lab/${experiment.id}/${name}`, (language: Language) => [markOutcome(experiment, text[language], language)]] as const)),
  ...situations.map(({ id }, what) => [`when/${id}`, (language: Language) => tellingsOf({ what }, language)] as const),
  ...PART_IDS.map((part) => [`follow/${part}`, (language: Language) => tellingsOf({ lens: followPart(part) }, language)] as const),
];

const idsIn = (texts: Texts) => texts.flat().flatMap(({ term }) => (term ? [term.id] : []));
const place = (name: string) => PLACES.find(([id]) => id === name)![1];

describe('difficult words outside of the lessons', () => {
  it.each(PLACES)('are few, marked once and the same in both languages: %s', (_name, mark) => {
    const [en, vi] = LANGUAGES.map((language) => idsIn(mark(language)));
    expect([...vi!].sort()).toEqual([...en!].sort());
    expect(new Set(en).size).toBe(en!.length);
    expect(en!.length).toBeLessThanOrEqual(MOST_WORDS);
  });

  it.each(LANGUAGES)('stay few on a whole experiment page (%s)', (language) => {
    for (const experiment of all) {
      const words = new Set([...idsIn(markNotes(experiment, language)), ...Object.values(experiment.outcomes).flatMap((text) => idsIn([markOutcome(experiment, text[language], language)]))]);
      expect(words.size, experiment.id).toBeLessThanOrEqual(MOST_WORDS);
    }
  });

  it('can be opened where a newcomer meets them', () => {
    expect(idsIn(place('facts/glia-just-glue')('vi'))).toEqual(['myelin', 'axon', 'synapse']);
    expect(idsIn(place('history/loewi-chemical-signal')('vi'))).toContain('acetylcholine');
    expect(idsIn(place('region/pons')('vi'))).toEqual(expect.arrayContaining(['medulla', 'rem-sleep', 'cerebellum']));
    expect(idsIn(place('lab/stimulate/fires')('vi'))).toEqual(['neuron', 'action-potential']);
    expect(idsIn(place('when/fear')('vi'))).toEqual(expect.arrayContaining(['thalamus', 'amygdala', 'hypothalamus']));
  });

  it('leave out the region that the panel is about', () => {
    for (const { id } of regionContent) for (const language of LANGUAGES) expect(idsIn(place(`region/${id}`)(language))).not.toContain(id);
  });

  it('leave out what the title of a step already names, when one part is followed', () => {
    expect(idsIn(place('follow/thalamus')('vi'))).not.toContain('thalamus');
  });

  it('keep the texts as they are', () => {
    for (const { id, summary } of historyEvents) {
      for (const language of LANGUAGES) expect(place(`history/${id}`)(language)[0]!.map(({ text }) => text).join('')).toBe(summary[language]);
    }
  });

  it('do not turn a list of parts in a comparison into a row of links', () => {
    const [first, second] = situations;
    expect(compareSteps(first!, second!).length).toBeGreaterThan(0);
    expect(idsIn(tellingsOf({ what: 0, lens: 2 }, 'en'))).toEqual([]);
  });

  it('never take a first impulse for a nerve impulse', () => {
    expect(idsIn(place('follow/frontal')('en'))).not.toContain('action-potential');
  });
});

describe('the quiz', () => {
  // The meaning of a word can give away the answer. The end-to-end test looks at the pages themselves.
  it('has no way to mark a word: none of its files uses the glossary', () => {
    const files = import.meta.glob<string>(['../../../src/features/quiz/**/*.{ts,tsx}', '../../../src/features/lessons/check/**/*.{ts,tsx}'], {
      query: '?raw', import: 'default', eager: true,
    });
    expect(Object.keys(files).length).toBeGreaterThan(20);
    expect(Object.entries(files).filter(([, text]) => /from '[^']*glossary/.test(text)).map(([path]) => path)).toEqual([]);
  });
});
