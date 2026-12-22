/**
 * How content data cites its sources. Shared by facts and, later, brain regions and quiz questions.
 */
import { getResource } from './resources/index.ts';

/** A cited page that is not part of the reading list. */
export interface SourceLink {
  /** Original title, never translated. */
  title: string;
  publisher: string;
  url: string;
}

/** A citation: either the id of an entry in the reading list, or a link of its own. */
export type SourceRef = string | SourceLink;

/** Turns a citation into a link that can be shown. An unknown resource id throws. */
export function resolveSource(source: SourceRef): SourceLink {
  if (typeof source !== 'string') return source;
  const { title, publisher, url } = getResource(source);
  return { title, publisher, url };
}
