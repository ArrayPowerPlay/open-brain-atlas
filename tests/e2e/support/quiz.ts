/**
 * Helpers for tests that play the quiz.
 */
import { expect, type Page } from '@playwright/test';
import { REGION_STRUCTURE } from '../../../src/data/regions/structure.ts';
import type { Round } from '../../../src/features/quiz/engine/round.ts';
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

/** Opens the mode "Which region is this?" with a chosen region as the first of its answers. */
export async function openNameRegion(page: Page, id: string, others: readonly string[]) {
  await page.addInitScript(
    (question) => {
      if (sessionStorage.length > 0) return;
      const round = { question, chosen: null, results: [], finished: false };
      sessionStorage.setItem('oba-quiz-round-name-region', JSON.stringify(round));
    },
    { cardId: id, regionId: id, options: [id, ...others], answer: id },
  );
  await page.goto('./#/quiz/name-region');
  await waitForStillScene(page);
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

/**
 * Places on the opening view of the brain, with the slider level that uncovers them. They count from the middle of the
 * free part of the canvas, in shares of its shorter side, just as the camera fits the brain into it.
 */
export const PLACES = {
  temporal: { x: 0.045, y: 0.18, level: 0 },
  cerebellum: { x: 0.27, y: 0.24, level: 0 },
  insula: { x: 0.022, y: 0.11, level: 1 },
  /** Below the cortex of the temporal lobe. It is no region, so nothing can be marked there. */
  whiteMatter: { x: -0.2, y: -0.08, level: 1 },
  basalGanglia: { x: 0, y: 0.025, level: 2 },
} as const;

/** Peels to a place in the mode "Find the region" and marks what is there. */
export async function markPlace(page: Page, { x, y, level }: { x: number; y: number; level: number }) {
  await page.getByRole('slider').fill(String(level));
  await waitForStillScene(page);
  await pointAtBrain(page, x, y);
  await expect(confirmButton(page)).toBeEnabled();
}

/** Returns the point of the page at a place on the opening view, given like the ones in PLACES. */
export async function placeOnBrain(page: Page, x: number, y: number) {
  const canvas = await page.locator('canvas').boundingBox();
  // On wide and on small screens the bar with the slider lies over the lower part of the canvas.
  const bar = await page.getByRole('slider').locator('xpath=ancestor::div[1]').boundingBox();
  if (!canvas || !bar) throw new Error('The brain or its controls are not on the page');
  const height = Math.min(canvas.height, bar.y - canvas.y);
  const unit = Math.min(canvas.width, height);
  return { x: canvas.x + canvas.width / 2 + x * unit, y: canvas.y + height / 2 + y * unit };
}

/** Clicks or taps a place on the opening view. */
export async function pointAtBrain(page: Page, x: number, y: number) {
  const place = await placeOnBrain(page, x, y);
  await page.mouse.click(place.x, place.y);
}

/** Turns the question on screen into the answered last one of a round, and loads the page again. */
export async function skipToLastAnswer(page: Page, mode: string) {
  const key = `oba-quiz-round-${mode}`;
  await page.waitForFunction((name) => sessionStorage.getItem(name) !== null, key);
  await page.evaluate((name) => {
    const round = JSON.parse(sessionStorage.getItem(name) ?? '{}') as Pick<Round, 'question' | 'chosen' | 'results'>;
    round.chosen = round.question.options.find((id) => id !== round.question.answer) ?? null;
    const earlier = Array.from({ length: 9 }, () => ({ regionId: 'pons' as const, correct: false }));
    round.results = [...earlier, { regionId: round.question.regionId, correct: false }];
    sessionStorage.setItem(name, JSON.stringify(round));
  }, key);
  await page.reload();
  await expect(nextButton(page)).toHaveText(/See your result|Xem kết quả/);
}

/** Returns the line that says right or wrong. */
export const result = (page: Page) => verdict(page).locator('[data-correct]').first();

/**
 * Waits until neither the page nor a panel in it scrolls any more: nothing moves for 300 ms and for 10 drawn frames. Time
 * alone is not enough, because a busy machine can draw nothing for that long, and a smooth scroll starts with a frame.
 */
export async function waitForStillPage(page: Page) {
  await page.evaluate(async () => {
    /** Returns how far the page and all its parts are scrolled. */
    const read = () => window.scrollY + [...document.querySelectorAll('main *')].reduce((sum, { scrollTop }) => sum + scrollTop, 0);
    let last = read();
    let since = performance.now();
    let frames = 0;
    while (frames < 10 || performance.now() - since < 300) {
      await new Promise(requestAnimationFrame);
      const now = read();
      frames = now === last ? frames + 1 : 0;
      if (now !== last) since = performance.now();
      last = now;
    }
  });
}
