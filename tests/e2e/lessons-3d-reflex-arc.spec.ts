/**
 * End-to-end tests for the reflex-arc scene in 3D: labels stay inside the picture without overlapping
 * each other or the toolbar, the same moment always yields the same picture, and browsers without WebGL
 * fall back cleanly to the SVG diagram without loading Three.js.
 */
import { expect, test, type Page } from '@playwright/test';
import { phaseRange, reflexArc } from '../../src/data/lessons/index.ts';
import { largestDifference } from './support/pixels.ts';
import { withoutWebGL } from './support/webgl.ts';

const stage = (page: Page) => page.locator('[data-stage="3d"]');

async function openPaused(page: Page) {
  await page.goto('./#/lessons/reflex-arc');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(reflexArc.title.en);
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.evaluate(() => document.fonts.ready);
}

async function goTo(page: Page, time: number) {
  await page.getByRole('slider', { name: 'Timeline' }).fill(String(time));
  await expect.poll(async () => Math.abs(Number(await stage(page).getAttribute('data-shown')) - time)).toBeLessThan(0.002);
}

const readLabels = (page: Page) =>
  stage(page).evaluate((element) => {
    const { left, top, width, height } = element.getBoundingClientRect();
    const labels = [...element.querySelectorAll<SVGGElement>('[data-names]')]
      .filter((group) => Number(group.style.opacity) > 0.15)
      .map((group) => {
        const id = group.dataset.names!;
        const word = element.querySelector(`[data-label="${id}"]`)!.getBoundingClientRect();
        return {
          id,
          box: { left: word.left - left, right: word.right - left, top: word.top - top, bottom: word.bottom - top },
        };
      });
    const tools = element.querySelector('[role=group]')!.getBoundingClientRect();
    return { labels, width, height, tools: { left: tools.left - left, top: tools.top - top } };
  });

test('labels stay inside the picture and do not cover each other or the toolbar', async ({ page }) => {
  test.slow();
  await openPaused(page);
  const duration = Number(await page.getByRole('slider', { name: 'Timeline' }).getAttribute('max'));
  const wrong: string[] = [];
  const seen = new Set<string>();
  for (let step = 0; step <= 30; step += 1) {
    const time = Math.round((duration * step * 100) / 30) / 100;
    await goTo(page, time);
    const { labels, width, height, tools } = await readLabels(page);
    labels.forEach(({ id, box }, index) => {
      seen.add(id);
      if (box.left < 0 || box.top < 0 || box.right > width || box.bottom > height) wrong.push(`${id} is cut off at ${time} s`);
      if (box.right > tools.left && box.bottom > tools.top) wrong.push(`${id} lies under the buttons at ${time} s`);
      for (const other of labels.slice(index + 1)) {
        const apart = box.right <= other.box.left || other.box.right <= box.left || box.bottom <= other.box.top || other.box.bottom <= box.top;
        if (!apart) wrong.push(`${id} covers ${other.id} at ${time} s`);
      }
    });
  }
  expect(wrong).toEqual([]);
  expect([...seen].sort()).toEqual(Object.keys(reflexArc.labels).sort());
});

test('the same moment always gives the same picture regardless of speed', async ({ page }) => {
  await openPaused(page);
  const moment = phaseRange(reflexArc, 'withdraw').start + 3.2;
  await goTo(page, moment);
  const first = await stage(page).screenshot();
  await goTo(page, phaseRange(reflexArc, 'pain-later').start + 3.0);
  await page.getByRole('slider', { name: 'Speed' }).fill('0.1');
  await goTo(page, moment);
  const second = await stage(page).screenshot();
  expect(await largestDifference(page, first, second)).toBeLessThan(8);
});

test('shows the flat SVG fallback when WebGL is unavailable', async ({ page }) => {
  await withoutWebGL(page);
  await openPaused(page);
  await expect(page.locator('main button svg [data-part="reflex-fallback"]').first()).toBeVisible();
  await expect(stage(page)).toHaveCount(0);
});
