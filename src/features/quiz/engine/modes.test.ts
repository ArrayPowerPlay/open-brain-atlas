/**
 * Tests for the questions each mode builds.
 */
import { describe, expect, it } from 'vitest';
import { functionQuestions } from '../../../data/quiz/index.ts';
import { getRegion, REGIONS, type RegionId } from '../../../data/regions/index.ts';
import { byFunction } from './byFunction.ts';
import { answerForPick, describedRegions, findRegion } from './findRegion.ts';
import { nameRegion } from './nameRegion.ts';
import { seeded } from './testing.ts';

const RUNS = 40;

/** Tells whether one region contains the other. */
const isFamily = (a: RegionId, b: RegionId) => getRegion(a).parent === b || getRegion(b).parent === a;

describe('nameRegion', () => {
  it('has one card per region', () => {
    expect(nameRegion.cards.map((card) => card.id)).toEqual(REGIONS.map((region) => region.id));
  });

  it.each(REGIONS.map((region) => region.id))('offers four fair names for %s', (id) => {
    const random = seeded(3);
    for (let run = 0; run < RUNS; run += 1) {
      const question = nameRegion.build(id, random);
      const options = question.options as RegionId[];
      expect(question).toMatchObject({ cardId: id, regionId: id, answer: id });
      expect(new Set(options).size).toBe(4);
      expect(options).toContain(id);
      expect(options.filter((option) => isFamily(option, id))).toEqual([]);
      // At least two of the wrong names come from the same layer.
      const near = options.filter((option) => option !== id && getRegion(option).layer === getRegion(id).layer);
      expect(near.length).toBeGreaterThanOrEqual(2);
      expect(nameRegion.isValid(question)).toBe(true);
    }
  });

  it('puts the right name in every place', () => {
    const random = seeded(5);
    const places = Array.from({ length: RUNS }, () => nameRegion.build('pons', random).options.indexOf('pons'));
    expect(new Set(places).size).toBe(4);
  });

  it('recognises questions that no longer fit the data', () => {
    const question = nameRegion.build('pons', seeded(1));
    expect(nameRegion.isValid({ ...question, options: ['pons', 'left-brain', 'insula', 'thalamus'] })).toBe(false);
    expect(nameRegion.isValid({ ...question, options: ['insula', 'thalamus', 'amygdala', 'medulla'] })).toBe(false);
    expect(nameRegion.isValid({ ...question, cardId: 'left-brain' })).toBe(false);
  });
});

describe('findRegion', () => {
  it.each(REGIONS.map((region) => region.id))('accepts a click on any region for %s and describes four fair ones', (id) => {
    const question = findRegion.build(id, seeded(3));
    expect(question).toMatchObject({ cardId: id, regionId: id, answer: id });
    expect([...question.options].sort()).toEqual(REGIONS.map((region) => region.id).sort());
    const described = describedRegions(question);
    expect(described).toHaveLength(4);
    expect(described).toContain(id);
    expect(described.filter((other) => isFamily(other, id))).toEqual([]);
    expect(findRegion.isValid(question)).toBe(true);
  });

  it('counts a part as its lobe, but not a lobe as its part', () => {
    const lobe = findRegion.build('frontal-lobe', seeded(1));
    expect(answerForPick(lobe, 'motor-cortex')).toBe('frontal-lobe');
    expect(answerForPick(lobe, 'frontal-lobe')).toBe('frontal-lobe');
    expect(answerForPick(lobe, 'somatosensory-cortex')).toBe('somatosensory-cortex');
    const part = findRegion.build('motor-cortex', seeded(1));
    expect(answerForPick(part, 'frontal-lobe')).toBe('frontal-lobe');
    expect(answerForPick(part, 'prefrontal-cortex')).toBe('prefrontal-cortex');
  });

  it('recognises questions that no longer fit the data', () => {
    const question = findRegion.build('pons', seeded(1));
    expect(findRegion.isValid({ ...question, options: question.options.slice(1) })).toBe(false);
    expect(findRegion.isValid({ ...question, options: [...question.options].reverse() })).toBe(false);
    expect(findRegion.isValid({ ...question, answer: 'insula' })).toBe(false);
    expect(findRegion.isValid({ ...question, cardId: 'left-brain' })).toBe(false);
  });
});

describe('byFunction', () => {
  it('has one card per written question', () => {
    expect(byFunction.cards).toHaveLength(functionQuestions.length);
  });

  it('shuffles the four written answers', () => {
    const random = seeded(9);
    const places = new Set<number>();
    for (const { id, answer, options } of functionQuestions) {
      const question = byFunction.build(id, random);
      expect(question.answer).toBe(answer);
      expect([...question.options].sort()).toEqual(options.map((option) => option.id).sort());
      expect(byFunction.isValid(question)).toBe(true);
      places.add(question.options.indexOf(answer));
    }
    expect(places.size).toBe(4);
  });

  it('recognises questions that no longer fit the data', () => {
    const question = byFunction.build(functionQuestions[0]?.id ?? '', seeded(1));
    expect(byFunction.isValid({ ...question, cardId: 'removed-question' })).toBe(false);
    expect(byFunction.isValid({ ...question, options: question.options.slice(1) })).toBe(false);
    expect(byFunction.isValid({ ...question, answer: 'something-else' })).toBe(false);
  });
});
