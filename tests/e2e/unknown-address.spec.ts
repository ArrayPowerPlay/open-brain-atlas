/**
 * End-to-end tests for addresses that lead nowhere: the closest page opens and one sentence says why.
 */
import { expect, test } from '@playwright/test';

/** An address without a page, and the one that opens instead. */
const UNKNOWN = [
  ['#/abc', '#/'],
  ['#/facts/xyz', '#/'],
  ['#/region/xyz', '#/'],
  ['#/lessons/xyz', '#/lessons'],
  ['#/neuron/xyz', '#/lessons'],
  ['#/lessons/check/xyz', '#/lessons'],
  ['#/lab/xyz', '#/lab'],
  ['#/quiz/xyz', '#/quiz'],
  ['#/history/xyz', '#/history'],
  ['#/glossary/xyz', '#/glossary'],
] as const;

for (const { locale, notice } of [
  { locale: 'en-US', notice: /^(That address doesn’t exist|That region isn’t in this atlas)/ },
  { locale: 'vi-VN', notice: /^(Địa chỉ vừa mở không tồn tại|Trang này không có vùng đó)/ },
]) {
  test.describe(locale, () => {
    test.use({ locale });

    for (const [address, opened] of UNKNOWN) {
      test(`${address} says that it does not exist`, async ({ page }) => {
        await page.goto(`./${address}`);
        const text = page.getByText(notice);
        await expect(text).toBeInViewport({ ratio: 1 });
        await expect(page).toHaveURL(new RegExp(`${opened}$`));
        // Screen readers announce what appears in a live region.
        await expect(page.locator('[aria-live="polite"], [role="status"]').filter({ has: text })).toHaveCount(1);
        const box = (await text.boundingBox())!;
        const { width } = page.viewportSize()!;
        expect(box.x).toBeGreaterThanOrEqual(8);
        expect(box.x + box.width).toBeLessThanOrEqual(width - 8);
      });
    }

    test('the sentence goes when another page opens', async ({ page }) => {
      await page.goto('./#/quiz/xyz');
      await expect(page.getByText(notice)).toBeVisible();
      await page.evaluate(() => (window.location.hash = '#/facts'));
      await expect(page.getByRole('article').first()).toBeVisible();
      expect(await page.getByText(notice).count()).toBe(0);
    });

    test('addresses that exist say nothing, also the old ones', async ({ page }) => {
      for (const address of ['#/', '#/neuron/action-potential', '#/lessons', '#/history/phineas-gage', '#/quiz']) {
        await page.goto(`./${address}`);
        await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
        expect(await page.getByText(notice).count(), address).toBe(0);
      }
    });
  });
}
