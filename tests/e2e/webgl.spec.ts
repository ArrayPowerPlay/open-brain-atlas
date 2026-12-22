/**
 * Proves that the 3D scene is really rendered through WebGL and can be captured in screenshots.
 */
import { expect, test } from '@playwright/test';
import { readPixelStats } from './support/pixels.ts';

test('the 3D scene renders and its screenshot is not black', async ({ page }, testInfo) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text());
  });

  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: 'Open Brain Atlas' })).toBeVisible();

  const canvas = page.locator('canvas');
  await expect(canvas).toBeVisible();

  // The canvas element exists before the first frame is drawn, so retry until the shading shows up.
  await expect(async () => {
    const stats = await readPixelStats(page, await canvas.screenshot());
    expect(stats.distinctColours).toBeGreaterThan(20);
    expect(stats.blackShare).toBeLessThan(0.05);
    expect(stats.dominantShare).toBeLessThan(0.95);
  }).toPass({ timeout: 20_000 });

  await page.screenshot({ path: `screenshots/webgl-${testInfo.project.name}.png` });
  expect(problems).toEqual([]);
});
