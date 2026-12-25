/**
 * Tests that every sentence about what has just happened comes with the numbers it needs, from the first moment on.
 */
import { describe, expect, it } from 'vitest';
import { experiments, type LabExperiment } from '../../data/lab/index.ts';
import { createConduction } from './conduction/live.ts';
import { createPairing } from './pairing/live.ts';
import { initialSettings } from './settings.ts';
import { createStimulation } from './stimulation/live.ts';
import { createWhen } from './when/live.ts';
import { createWiring } from './wiring/live.ts';

const CREATE = { stimulate: createStimulation, myelin: createConduction, teach: createPairing, network: createWiring, when: createWhen };

describe.each(experiments.map(({ id }) => id))('what %s says', (id) => {
  const experiment = experiments.find((item) => item.id === id) as LabExperiment;
  const settings = [initialSettings(experiment), ...experiment.presets.map((preset) => Object.assign(initialSettings(experiment), preset.settings))];

  it.each(settings.map((each) => [JSON.stringify(each), each] as const))('has all its numbers with %s', (_, chosen) => {
    const simulation = CREATE[id](chosen);
    /** Checks the sentence of this moment. */
    const check = () => {
      const { outcome, numbers, telling } = simulation.getReport();
      const needed = [...(telling?.text ?? experiment.outcomes[outcome]!).en.matchAll(/\{(\w+)\}/g)].map(([, name]) => name);
      expect(Object.keys(numbers), outcome).toEqual(expect.arrayContaining(needed));
    };
    check();
    simulation.train?.();
    for (let time = 0; time < 20; time += 0.05) {
      simulation.advance(time);
      check();
    }
  });
});

it('does not say that nothing pushes the neuron while signals are on their way to it', () => {
  const experiment = experiments.find(({ id }) => id === 'stimulate') as LabExperiment;
  expect(createStimulation(initialSettings(experiment)).getReport().outcome).toBe('waiting');
  expect(createStimulation({ ...initialSettings(experiment), strength: 0 }).getReport().outcome).toBe('quiet');
});
