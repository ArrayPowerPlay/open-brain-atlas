/**
 * Captures every tab in both themes and both languages. The Playwright projects add the two screen sizes.
 */
import { expect, test } from '@playwright/test';
import { waitForStillScene } from '../e2e/support/scene.ts';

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
          if (name === 'brain') await waitForStillScene(page);
          await page.screenshot({
            path: `screenshots/${name}-${testInfo.project.name}-${colorScheme}-${language}.png`,
          });
        });
      });
    }
  }
}
