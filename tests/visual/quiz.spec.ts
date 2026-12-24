/**
 * Captures the quiz for review by eye: the list of modes, the modes open and answered, and the result.
 */
import { expect, test, type Page } from '@playwright/test';
import {
  answerWritten,
  confirmButton,
  fixQuizDraws,
  flipButton,
  markPlace,
  nextButton,
  openFindRegion,
  openHiddenLabels,
  option,
  PLACES,
} from '../e2e/support/quiz.ts';
import { waitForStillScene } from '../e2e/support/scene.ts';
import { chooseTheme } from '../e2e/support/theme.ts';

/** One outer region, a lobe with parts, a hidden sheet of cortex and two deep ones. */
const REGIONS = ['motor-cortex', 'parietal-lobe', 'insula', 'hippocampus', 'midbrain'];
/** Wrong names that fit none of the regions above and have long Vietnamese names among them. */
const WRONG = ['prefrontal-cortex', 'amygdala', 'cerebellum'];

/** Opens the 3D mode with a chosen region, by saving a round that asks for it. */
async function openRegion(page: Page, region: string) {
  await page.addInitScript(
    ({ id, others }) => {
      const question = { cardId: id, regionId: id, options: [others[0], id, others[1], others[2]], answer: id };
      const results = [{ regionId: 'pons', correct: true }, { regionId: 'thalamus', correct: false }];
      if (sessionStorage.length === 0) {
        sessionStorage.setItem('oba-quiz-round-name-region', JSON.stringify({ question, chosen: null, results, finished: false }));
      }
    },
    { id: region, others: WRONG },
  );
  await page.goto('./#/quiz/name-region');
  await waitForStillScene(page);
  await page.evaluate(() => document.fonts.ready);
}

/** Waits for the short transitions of the page, which the scene does not know about. */
const settle = (page: Page) => page.waitForTimeout(900);

for (const theme of ['light', 'dark'] as const) {
  for (const locale of ['en-US', 'vi-VN']) {
    test.describe(`${theme} ${locale}`, () => {
      test.use({ locale });
      test.beforeEach(({ page }) => chooseTheme(page, theme));
      const suffix = (project: string) => `${project}-${theme}-${locale.slice(0, 2)}.png`;

      test('list, written questions and result', async ({ page }, testInfo) => {
        const shot = async (name: string) => {
          await settle(page);
          await page.screenshot({ path: `screenshots/quiz-${name}-${suffix(testInfo.project.name)}` });
        };
        await fixQuizDraws(page);
        await page.goto('./#/quiz');
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await shot('menu');
        await page.goto('./#/quiz/by-function');
        await shot('function-open');
        await answerWritten(page, false);
        await shot('function-wrong');
        for (let turn = 1; turn < 10; turn += 1) {
          await nextButton(page).click();
          await answerWritten(page, turn !== 6);
          if (turn === 1) await shot('function-right');
        }
        await nextButton(page).click();
        await shot('result');
        await page.goto('./#/quiz');
        await page.getByRole('button', { name: /Delete my progress|Xoá tiến độ của tôi/ }).click();
        await shot('menu-progress');
      });

      // Asked region, place marked: right outside, right inside twice, wrong for an outer and for a deep region.
      for (const [region, place] of [
        ['cerebellum', PLACES.cerebellum],
        ['insula', PLACES.insula],
        ['basal-ganglia', PLACES.basalGanglia],
        ['somatosensory-cortex', PLACES.temporal],
        ['hippocampus', PLACES.temporal],
      ] as const) {
        test(`find ${region}`, async ({ page }, testInfo) => {
          const shot = async (name: string) => {
            await settle(page);
            await waitForStillScene(page);
            await page.screenshot({ path: `screenshots/quiz-find-${region}-${name}-${suffix(testInfo.project.name)}` });
          };
          await openFindRegion(page, region);
          await waitForStillScene(page);
          if (region === 'hippocampus') {
            await page.getByRole('button', { name: /^(Answer without|Trả lời mà không cần)/ }).click();
            await shot('described');
          }
          await markPlace(page, place);
          await shot('marked');
          await confirmButton(page).click();
          await shot('answered');
        });
      }

      // One question from each picture.
      for (const region of ['frontal-lobe', 'somatosensory-cortex', 'hippocampus', 'cingulate-cortex', 'hypothalamus']) {
        test(`hidden ${region}`, async ({ page }, testInfo) => {
          const shot = async (name: string) => {
            await settle(page);
            await waitForStillScene(page);
            await page.screenshot({ path: `screenshots/quiz-hidden-${region}-${name}-${suffix(testInfo.project.name)}` });
          };
          await openHiddenLabels(page, region);
          await shot('covered');
          await flipButton(page).click();
          await shot('flipped');
          await page.getByRole('button', { name: /^(Show all names|Lật hết các nhãn)$/ }).click();
          await shot('all');
          await page.keyboard.press('1');
          await shot('graded');
        });
      }

      for (const region of theme === 'light' || locale === 'en-US' ? REGIONS : ['hippocampus']) {
        test(`name ${region}`, async ({ page }, testInfo) => {
          const shot = (name: string) =>
            page.screenshot({ path: `screenshots/quiz-name-${region}-${name}-${suffix(testInfo.project.name)}` });
          await openRegion(page, region);
          await shot('open');
          await option(page, region === 'insula' || region === 'hippocampus' ? 0 : 1).click();
          await settle(page);
          await waitForStillScene(page);
          await shot('answered');
        });
      }
    });
  }
}
