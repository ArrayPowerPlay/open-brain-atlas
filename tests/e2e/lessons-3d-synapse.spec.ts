/**
 * End-to-end tests for the scene "Crossing a synapse" on its 3D stage: lines that end on the thing they name, a name
 * for the calcium channel while Ca²⁺ passes, the same picture for the same moment, and the flat drawing without 3D.
 */
import { expect, test, type Page } from '@playwright/test';
import { Raycaster, Vector2 } from 'three';
import { phaseRange, synapse } from '../../src/data/lessons/index.ts';
import { CALCIUM_DEPARTURES, CALCIUM_SECONDS } from '../../src/features/lessons/scenes/synapseModel.ts';
import { synapseShapes } from '../../src/features/lessons/scenes/synapseShapes.ts';
import { partAt, SMALL, type LabelId } from '../../src/features/lessons/scenes/synapseStage.ts';
import type { CameraPose } from '../../src/features/lessons/stage3d/cameraPath.ts';
import { createCamera, placeCamera } from '../../src/features/lessons/stage3d/projection.ts';
import { largestDifference } from './support/pixels.ts';
import { withoutWebGL } from './support/webgl.ts';

const stage = (page: Page) => page.locator('[data-stage="3d"]');
const timeline = (page: Page) => page.getByRole('slider', { name: 'Timeline' });

/** Opens the scene and pauses it once it is drawn. */
async function openPaused(page: Page) {
  await page.goto('./#/lessons/synapse');
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.evaluate(() => document.fonts.ready);
}

/** Moves to a moment and waits until it is drawn. */
async function goTo(page: Page, time: number) {
  await timeline(page).fill(String(time));
  await expect.poll(async () => Math.abs(Number(await stage(page).getAttribute('data-shown')) - time)).toBeLessThan(0.006);
}

/** Returns the names and ends of all visible lines in pixels from the top left of the picture, its size and its camera. */
const readTips = (page: Page) =>
  stage(page).evaluate((element) => {
    const { left, top, width, height } = element.getBoundingClientRect();
    const tips = [...element.querySelectorAll<SVGGElement>('[data-names]')]
      .filter((group) => Number(group.style.opacity) > 0.2)
      .map((group) => {
        const box = group.querySelector('[class*=leaderEnd]')!.getBoundingClientRect();
        return { id: group.dataset.names!, strength: Number(group.style.opacity), x: box.x + box.width / 2 - left, y: box.y + box.height / 2 - top };
      });
    return { tips, width, height, time: Number(element.dataset.shown), view: element.dataset.view! };
  });

/** Returns which lines end on something else than the thing they name, and which names are visible. */
async function checkTips(page: Page, isMobile: boolean) {
  const { tips, width, height, time, view } = await readTips(page);
  const camera = createCamera();
  placeCamera(camera, JSON.parse(view) as CameraPose, width / height);
  const wrong = tips.flatMap(({ id, x, y }) => {
    const ray = new Raycaster();
    ray.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
    const part = partAt(synapseShapes(isMobile ? 'light' : 'full'), ray, time, SMALL.includes(id as LabelId));
    return part === id ? [] : [`${id} ends on ${part} at ${time} s`];
  });
  return { wrong, tips };
}

test('every line on the page ends on the thing that its label names, at every moment', async ({ page, isMobile }) => {
  test.slow();
  await openPaused(page);
  const duration = Number(await timeline(page).getAttribute('max'));
  const wrong: string[] = [];
  const seen = new Set<string>();
  for (let step = 0; step <= 45; step += 1) {
    await goTo(page, Math.round((duration * step * 100) / 45) / 100);
    const result = await checkTips(page, isMobile);
    wrong.push(...result.wrong);
    result.tips.forEach(({ id }) => seen.add(id));
  }
  expect(wrong).toEqual([]);
  expect([...seen].sort()).toEqual(Object.keys(synapse.labels).sort());
});

test('the calcium channel keeps its name while Ca²⁺ passes', async ({ page, isMobile }) => {
  await openPaused(page);
  for (const time of CALCIUM_DEPARTURES.flatMap((departure) => [0.3, 0.5, 0.7].map((share) => Math.round((departure + CALCIUM_SECONDS * share) * 100) / 100))) {
    await goTo(page, time);
    const { wrong, tips } = await checkTips(page, isMobile);
    expect(wrong).toEqual([]);
    expect(tips.find(({ id }) => id === 'calciumChannel')?.strength ?? 0).toBeGreaterThan(0.9);
  }
});

test('the same moment gives the same picture, however it was reached', async ({ page }) => {
  await openPaused(page);
  const moment = phaseRange(synapse, 'release').start + 3;
  await goTo(page, moment);
  const first = await stage(page).screenshot();
  await goTo(page, 38);
  await goTo(page, moment);
  expect(await largestDifference(page, first, await stage(page).screenshot())).toBeLessThanOrEqual(3);
});

test('without 3D graphics the flat drawing teaches the same steps', async ({ page }) => {
  await withoutWebGL(page);
  await openPaused(page);
  await expect(page.locator('main button svg [data-part="terminal"]').first()).toBeVisible();
  await expect(stage(page)).toHaveCount(0);
});
