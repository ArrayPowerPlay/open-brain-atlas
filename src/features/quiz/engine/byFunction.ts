/**
 * Questions of the mode "Guess by function": the written questions with their answers shuffled.
 */
import { functionQuestions, type FunctionQuestion } from '../../../data/quiz/index.ts';
import type { QuestionSource } from './mode.ts';
import { shuffle } from './random.ts';

/** Returns a written question, or undefined when no question has this id. */
export function findFunctionQuestion(id: string): FunctionQuestion | undefined {
  return functionQuestions.find((question) => question.id === id);
}

export const byFunction: QuestionSource = {
  cards: functionQuestions.map(({ id, regionId, difficulty }) => ({ id, group: regionId, level: difficulty })),
  build: (cardId, random) => {
    const written = findFunctionQuestion(cardId);
    if (!written) throw new Error(`Unknown question id: ${cardId}`);
    const options = shuffle(written.options.map((option) => option.id), random);
    return { cardId, regionId: written.regionId, options, answer: written.answer };
  },
  isValid: ({ cardId, regionId, options, answer }) => {
    const written = findFunctionQuestion(cardId);
    return (
      written?.answer === answer &&
      written.regionId === regionId &&
      written.options.length === options.length &&
      written.options.every(({ id }) => options.includes(id))
    );
  },
};
