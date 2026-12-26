/**
 * Which chapter the mode "Review the lessons" asks about. The choice stays in localStorage. It is only a choice: the
 * progress of every chapter is in one deck, so choosing another chapter loses nothing.
 */
import { isScope, type Scope } from '../engine/lessonReview.ts';
import { createSavedText } from './savedText.ts';

export const SCOPE_KEY = 'oba-quiz-lessons-chapter';

const savedScope = createSavedText(() => localStorage, SCOPE_KEY);

/** Returns the choice, or everything when nothing valid is saved. */
const parseScope = (text: string | null): Scope => (isScope(text) ? text : 'all');

/** Returns the current choice. */
export const readScope = (): Scope => parseScope(savedScope.get());

/** Saves the choice. */
export const saveScope = (scope: Scope) => savedScope.set(scope);

/** Hook that returns the current choice. */
export const useScope = (): Scope => parseScope(savedScope.use());
