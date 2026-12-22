/**
 * Captures states of the site frame that a plain page load does not show.
 */
import { expect, test } from '@playwright/test';

test.describe('frame states', () => {
  test.use({ locale: 'vi-VN' });

  test('keyboard focus, hover and failed download', async ({ page }, testInfo) => {
    const shot = (name: string) => page.screenshot({ path: `screenshots/frame-${name}-${testInfo.project.name}.png` });
    await page.goto('./#/facts');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.keyboard.press('Tab');
    await shot('skip-link');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.getByRole('banner').getByRole('button').last().hover();
    await shot('focus-and-hover');
    await page.route('**/*.js', (route) => route.abort());
    await page.goto('./#/quiz');
    await expect(page.getByRole('alert')).toBeVisible();
    await shot('load-error');
  });

  for (const width of [320, 896]) {
    test(`${width}px wide`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== 'desktop', 'The width is set here, so one project is enough');
      await page.setViewportSize({ width, height: 640 });
      await page.goto('./#/facts');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await page.screenshot({ path: `screenshots/frame-${width}px.png` });
    });
  }
});
