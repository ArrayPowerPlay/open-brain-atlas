/**
 * End-to-end tests for the 3D network: labels that end on the right kind of neuron, a chart that keeps to its place and
 * follows the scene, and the flat drawing where the browser has no 3D graphics.
 */
import { expect, test, type Page } from '@playwright/test';
import { Raycaster, Vector2 } from 'three';
import { networkFiring, phaseRange, sceneDuration } from '../../src/data/lessons/index.ts';
import { networkShape } from '../../src/features/lessons/scenes/networkShape.ts';
import { cellAt, LABELS, type LabelId } from '../../src/features/lessons/scenes/networkStage.ts';
import type { CameraPose } from '../../src/features/lessons/stage3d/cameraPath.ts';
import { createCamera, placeCamera } from '../../src/features/lessons/stage3d/projection.ts';
import { largestDifference } from './support/pixels.ts';
import { withoutWebGL } from './support/webgl.ts';

const stage = (page: Page) => page.locator('[data-stage="3d"]');
const panel = (page: Page) => page.locator('[data-panel="spikes"]');
const duration = sceneDuration(networkFiring);

/** Opens the scene and pauses it once it is drawn. */
async function openPaused(page: Page) {
  await page.goto('./#/lessons/network-firing');
  await expect(page.locator('[data-shown]')).toBeVisible();
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.evaluate(() => document.fonts.ready);
}

/** Moves to a moment and waits until it is drawn. */
async function goTo(page: Page, time: number) {
  await page.getByRole('slider', { name: 'Timeline' }).fill(String(time));
  await expect.poll(async () => Math.abs(Number(await stage(page).getAttribute('data-shown')) - time)).toBeLessThan(0.002);
}

test('every line ends on the neuron that its label means, and no label lies under the chart', async ({ page, isMobile }) => {
  test.slow();
  await openPaused(page);
  const shape = networkShape(isMobile ? 'light' : 'full');
  const camera = createCamera();
  const wrong: string[] = [];
  const seen = new Set<string>();
  for (const { from, to } of Object.values(LABELS)) {
    for (const share of [0.2, 0.6, 1]) {
      const time = Math.round((from + (to - from) * share) * 100) / 100;
      await goTo(page, time);
      const { tips, width, height } = await stage(page).evaluate((element) => {
        const frame = element.getBoundingClientRect();
        const chart = element.querySelector('[data-panel]')!.getBoundingClientRect();
        const shown = [...element.querySelectorAll<SVGGElement>('[data-names]')].filter((group) => Number(group.style.opacity) > 0.2);
        return {
          width: frame.width,
          height: frame.height,
          tips: shown.map((group) => {
            const dot = group.querySelector('[class*=leaderEnd]')!.getBoundingClientRect();
            const word = element.querySelector(`[data-label="${group.dataset.names}"]`)!.getBoundingClientRect();
            return { id: group.dataset.names!, x: dot.x + dot.width / 2 - frame.left, y: dot.y + dot.height / 2 - frame.top, hidden: word.right > chart.left };
          }),
        };
      });
      placeCamera(camera, JSON.parse((await stage(page).getAttribute('data-view'))!) as CameraPose, width / height);
      for (const { id, x, y, hidden } of tips) {
        seen.add(id);
        const ray = new Raycaster();
        ray.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
        const cell = cellAt(shape, ray);
        if (cell !== LABELS[id as LabelId].cell) wrong.push(`${id} ends on ${cell} at ${time} s`);
        if (hidden) wrong.push(`${id} lies under the chart at ${time} s`);
      }
    }
  }
  expect(wrong).toEqual([]);
  expect([...seen].sort()).toEqual(Object.keys(LABELS).sort());
});

for (const locale of ['en-US', 'vi-VN']) {
  test.describe(`chart, ${locale}`, () => {
    test.use({ locale });

    test('its words are large enough and stay inside, it keeps clear of the buttons, and rows are tall enough to tell apart', async ({ page }) => {
      await page.goto('./#/lessons/network-firing');
      await expect(panel(page)).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const { problems, row } = await panel(page).evaluate((element) => {
        const found: string[] = [];
        const frame = element.getBoundingClientRect();
        const picture = element.closest('[data-stage]')!;
        const outer = picture.getBoundingClientRect();
        if (frame.top < outer.top || frame.bottom > outer.bottom || frame.right > outer.right) found.push('the chart leaves the picture');
        for (const word of element.querySelectorAll('p, span:not(:empty)')) {
          const range = document.createRange();
          range.selectNodeContents(word);
          const box = range.getBoundingClientRect();
          if (parseFloat(getComputedStyle(word).fontSize) < 11.95) found.push(`"${word.textContent}" is too small`);
          if (box.left < frame.left || box.right > frame.right || box.bottom > frame.bottom) found.push(`"${word.textContent}" leaves the chart`);
        }
        for (const button of picture.querySelectorAll('[role=group] button')) {
          if (button.getBoundingClientRect().top < frame.bottom) found.push('the chart covers a button');
        }
        return { problems: found, row: element.querySelector('svg')!.getBoundingClientRect().height / 16 };
      });
      expect(problems).toEqual([]);
      expect(row).toBeGreaterThan(5);
    });
  });
}

test('the chart uncovers the spikes together with the scene, also when the timeline goes back', async ({ page }) => {
  await openPaused(page);
  for (const time of [30, 12, duration - 1]) {
    await goTo(page, time);
    const shown = await panel(page).evaluate((element) => {
      const plot = element.querySelector('svg')!.getBoundingClientRect();
      const line = element.querySelector('[class*=playhead]')!.getBoundingClientRect();
      return { now: Number(getComputedStyle(element).getPropertyValue('--now')), line: (line.left - plot.left) / plot.width };
    });
    expect(shown.now).toBeCloseTo(time / duration, 3);
    expect(shown.line).toBeCloseTo(time / duration, 1);
  }
});

test('the same moment gives the same picture, however it was reached', async ({ page }) => {
  await openPaused(page);
  const moment = phaseRange(networkFiring, 'rhythm').start + 5;
  await goTo(page, moment);
  const first = await stage(page).screenshot();
  await goTo(page, 10);
  await page.getByRole('slider', { name: 'Speed' }).fill('0.1');
  await goTo(page, moment);
  expect(await largestDifference(page, first, await stage(page).screenshot())).toBeLessThanOrEqual(3);
});

test('without 3D graphics the flat drawing teaches the same steps', async ({ page }) => {
  await withoutWebGL(page);
  await page.goto('./#/lessons/network-firing');
  await expect(page.locator('main button svg text', { hasText: 'Whole network' })).toBeVisible();
  await expect(stage(page)).toHaveCount(0);
});
