/**
 * Entry point of the written quiz questions, in the display order of the brain regions within each layer.
 */
import { brainstemCerebellumQuestions } from './questions/brainstem-cerebellum.ts';
import { cortexQuestions } from './questions/cortex.ts';
import { deepQuestions } from './questions/deep.ts';
import type { FunctionQuestion } from './schema.ts';

export * from './schema.ts';

export const functionQuestions: readonly FunctionQuestion[] = [
  ...cortexQuestions,
  ...deepQuestions,
  ...brainstemCerebellumQuestions,
];
