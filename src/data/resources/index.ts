/**
 * Entry point of the reading list: the data, its schema and a lookup by id.
 */
import { resources } from './resources.ts';
import type { Resource } from './schema.ts';

export * from './schema.ts';
export { resources };

const resourcesById: ReadonlyMap<string, Resource> = new Map(resources.map((resource) => [resource.id, resource]));

/** Returns the resource with this id. An unknown id is a data mistake, so it throws. */
export function getResource(id: string): Resource {
  const resource = resourcesById.get(id);
  if (!resource) throw new Error(`Unknown resource id: ${id}`);
  return resource;
}
