/**
 * Captures every tab in both themes and both languages. The Playwright projects add the two screen sizes.
 */
import { expect, test } from '@playwright/test';

const PAGES = { brain: '#/', neuron: '#/neuron', quiz: '#/quiz', facts: '#/facts', resources: '#/resources' };

for (const [name, hash] of Object.entries(PAGES)) {
  for (const colorScheme of ['light', 'dark'] as const) {
    for (const language of ['en', 'vi']) {
      test.describe(() => {
        test.use({ colorScheme, locale: language === 'vi' ? 'vi-VN' : 'en-US' });
        test(`${name} ${colorScheme} ${language}`, async ({ page }, testInfo) => {
          await page.goto(`./${hash}`);
          await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
          await expect(page.getByRole('status')).toHaveCount(0);
          await page.evaluate(() => document.fonts.ready);
          // The scene has no "ready" signal yet; the canvas gets its real size just before the first frame.
          if (name === 'brain') {
            await expect(page.locator('canvas')).toBeVisible();
            await page.waitForTimeout(1500);
          }
          await page.screenshot({
            path: `screenshots/${name}-${testInfo.project.name}-${colorScheme}-${language}.png`,
          });
        });
      });
    }
  }
}
