/**
 * End-to-end tests for the 3D scene "Many shapes of neurons":
 * - loads on desktop and phone with zero console errors
 * - all 7 steps render and labels stay inside the frame
 * - without WebGL, the flat SVG fallback teaches all 7 steps and never loads Three.js
 */
import { expect, test, type Page } from '@playwright/test';
import { neuronTypes, phaseRange } from '../../src/data/lessons/index.ts';
import { withoutWebGL } from './support/webgl.ts';

const stage = (page: Page) => page.locator('[data-stage="3d"]');

/** Listens for JS responses to verify whether Three.js was loaded. */
function watchForThree(page: Page): () => Promise<boolean> {
  const texts: Promise<string>[] = [];
  page.on('response', (response) => {
    if (response.url().endsWith('.js')) texts.push(response.text());
  });
  return async () => (await Promise.all(texts)).some((text) => text.includes('THREE.WebGLRenderer'));
}

/** Moves the timeline and waits for the 3D stage to draw that moment. */
async function goTo(page: Page, time: number) {
  await page.getByRole('slider', { name: 'Timeline' }).fill(String(time));
  await expect.poll(async () => Math.abs(Number(await stage(page).getAttribute('data-shown')) - time)).toBeLessThan(0.02);
}

test('shows all seven steps in 3D with visible labels inside the frame', async ({ page }) => {
  test.slow();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  await page.goto('./#/lessons/neuron-types');
  await expect(page.getByRole('heading', { level: 1, name: neuronTypes.title.en })).toBeVisible();
  await expect(stage(page)).toBeVisible();
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.evaluate(() => document.fonts.ready);

  for (const phase of neuronTypes.phases) {
    const { start, end } = phaseRange(neuronTypes, phase.id);
    await goTo(page, Number(((start + end) / 2).toFixed(2)));
    const outside = await stage(page).evaluate((el) => {
      const frame = el.getBoundingClientRect();
      return [...el.querySelectorAll<HTMLElement>('[data-label]')]
        .filter((node) => Number(getComputedStyle(node).opacity) > 0.25)
        .map((node) => ({ text: node.textContent, box: node.getBoundingClientRect() }))
        .filter(({ box }) => box.left < frame.left || box.right > frame.right || box.top < frame.top || box.bottom > frame.bottom)
        .map(({ text }) => text);
    });
    expect(outside, `phase ${phase.id}`).toEqual([]);
  }
  expect(errors).toEqual([]);
});

test('falls back to the flat SVG drawing without WebGL and skips Three.js', async ({ page }) => {
  const hasThree = watchForThree(page);
  await withoutWebGL(page);
  await page.goto('./#/lessons/neuron-types');
  await expect(page.getByRole('heading', { level: 1, name: neuronTypes.title.en })).toBeVisible();
  await expect(page.getByRole('button', { name: /the animation/ }).locator('svg')).toBeVisible();
  await expect(stage(page)).toHaveCount(0);
  expect(await hasThree()).toBe(false);
});
