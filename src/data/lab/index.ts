/**
 * The experiments of the lab, in the order of the page. A new one needs an entry here and a view in src/features/lab.
 */
import { removeMyelin } from './myelin.ts';
import { network } from './network.ts';
import { stimulate } from './stimulate.ts';
import { teach } from './teach.ts';
import { when } from './when/index.ts';

export { MOST_LINKS, NETWORK_CELLS } from './network.ts';
export { network, removeMyelin, stimulate, teach, when };
export type { ChoiceParam, LabExperiment, LabParam, LabSettings, LinksParam, MenuParam, PiecesParam, RangeParam } from './schema.ts';

export const experiments = [stimulate, removeMyelin, teach, network, when] as const;
export type ExperimentId = (typeof experiments)[number]['id'];

/** Finds an experiment by the id in an address. */
export const getExperiment = (id: string | undefined) => experiments.find((experiment) => experiment.id === id);
