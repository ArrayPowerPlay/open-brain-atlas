/**
 * Content rules for the neuron scenes: complete in both languages, short, honest about
 * simplifications, and backed by sources that exist.
 */
import { describe, expect, it } from 'vitest';
import { neuronScenes, phaseIndexAt, phaseRange, sceneDuration } from '../../../src/data/neuron/index.ts';
import { resolveSource } from '../../../src/data/sources.ts';
import { checkId, checkText, checkUrl, findDuplicates } from './checks.ts';

describe('neuron scenes', () => {
  it('have unique ids and titles', () => {
    expect(findDuplicates(neuronScenes.map((scene) => scene.id))).toEqual([]);
    expect(findDuplicates(neuronScenes.map((scene) => scene.title.en))).toEqual([]);
  });

  it.each(neuronScenes.map((scene) => [scene.id, scene] as const))('%s is complete', (id, scene) => {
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

  it.each(neuronScenes.map((scene) => [scene.id, scene] as const))('%s gives each phase time to be read', (_, scene) => {
    for (const phase of scene.phases) expect(phase.seconds, phase.id).toBeGreaterThanOrEqual(3);
    expect(sceneDuration(scene)).toBeLessThanOrEqual(45);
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
