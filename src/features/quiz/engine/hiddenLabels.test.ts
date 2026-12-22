/**
 * Tests for the pictures and questions of the mode "Hidden labels".
 */
import { describe, expect, it } from 'vitest';
import { getRegion, LAYERS, REGIONS } from '../../../data/regions/index.ts';
import { FIGURES, figureOf, hiddenLabels } from './hiddenLabels.ts';
import { seeded } from './testing.ts';

describe('FIGURES', () => {
  it.each(FIGURES.map((figure) => [figure.id, figure] as const))('%s shows four to seven labels that never overlap', (_, figure) => {
    const { regions, visibleLayers } = figure;
    expect(regions.length).toBeGreaterThanOrEqual(4);
    expect(regions.length).toBeLessThanOrEqual(7);
    expect(new Set(regions).size).toBe(regions.length);
    // A lobe and a part of it in one picture would give one place two names.
    for (const id of regions) expect(regions).not.toContain(getRegion(id).parent);
    for (const layer of visibleLayers) expect(LAYERS).toContain(layer);
  });

  it('asks for something in every picture', () => {
    const asking = new Set(REGIONS.map(({ id }) => figureOf(id).id));
    expect(FIGURES.map(({ id }) => id).filter((id) => !asking.has(id))).toEqual([]);
  });
});

describe('hiddenLabels', () => {
  it('has one card per region', () => {
    expect(hiddenLabels.cards.map((card) => card.id)).toEqual(REGIONS.map((region) => region.id));
  });

  it.each(REGIONS.map((region) => region.id))('asks for %s in a picture that shows it', (id) => {
    expect(figureOf(id).regions).toContain(id);
    const question = hiddenLabels.build(id, seeded(1));
    expect(question).toEqual({ cardId: id, regionId: id, options: ['knew', 'missed'], answer: 'knew' });
    expect(hiddenLabels.isValid(question)).toBe(true);
  });

  it('recognises questions that no longer fit the data', () => {
    const question = hiddenLabels.build('pons', seeded(1));
    expect(hiddenLabels.isValid({ ...question, cardId: 'left-brain' })).toBe(false);
    expect(hiddenLabels.isValid({ ...question, answer: 'missed' })).toBe(false);
    expect(hiddenLabels.isValid({ ...question, options: ['missed', 'knew'] })).toBe(false);
    expect(() => hiddenLabels.build('left-brain', seeded(1))).toThrow('left-brain');
  });
});
