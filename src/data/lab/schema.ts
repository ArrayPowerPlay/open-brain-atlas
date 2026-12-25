/**
 * Shape of the content of one experiment in the lab. How it behaves and how it is drawn is in src/features/lab; the words,
 * the settings with their limits, the examples and the sources are here.
 */
import type { Localized } from '../../i18n/index.ts';
import type { SourceRef } from '../sources.ts';

interface BaseParam<Id extends string> {
  /** Name of the setting, also in shared links. Lowercase letters only. */
  id: Id;
  label: Localized;
  initial: number;
}

/** A whole number that is set with a slider. */
export interface RangeParam<Id extends string = string> extends BaseParam<Id> {
  kind: 'range';
  min: number;
  max: number;
  step: number;
  /** Written after the number. */
  unit: Localized;
}

/** One of a few options. */
export interface ChoiceParam<Id extends string = string> extends BaseParam<Id> {
  kind: 'choice';
  options: readonly { value: number; label: Localized }[];
}

/** Parts in a row that can be taken away one by one: one bit each, the first part in the lowest bit. */
export interface PiecesParam<Id extends string = string> extends BaseParam<Id> {
  kind: 'pieces';
  count: number;
  /** Name of one part, with `{n}` for its number. */
  piece: Localized;
}

/** One of many options, in a list that opens. */
export interface MenuParam<Id extends string = string> extends BaseParam<Id> {
  kind: 'menu';
  /** A group without a label is not set apart from the rest. */
  groups: readonly { label?: Localized; options: readonly { value: number; label: Localized }[] }[];
}

/** Connections between numbered cells, which are made in the picture itself. links.ts says how they become one number. */
export interface LinksParam<Id extends string = string> extends BaseParam<Id> {
  kind: 'links';
  cells: number;
  /** Most connections at once, so that the picture stays clear. */
  most: number;
}

export type LabParam<Id extends string = string> = RangeParam<Id> | ChoiceParam<Id> | PiecesParam<Id> | MenuParam<Id> | LinksParam<Id>;

/** A value for every setting of an experiment. */
export type LabSettings<Param extends string = string> = Record<Param, number>;

export interface LabExperiment<Id extends string = string, Param extends string = string, Outcome extends string = string, Label extends string = string> {
  /** Stable kebab-case id, used in the address `#/lab/<id>`. */
  id: Id;
  title: Localized;
  /** What to do here, in one sentence. */
  intro: Localized;
  /** What the picture shows, for people who cannot see it. */
  description: Localized;
  params: readonly LabParam<Param>[];
  presets: readonly { id: string; label: Localized; settings: Partial<LabSettings<Param>> }[];
  /** Small tasks, one after the other. The simulation tells when each is done. */
  challenges: readonly { id: string; text: Localized; done: Localized }[];
  /**
   * Explains what has just happened. `{name}` marks a number that the simulation fills in. Empty for a simulation that
   * brings its own words with every report.
   */
  outcomes: Readonly<Record<Outcome, Localized>>;
  /** Words written inside the picture. */
  labels: Readonly<Record<Label, Localized>>;
  simplified: readonly Localized[];
  /** The lesson that explains more. */
  lesson: string;
  /** Further lessons. One that does not exist yet may stand here already: it shows as soon as it does. */
  moreLessons?: readonly string[];
  sources: readonly [SourceRef, ...SourceRef[]];
}

/** Returns the experiment unchanged, but lets TypeScript remember its ids. */
export function defineExperiment<const Id extends string, const Param extends string, const Outcome extends string, const Label extends string>(
  experiment: LabExperiment<Id, Param, Outcome, Label>,
): LabExperiment<Id, Param, Outcome, Label> {
  return experiment;
}
