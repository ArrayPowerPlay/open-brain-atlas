/**
 * Content rules for the written quiz questions: enough of them, spread evenly over the regions, bilingual, sourced,
 * and with four fair answers that do not overlap or give the right one away.
 */
import { describe, expect, it } from 'vitest';
import { functionQuestions, type FunctionQuestion, type QuestionOption } from '../../../src/data/quiz/index.ts';
import { getRegion, isRegionId, REGION_NAMES, REGIONS, type RegionId } from '../../../src/data/regions/index.ts';
import { resolveSource } from '../../../src/data/sources.ts';
import { LANGUAGES, type Language } from '../../../src/i18n/index.ts';
import { checkId, checkText, checkUrl, findDuplicates, normalizeUrl } from './checks.ts';

const PROMPT = { minLength: 25, maxLength: 230, minSentences: 1, maxSentences: 4 };
const OPTION = { minLength: 3, maxLength: 80, maxSentences: 0 };
const EXPLANATION = { minLength: 50, maxLength: 340, minSentences: 1, maxSentences: 3 };

/** Structures that lie inside the temporal lobe although the model lists them as regions of their own. */
const INSIDE_TEMPORAL_LOBE: readonly RegionId[] = ['hippocampus', 'amygdala'];

/** Returns the right option of a question. A wrong answer id throws. */
function rightOption(question: FunctionQuestion): QuestionOption {
  const option = question.options.find((candidate) => candidate.id === question.answer);
  if (!option) throw new Error(`${question.id}: the answer is not one of the options`);
  return option;
}

/** Returns the length of the longest wrong option in one language. */
function longestWrong(question: FunctionQuestion, language: Language): number {
  return Math.max(...question.options.filter(({ id }) => id !== question.answer).map(({ text }) => text[language].length));
}

/** Returns the share of questions whose right option is longer than every other one. */
function shareWithLongestAnswer(questions: readonly FunctionQuestion[], language: Language): number {
  const longest = questions.filter((question) => rightOption(question).text[language].length > longestWrong(question, language));
  return longest.length / questions.length;
}

/** Lists the pairs of regions in which one contains the other. */
function findNestedRegions(regionIds: readonly RegionId[]): string[] {
  return regionIds.flatMap((id) => {
    const container = getRegion(id).parent ?? (INSIDE_TEMPORAL_LOBE.includes(id) ? 'temporal-lobe' : null);
    return container && regionIds.includes(container) ? [`${id} is part of ${container}`] : [];
  });
}

describe('function questions as a set', () => {
  it('has about 100 questions', () => {
    expect(functionQuestions.length).toBeGreaterThanOrEqual(96);
    expect(functionQuestions.length).toBeLessThanOrEqual(104);
  });

  it('never repeats an id or a prompt', () => {
    expect(findDuplicates(functionQuestions.map(({ id }) => id))).toEqual([]);
    for (const language of LANGUAGES) {
      expect(findDuplicates(functionQuestions.map(({ prompt }) => prompt[language].toLowerCase()))).toEqual([]);
    }
  });

  it.each(REGIONS.map(({ id }) => id))('has 4 to 6 questions about %s', (id) => {
    const count = functionQuestions.filter(({ regionId }) => regionId === id).length;
    expect(count).toBeGreaterThanOrEqual(4);
    expect(count).toBeLessThanOrEqual(6);
  });

  it.each([
    [1, 0.35, 0.45],
    [2, 0.35, 0.45],
    [3, 0.15, 0.25],
  ])('has a fair share of difficulty %i', (difficulty, min, max) => {
    const share = functionQuestions.filter((question) => question.difficulty === difficulty).length / functionQuestions.length;
    expect(share).toBeGreaterThanOrEqual(min);
    expect(share).toBeLessThanOrEqual(max);
  });

  it.each(LANGUAGES)('rarely makes the right answer the longest one (%s)', (language) => {
    const written = functionQuestions.filter((question) => !rightOption(question).regionId);
    expect(shareWithLongestAnswer(functionQuestions, language)).toBeLessThanOrEqual(0.4);
    expect(shareWithLongestAnswer(written, language)).toBeLessThanOrEqual(0.4);
  });
});

describe('each function question', () => {
  const cases = functionQuestions.map((question) => [question.id, question] as const);

  it.each(cases)('%s is complete and bilingual', (id, question) => {
    expect([
      ...checkId(id),
      ...checkText('prompt', question.prompt, PROMPT),
      ...question.options.flatMap((option) => [...checkId(option.id), ...checkText(option.id, option.text, OPTION)]),
      ...checkText('explanation', question.explanation, EXPLANATION),
    ]).toEqual([]);
    expect(isRegionId(question.regionId)).toBe(true);
  });

  it.each(cases)('%s has four different answers, one of them right', (_, question) => {
    expect(question.options).toHaveLength(4);
    expect(findDuplicates(question.options.map((option) => option.id))).toEqual([]);
    for (const language of LANGUAGES) {
      expect(findDuplicates(question.options.map((option) => option.text[language].toLowerCase()))).toEqual([]);
    }
  });

  // Region names have a fixed length, so this only makes sense for answers written by hand.
  const written = cases.filter(([, question]) => !rightOption(question).regionId);
  it.each(written)('%s does not give the right answer away by its length', (_, question) => {
    for (const language of LANGUAGES) {
      expect(rightOption(question).text[language].length).toBeLessThanOrEqual(longestWrong(question, language) * 1.35);
    }
  });

  it.each(cases)('%s does not mix nested regions or name the right one', (_, question) => {
    const regionIds = question.options.flatMap(({ regionId }) => (regionId ? [regionId] : []));
    expect([0, 4]).toContain(regionIds.length);
    expect(findNestedRegions(regionIds)).toEqual([]);

    const { regionId } = rightOption(question);
    if (!regionId) return;
    expect(regionId).toBe(question.regionId);
    for (const name of LANGUAGES.map((language) => REGION_NAMES[regionId].name[language])) {
      for (const language of LANGUAGES) {
        expect(question.prompt[language].toLowerCase()).not.toContain(name.toLowerCase());
      }
    }
  });

  it.each(cases)('%s has valid sources', (_, question) => {
    const sources = question.sources.map(resolveSource);
    expect(sources.length).toBeGreaterThanOrEqual(1);
    expect(sources.flatMap((source) => checkUrl('source', source.url))).toEqual([]);
    expect(findDuplicates(sources.map((source) => normalizeUrl(source.url)))).toEqual([]);
    for (const source of sources) {
      expect(source.title.trim()).not.toBe('');
      expect(source.publisher.trim()).not.toBe('');
    }
  });
});
