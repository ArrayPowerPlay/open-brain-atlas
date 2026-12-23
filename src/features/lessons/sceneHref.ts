/**
 * Addresses of the lesson scenes.
 */
import { formatRoute } from '../../router/routes.ts';

/** Returns the address of a scene, ready to use as a link's `href`. */
export const sceneHref = ({ id }: { id: string }) => formatRoute({ tab: 'lessons', scene: id });
