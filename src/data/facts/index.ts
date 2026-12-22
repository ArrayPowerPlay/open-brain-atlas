/**
 * Entry point of the “Facts & myths” data.
 */
import { resolveSource, type SourceLink } from '../sources.ts';
import type { Fact } from './schema.ts';

export type { Fact, Myth, TrueFact } from './schema.ts';
export { facts } from './facts.ts';

/** Returns the sources of an entry as links, ready to show. */
export function getFactSources(fact: Fact): SourceLink[] {
  return fact.sources.map(resolveSource);
}
