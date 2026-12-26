/**
 * End-to-end tests for the panel of a region on a slow connection: its text needs nothing but the code of the page itself.
 * The marks of the difficult words, the reading list and the 3D brain follow, and nothing moves when they arrive.
 */
import { expect, test, type Page } from '@playwright/test';
import { REGION_NAMES, regionContent } from '../../src/data/regions/index.ts';

/** Holds back every script but the first one until the returned function is called. */
async function holdScripts(page: Page) {
  let letIn = () => {};
  const arrival = new Promise<void>((resolve) => { letIn = resolve; });
  await page.route(/\/assets\/(?!index-)[^/]*\.js$/, async (route) => {
    await arrival;
    await route.continue().catch(() => undefined);
  });
  return letIn;
}

/** Returns the lines of the panel: where each stretch of each paragraph lies. */
const linesOf = (page: Page) =>
  page.getByRole('complementary').evaluate((panel) =>
    [...panel.querySelectorAll('p, li, h3')].map((block) => {
      const range = document.createRange();
      range.selectNodeContents(block);
      const lines = new Set([...range.getClientRects()].filter(({ width }) => width > 0).map(({ bottom }) => Math.round(bottom)));
      const { top, height } = block.getBoundingClientRect();
      return `${Math.round(top)} ${Math.round(height)} ${lines.size > 0} ${block.textContent}`;
    }),
  );

for (const locale of ['en-US', 'vi-VN'] as const) {
  const language = locale === 'vi-VN' ? 'vi' : 'en';
  test.describe(locale, () => {
    test.use({ locale });

    test('name and text of a region do not wait for anything else', async ({ page }) => {
      await holdScripts(page);
      await page.goto('./#/region/hippocampus');
      const { summary, location, functions, basics } = regionContent.find(({ id }) => id === 'hippocampus')!;
      const panel = page.getByRole('complementary', { name: REGION_NAMES.hippocampus.name[language] });
      await expect(panel.getByRole('heading', { level: 2 })).toBeVisible();
      for (const text of [summary[language], location[language], ...functions[language]]) await expect(panel.getByText(text)).toBeAttached();
      await panel.getByRole('button', { name: /^(Learn more|Tìm hiểu thêm)$/ }).click();
      await expect(panel.getByText(basics[language][0]!)).toBeVisible();
      await expect(panel.getByText(/^(Loading the reading list|Đang tải danh sách đọc thêm)/)).toBeAttached();
    });

    test('nothing moves when the difficult words get their marks', async ({ page }) => {
      test.setTimeout(120_000);
      for (const { id } of regionContent) {
        await page.unrouteAll({ behavior: 'ignoreErrors' });
        const letIn = await holdScripts(page);
        await page.goto('about:blank');
        await page.goto(`./#/region/${id}`);
        const panel = page.getByRole('complementary');
        await panel.getByRole('button', { name: /^(Learn more|Tìm hiểu thêm)$/ }).click();
        await page.evaluate(() => document.fonts.ready);
        // The sheet grows for the longer text. Counted, not awaited: an animation that another one replaces never finishes.
        await expect.poll(() => panel.evaluate((element) => element.getAnimations({ subtree: true }).filter(({ playState }) => playState !== 'finished').length)).toBe(0);
        await expect(panel.locator('button[popovertarget]')).toHaveCount(0);
        const before = await linesOf(page);
        letIn();
        await expect(panel.locator('button[popovertarget]').first()).toBeAttached();
        const after = await linesOf(page);
        // The reading list replaces its placeholder at the end.
        const kept = before.slice(0, before.findIndex((line) => /Loading the reading list|Đang tải danh sách đọc thêm/.test(line)));
        expect(kept.length, id).toBeGreaterThan(5);
        expect(after.slice(0, kept.length), id).toEqual(kept);
      }
    });
  });
}
