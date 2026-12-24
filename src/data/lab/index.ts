/**
 * The experiments of the lab, in the order of the page. A new one needs an entry here and a view in src/features/lab.
 */
import { removeMyelin } from './myelin.ts';
import { stimulate } from './stimulate.ts';
import { teach } from './teach.ts';
import { when } from './when/index.ts';

export { removeMyelin, stimulate, teach, when };
export type { ChoiceParam, LabExperiment, LabParam, LabSettings, MenuParam, PiecesParam, RangeParam } from './schema.ts';

export const experiments = [stimulate, removeMyelin, teach, when] as const;
export type ExperimentId = (typeof experiments)[number]['id'];

/** Finds an experiment by the id in an address. */
export const getExperiment = (id: string | undefined) => experiments.find((experiment) => experiment.id === id);
