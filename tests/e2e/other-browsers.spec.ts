/**
 * End-to-end tests for what once looked wrong in Safari or Firefox only. They also run in Chromium, where most of them
 * check the cause, because that is the only browser on GitHub Actions.
 */
import { expect, test, type Page } from '@playwright/test';
import { BRAIN_STORIES } from '../../src/features/lessons/brain3d/stories.ts';
import { phaseRange } from '../../src/data/lessons/index.ts';

/** Returns the CSS filter functions, such as blur(), of all shapes inside drawings. Safari draws the shapes without them. */
const lostEffects = (page: Page) =>
  page.locator('main svg *').evaluateAll((shapes) => shapes.map((shape) => getComputedStyle(shape).filter).filter((filter) => filter !== 'none' && !filter.startsWith('url(')));

test('light and blur inside the drawings are effects that Safari knows', async ({ page }) => {
  await page.goto('./#/lessons');
  await expect(page.locator('main svg path').first()).toBeAttached();
  expect(await lostEffects(page)).toEqual([]);
  // Cells far away are out of focus, and everything made of glass has a soft light around it.
  expect(await page.locator('main svg [filter]').count()).toBeGreaterThan(6);

  await page.goto('./#/history');
  await expect(page.locator('main [data-era] svg').first()).toBeAttached();
  expect(await lostEffects(page)).toEqual([]);
  expect(await page.locator('main [data-era] svg [filter]').count()).toBeGreaterThan(0);
});

test('the extra picture of a lesson keeps its shape and fills its sheet of glass evenly', async ({ page }) => {
  test.slow();
  const { scene, story } = BRAIN_STORIES.find(({ scene: { id } }) => id === 'vision')!;
  await page.goto(`./#/lessons/${scene.id}`);
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await expect(page.locator('[data-stage="3d"]')).toBeAttached({ timeout: 60_000 });
  const { start, end } = phaseRange(scene, scene.phases[2]!.id);
  await page.getByRole('slider', { name: 'Timeline' }).fill(String(Math.round((start + end) * 50) / 100));
  const inset = page.locator('[data-inset]');
  await expect(inset).toBeVisible();
  const { sheet, gaps } = await inset.evaluate((element) => {
    const outer = element.getBoundingClientRect();
    const inner = element.querySelector('svg')!.getBoundingClientRect();
    return {
      sheet: outer.height / outer.width,
      gaps: [inner.top - outer.top, outer.right - inner.right, outer.bottom - inner.bottom, inner.left - outer.left],
    };
  });
  expect(sheet).toBeCloseTo((story.inset?.height ?? 200) / 200, 1);
  for (const gap of gaps) expect(Math.abs(gap - gaps[0]!)).toBeLessThan(1);
});

for (const size of [{ width: 390, height: 664 }, { width: 1280, height: 640 }, { width: 740, height: 360 }]) {
  test(`the picture of a lesson is no taller than its place, so its buttons stay in sight, at ${size.width}×${size.height}`, async ({ page }) => {
    test.slow();
    await page.setViewportSize(size);
    // The second scene has a box of its own around the picture.
    for (const scene of ['vision', 'action-potential']) {
      await page.goto(`./#/lessons/${scene}`);
      const zoom = page.getByRole('button', { name: 'Zoom out' });
      await expect(page.locator('[data-stage="3d"][data-shown]')).toBeVisible({ timeout: 60_000 });
      await expect(zoom).toBeInViewport({ ratio: 1 });
      // Pressing it scrolls the page in vain when the edge of the picture cuts it off.
      const { bottom, place } = await zoom.evaluate((element) => ({
        bottom: element.getBoundingClientRect().bottom,
        place: element.closest('[style*="--shape"]')!.getBoundingClientRect().bottom,
      }));
      expect(bottom, scene).toBeLessThanOrEqual(place);
    }
  });
}

test('the menu of an experiment has the colours of the page, not those of the system', async ({ page }) => {
  await page.goto('./#/lab/when');
  const menu = page.getByRole('combobox', { name: 'Show' });
  await expect(menu).toBeVisible();
  // Safari paints its own button over the colours of a menu that keeps the look of the system.
  await expect(menu).toHaveCSS('appearance', 'none');
});
