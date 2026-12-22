/**
 * Helpers for tests that play the quiz.
 */
import { expect, type Page } from '@playwright/test';
import { functionQuestions, type FunctionQuestion } from '../../../src/data/quiz/index.ts';

/**
 * Makes every draw of the quiz repeatable. The quiz takes its random numbers from the browser's crypto source and
 * nothing else on the site does, so the page itself needs no test switch. Call it before opening the page.
 */
export async function fixQuizDraws(page: Page, seed = 1) {
  await page.addInitScript((start) => {
    let state = start;
    crypto.getRandomValues = (array) => {
      state = (state * 1664525 + 1013904223) % 4294967296;
      if (array instanceof Uint32Array) array[0] = state;
      return array;
    };
  }, seed);
}

/** Returns the question text on screen. */
export const prompt = (page: Page) => page.getByRole('heading', { level: 2 });

/** Returns the place where the verdict appears. The loading message of the 3D brain, a status too, comes before it. */
export const verdict = (page: Page) => page.locator('main [role="status"]').last();

/** Returns the button of an answer by its position, starting at 0. */
export const option = (page: Page, index: number) => page.locator('main ol button').nth(index);

/** Returns the written question on screen, in either language. */
export async function writtenQuestion(page: Page): Promise<FunctionQuestion> {
  const text = await prompt(page).textContent();
  const found = functionQuestions.find((question) => question.prompt.en === text || question.prompt.vi === text);
  if (!found) throw new Error(`Not a written question: ${text}`);
  return found;
}

/** Answers the written question on screen, right or wrong, and returns it. */
export async function answerWritten(page: Page, correct: boolean): Promise<FunctionQuestion> {
  const question = await writtenQuestion(page);
  const right = question.options.find(({ id }) => id === question.answer)?.text;
  const texts = await page.locator('main ol button').allTextContents();
  const isRight = (text: string) => text.slice(1) === right?.en || text.slice(1) === right?.vi;
  await option(page, texts.findIndex((text) => isRight(text) === correct)).click();
  await expect(verdict(page)).not.toBeEmpty();
  return question;
}

/** Returns the button that leaves an answered question. */
export const nextButton = (page: Page) =>
  page.getByRole('button', { name: /^(Next question|See your result|Câu tiếp|Xem kết quả)$/ });
