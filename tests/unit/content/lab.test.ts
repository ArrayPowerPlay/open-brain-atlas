/**
 * Content rules for the experiments: complete in both languages, examples that the controls allow, links that exist, and
 * an explanation for everything that a simulation can report.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { experiments, type LabExperiment } from '../../../src/data/lab/index.ts';
import { locateScene } from '../../../src/data/lessons/index.ts';
import { resolveSource } from '../../../src/data/sources.ts';

const FOLDERS = { stimulate: 'stimulation', myelin: 'conduction', teach: 'pairing' } as const;

/** Collects every pair of texts in a piece of content. */
function texts(value: unknown): { en: string; vi: string }[] {
  if (typeof value !== 'object' || value === null) return [];
  if ('en' in value && 'vi' in value) return [value as { en: string; vi: string }];
  return Object.values(value).flatMap(texts);
}
const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

describe.each(experiments.map((experiment) => [experiment.id, experiment as LabExperiment] as const))('experiment %s', (id, experiment) => {
  it('is complete in both languages, with the same numbers to fill in', () => {
    for (const { en, vi } of texts(experiment)) {
      expect(en.trim()).not.toBe('');
      expect(vi.trim()).not.toBe('');
      expect(placeholders(vi), en).toEqual(placeholders(en));
    }
  });

  it('has only examples that the controls allow', () => {
    for (const { settings } of experiment.presets) {
      for (const [name, value] of Object.entries(settings)) {
        const param = experiment.params.find((item) => item.id === name)!;
        if (param.kind === 'range') expect((value! - param.min) % param.step === 0 && value! >= param.min && value! <= param.max).toBe(true);
        else if (param.kind === 'choice') expect(param.options.map((option) => option.value)).toContain(value);
        else expect(value! >= 0 && value! < 2 ** param.count).toBe(true);
      }
    }
  });

  it('leads to a lesson and to sources over a safe or known address', () => {
    expect(locateScene(experiment.lesson)).toBeDefined();
    for (const { title, publisher, url } of experiment.sources.map(resolveSource)) {
      expect(title && publisher).toBeTruthy();
      expect(url).toMatch(/^https:\/\/|^http:\/\/www\.scholarpedia\.org\//);
    }
  });

  it('explains everything that the simulation can report', () => {
    const code = readFileSync(`src/features/lab/${FOLDERS[id]}/live.ts`, 'utf8');
    const words = (pattern: RegExp) => new Set([...code.matchAll(pattern)].flatMap((match) => [...match[1]!.matchAll(/'([\w-]+)'/g)].map(([, word]) => word!)));
    const told = words(/(?:tell|createReporter)\((.*?)(?:, \{|, numbers|\))/g);
    for (const outcome of told) expect(Object.keys(experiment.outcomes), outcome).toContain(outcome);
    expect(told.size).toBe(Object.keys(experiment.outcomes).length);
    const completed = words(/complete\((.*?)\)/g);
    expect([...completed].sort()).toEqual(experiment.challenges.map((challenge) => challenge.id).sort());
  });
});
