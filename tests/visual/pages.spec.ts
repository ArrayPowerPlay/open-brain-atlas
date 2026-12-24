/**
 * Captures every tab in both themes and both languages. The Playwright projects add the two screen sizes.
 */
import { expect, test } from '@playwright/test';
import { waitForStillScene } from '../e2e/support/scene.ts';
import { chooseTheme } from '../e2e/support/theme.ts';

const PAGES = { brain: '#/', lessons: '#/lessons', lab: '#/lab', quiz: '#/quiz', history: '#/history', facts: '#/facts', resources: '#/resources' };

for (const [name, hash] of Object.entries(PAGES)) {
  for (const theme of ['light', 'dark'] as const) {
    for (const language of ['en', 'vi']) {
      test.describe(() => {
        test.use({ locale: language === 'vi' ? 'vi-VN' : 'en-US' });
        test.beforeEach(({ page }) => chooseTheme(page, theme));
        test(`${name} ${theme} ${language}`, async ({ page }, testInfo) => {
          await page.goto(`./${hash}`);
          await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
          // Not every status is a loading message: the speed of a lesson scene is one as well.
          await expect(page.getByRole('status').filter({ hasText: /^(Loading|Đang tải)/ })).toHaveCount(0);
          await page.evaluate(() => document.fonts.ready);
          if (name === 'brain') await waitForStillScene(page);
          await page.screenshot({
            path: `screenshots/${name}-${testInfo.project.name}-${theme}-${language}.png`,
          });
        });
      });
    }
  }
}
