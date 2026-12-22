/**
 * Helpers for tests that play the quiz.
 */
import { expect, type Page } from '@playwright/test';
import { REGION_STRUCTURE } from '../../../src/data/regions/structure.ts';
import { waitForStillScene } from './scene.ts';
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

/** Opens the mode "Find the region" with a chosen region, by saving a round that asks for it. */
export async function openFindRegion(page: Page, id: string) {
  const others = REGION_STRUCTURE.map((region): string => region.id).filter((other) => other !== id);
  await page.addInitScript(
    (question) => {
      if (sessionStorage.length > 0) return;
      const round = { question, chosen: null, results: [], finished: false };
      sessionStorage.setItem('oba-quiz-round-find-region', JSON.stringify(round));
    },
    { cardId: id, regionId: id, options: [id, ...others], answer: id },
  );
  await page.goto('./#/quiz/find-region');
}

/** Opens the mode "Hidden labels" with a chosen region, by saving a round that asks for it. */
export async function openHiddenLabels(page: Page, id: string) {
  await page.addInitScript(
    (question) => {
      if (sessionStorage.length > 0) return;
      const round = { question, chosen: null, results: [], finished: false };
      sessionStorage.setItem('oba-quiz-round-hidden-labels', JSON.stringify(round));
    },
    { cardId: id, regionId: id, options: ['knew', 'missed'], answer: 'knew' },
  );
  await page.goto('./#/quiz/hidden-labels');
  await waitForStillScene(page);
}

/** Returns the button beside the brain that uncovers the name in question. */
export const flipButton = (page: Page) => page.getByRole('button', { name: /^(Uncover the name|Lật nhãn)$/ });

/** Returns the button that confirms the marked region, in either state and language. */
export const confirmButton = (page: Page) =>
  page.getByRole('button', { name: /^(Mark a region on the brain|Choose this region|Đánh dấu một vùng trên não|Chọn vùng này)$/ });

/** Places on the opening view of the brain, as shares of the canvas, with the slider level that uncovers them. */
export const PLACES = {
  temporal: { x: 0.54, y: 0.68, level: 0 },
  cerebellum: { x: 0.74, y: 0.74, level: 0 },
  insula: { x: 0.52, y: 0.61, level: 1 },
  basalGanglia: { x: 0.5, y: 0.525, level: 2 },
} as const;

/** Peels to a place in the mode "Find the region" and marks what is there. */
export async function markPlace(page: Page, { x, y, level }: { x: number; y: number; level: number }) {
  await page.getByRole('slider').fill(String(level));
  await waitForStillScene(page);
  await pointAtBrain(page, x, y);
  await expect(confirmButton(page)).toBeEnabled();
}

/** Clicks or taps the canvas at a place given as shares of its width and height. */
export async function pointAtBrain(page: Page, x: number, y: number) {
  const box = await page.locator('canvas').boundingBox();
  if (!box) throw new Error('The brain is not on the page');
  await page.mouse.click(box.x + box.width * x, box.y + box.height * y);
}
