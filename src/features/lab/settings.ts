/**
 * The settings of an experiment as plain numbers, and as text in a link. Whatever comes from a link is checked value by
 * value: anything that the controls could not set themselves is replaced by the usual value.
 */
import type { LabExperiment, LabParam, LabSettings } from '../../data/lab/index.ts';
import { countLinks } from '../../data/lab/links.ts';

type WithParams = Pick<LabExperiment, 'params'>;

/** Returns the settings that an experiment starts with. */
export const initialSettings = ({ params }: WithParams): LabSettings => Object.fromEntries(params.map(({ id, initial }) => [id, initial]));

/** Whether the controls could set this value. */
function isAllowed(param: LabParam, value: number): boolean {
  switch (param.kind) {
    case 'range':
      return value >= param.min && value <= param.max && (value - param.min) % param.step === 0;
    case 'choice':
      return param.options.some((option) => option.value === value);
    case 'menu':
      return param.groups.some(({ options }) => options.some((option) => option.value === value));
    case 'links':
      return value < 2 ** (param.cells * (param.cells - 1)) && countLinks(value) <= param.most;
    case 'pieces':
      return value >= 0 && value < 2 ** param.count;
  }
}

/** Reads the settings from the part of a link behind the question mark. */
export function parseSettings(experiment: WithParams, query: string | undefined): LabSettings {
  const given = new URLSearchParams(query ?? '');
  return Object.fromEntries(
    experiment.params.map((param) => {
      const text = given.get(param.id) ?? '';
      const value = /^(?:0|[1-9]\d{0,9})$/.test(text) ? Number(text) : NaN;
      return [param.id, isAllowed(param, value) ? value : param.initial];
    }),
  );
}

/** Writes the settings as text for a link, always in the same order. */
export const formatSettings = ({ params }: WithParams, settings: LabSettings): string => params.map(({ id }) => `${id}=${settings[id]}`).join('&');
