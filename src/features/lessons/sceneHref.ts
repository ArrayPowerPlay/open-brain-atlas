/**
 * Addresses of the lesson scenes.
 */
import { formatRoute } from '../../router/routes.ts';

/** Returns the address of a scene, ready to use as a link's `href`. */
export const sceneHref = ({ id }: { id: string }) => formatRoute({ tab: 'lessons', scene: id });

/** Returns the address of a chapter-end quiz, ready to use as a link's `href`. */
export const chapterCheckHref = (chapterId: string) => formatRoute({ tab: 'lessons', check: chapterId });
