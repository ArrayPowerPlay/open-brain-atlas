/**
 * Every quiz mode, in the order shown on the quiz page.
 */
import { byFunctionMode } from './byFunction.tsx';
import { findRegionMode } from './findRegion.tsx';
import { hiddenLabelsMode } from './hiddenLabels.tsx';
import { lessonsMode } from './lessons.tsx';
import { nameRegionMode } from './nameRegion.tsx';
import type { QuizMode } from './types.ts';

export const QUIZ_MODES: readonly QuizMode[] = [
  nameRegionMode,
  findRegionMode,
  hiddenLabelsMode,
  byFunctionMode,
  lessonsMode,
];
