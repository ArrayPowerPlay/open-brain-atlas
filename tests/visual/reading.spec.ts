/**
 * Captures the facts and resources pages in full for review by eye: closed, open, filtered and without results.
 */
import { expect, test } from '@playwright/test';

for (const colorScheme of ['light', 'dark'] as const) {
  for (const locale of ['en-US', 'vi-VN']) {
    test.describe(`reading ${colorScheme} ${locale}`, () => {
      test.use({ colorScheme, locale, deviceScaleFactor: 1 });

      test('facts and resources', async ({ page }, testInfo) => {
        const shot = (name: string, fullPage = true) =>
          page.screenshot({
            path: `screenshots/reading-${name}-${testInfo.project.name}-${colorScheme}-${locale.slice(0, 2)}.png`,
            fullPage,
          });
        const entries = page.getByRole('article');

        await page.goto('./#/facts');
        await expect(entries).toHaveCount(16);
        await page.evaluate(() => document.fonts.ready);
        await shot('facts');
        await page.locator('fieldset label').nth(1).click();
        await expect(entries).toHaveCount(8);
        await page.locator('summary').first().click();
        await page.waitForTimeout(400);
        await shot('facts-open', false);

        await page.goto('./#/resources');
        await expect(entries).toHaveCount(48);
        await shot('resources');
        // One of the two entries whose summary rests on the abstract alone.
        await page.locator('article', { has: page.locator('a[href="https://www.nature.com/articles/nrn3475"]') }).screenshot({
          path: `screenshots/reading-abstract-${testInfo.project.name}-${colorScheme}-${locale.slice(0, 2)}.png`,
        });
        await page.locator('select').nth(2).selectOption('3');
        await page.locator('select').nth(0).selectOption('methods');
        await shot('resources-filtered', false);
        await page.locator('select').nth(0).selectOption('overview');
        await expect(entries).toHaveCount(0);
        await shot('resources-none', false);
      });
    });
  }
}
