/**
 * Tests for the settings of the experiments and the links that carry them.
 */
import { describe, expect, it } from 'vitest';
import { experiments } from '../../data/lab/index.ts';
import { formatSettings, initialSettings, parseSettings } from './settings.ts';

describe('settings in a link', () => {
  it.each(experiments.map((experiment) => [experiment.id, experiment] as const))('%s: every example survives a round trip', (_id, experiment) => {
    for (const { settings } of experiment.presets) {
      const whole = { ...initialSettings(experiment), ...settings };
      expect(parseSettings(experiment, formatSettings(experiment, whole))).toEqual(whole);
    }
  });

  it.each(experiments.map((experiment) => [experiment.id, experiment] as const))('%s: takes only allowed values, one by one', (_id, experiment) => {
    const usual = initialSettings(experiment);
    for (const broken of [undefined, '', '=', '&&', 'nope=3', 'constructor=1', '__proto__=1']) expect(parseSettings(experiment, broken)).toEqual(usual);
    for (const { id } of experiment.params) {
      for (const value of ['', '-1', '1e2', '0x10', '999999', '7.5', 'abc', '007', ' 5']) {
        expect(parseSettings(experiment, `${id}=${value}`)[id], `${id}=${value}`).toBe(usual[id]);
      }
    }
  });

  it('keeps the good part of a link that is partly broken, and the first of two values', () => {
    const stimulation = experiments.find(({ id }) => id === 'stimulate')!;
    expect(parseSettings(stimulation, 'strength=85&inputs=9&inhibition=20&strength=5')).toEqual({ strength: 85, inputs: initialSettings(stimulation).inputs, inhibition: 20 });
  });
});
