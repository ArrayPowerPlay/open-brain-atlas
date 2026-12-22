/**
 * Filtering and grouping of the reading list, without any interface.
 */
import { RESOURCE_TOPICS, type Resource } from '../../data/resources/index.ts';

/** The value of each select: an option's id as text, or an empty string for “all”. */
export interface Filters {
  topic: string;
  type: string;
  level: string;
}

export const NO_FILTERS: Filters = { topic: '', type: '', level: '' };

/** Tells whether at least one filter is set. */
export function isFiltered({ topic, type, level }: Filters): boolean {
  return Boolean(topic || type || level);
}

/** Tells whether a resource passes every filter that is set. */
export function matches(resource: Resource, { topic, type, level }: Filters): boolean {
  return (
    (!topic || resource.topic === topic) &&
    (!type || resource.type === type) &&
    (!level || String(resource.level) === level)
  );
}

/** Groups resources by topic in teaching order, from easy to deep in each. Leaves out empty topics. */
export function groupByTopic(items: readonly Resource[]) {
  return RESOURCE_TOPICS.map((topic) => ({
    topic,
    items: items.filter((item) => item.topic === topic.id).sort((a, b) => a.level - b.level),
  })).filter((group) => group.items.length > 0);
}
