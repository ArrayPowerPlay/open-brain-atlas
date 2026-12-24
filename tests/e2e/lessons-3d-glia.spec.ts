/**
 * End-to-end tests for the 3D "Glia" scene: canvas renders and updates labels across steps via the real timeline
 * slider on both desktop and phone, and falls back to the SVG drawing when WebGL is unavailable.
 */
import { expect, test, type Page } from '@playwright/test';
import { glia, phaseRange } from '../../src/data/lessons/index.ts';
import { withoutWebGL } from './support/webgl.ts';

const stage = (page: Page) => page.locator('[data-stage="3d"]');

/** Opens the glia scene and pauses it once drawn. */
async function openPaused(page: Page) {
  await page.goto('./#/lessons/glia');
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.evaluate(() => document.fonts.ready);
}

/** Moves the real timeline slider to a moment in seconds and waits until rendered. */
async function goTo(page: Page, time: number) {
  await page.getByRole('slider', { name: 'Timeline' }).fill(String(time));
  await expect.poll(async () => Math.abs(Number(await stage(page).getAttribute('data-shown')) - time)).toBeLessThan(0.02);
}

test('shows the glia 3D stage and updates labels across steps', async ({ page }) => {
  await openPaused(page);
  await goTo(page, phaseRange(glia, 'overview').start + 2.5);
  await expect(stage(page).locator('[data-label="astrocyte"]')).toBeVisible();
  await expect(stage(page).locator('[data-label="oligodendrocyte"]')).toBeVisible();
  await expect(stage(page).locator('[data-label="microglia"]')).toBeVisible();

  await goTo(page, phaseRange(glia, 'oligodendrocyte').start + 3.0);
  await expect(stage(page).locator('[data-label="oligodendrocyte"]')).toBeVisible();
  await expect(stage(page).locator('[data-label="myelin"]')).toBeVisible();

  await goTo(page, phaseRange(glia, 'microglia').start + 2.8);
  await expect(stage(page).locator('[data-label="microglia"]')).toBeVisible();
});

test('keeps the glia canvas visible and clean on phone', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone layout check');
  await openPaused(page);
  const box = await stage(page).boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width).toBeGreaterThan(250);
  expect(box!.height).toBeGreaterThan(180);
  await goTo(page, phaseRange(glia, 'astrocyte').start + 3.0);
  await expect(stage(page).locator('[data-label="astrocyte"]')).toBeVisible();
});

test('falls back to the SVG drawing without WebGL', async ({ page, isMobile }) => {
  await withoutWebGL(page);
  await page.goto('./#/lessons/glia');
  const box = isMobile ? '0 0 380 304' : '0 0 800 400';
  await expect(page.locator(`svg[viewBox="${box}"]`)).toBeVisible();
  await expect(stage(page)).toHaveCount(0);
});
