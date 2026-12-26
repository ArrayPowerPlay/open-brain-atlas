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

    // The home page shows the sentence in a place of its own, so another part of the site takes over on the way. It matters
    // whether the page with the sentence was the first one, or opened after another.
    for (const [start, unknown, next] of [
      [undefined, '#/abc', '#/lab/stimulate'],
      [undefined, '#/abc', '#/lessons/synapse'],
      ['#/facts', '#/abc', '#/lab/stimulate'],
      ['#/facts', '#/abc', '#/lessons/synapse'],
      ['#/', '#/quiz/xyz', '#/'],
    ] as const) {
      test(`the sentence stays behind on the way ${start ?? 'in'} → ${unknown} → ${next}`, async ({ page }) => {
        if (start) {
          await page.goto(`./${start}`);
          await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
        }
        // In an open page this only changes the part after the "#", like typing it in the address bar.
        await page.goto(`./${unknown}`);
        await expect(page.getByText(notice)).toBeVisible();
        await page.goto(`./${next}`);
        await expect(page).toHaveURL(new RegExp(`${next}$`));
        await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
        expect(await page.getByText(notice).count()).toBe(0);
      });
    }

    test('addresses that exist say nothing, also the old ones', async ({ page }) => {
      for (const address of ['#/', '#/neuron/action-potential', '#/lessons', '#/history/phineas-gage', '#/quiz']) {
        await page.goto(`./${address}`);
        await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
        expect(await page.getByText(notice).count(), address).toBe(0);
      }
    });
  });
}
