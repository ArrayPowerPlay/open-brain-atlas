/**
 * End-to-end tests for the myelin scene in 3D: labels on the page that point at the right part, pictures that depend on
 * the moment alone, and the flat drawing where the browser has no 3D graphics.
 */
import { expect, test, type Page } from '@playwright/test';
import { Raycaster, Vector2 } from 'three';
import { myelin, phaseRange } from '../../src/data/lessons/index.ts';
import { myelinModel, partsAt, type LabelId } from '../../src/features/lessons/scenes/myelinStage.ts';
import { RACE_LAUNCH } from '../../src/features/lessons/scenes/myelinModel.ts';
import type { CameraPose } from '../../src/features/lessons/stage3d/cameraPath.ts';
import { createCamera, placeCamera } from '../../src/features/lessons/stage3d/projection.ts';
import { largestDifference } from './support/pixels.ts';
import { withoutWebGL } from './support/webgl.ts';

const stage = (page: Page) => page.locator('[data-stage="3d"]');

/** Opens the scene and pauses it once it is drawn. */
async function openPaused(page: Page) {
  await page.goto('./#/lessons/myelin');
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.evaluate(() => document.fonts.ready);
}

/** Moves to a moment and waits until it is drawn. */
async function goTo(page: Page, time: number) {
  await page.getByRole('slider', { name: 'Timeline' }).fill(String(time));
  await expect.poll(async () => Math.abs(Number(await stage(page).getAttribute('data-shown')) - time)).toBeLessThan(0.002);
}

/** Returns all labels that can be seen: the box of each word and the end of its line, in pixels from the top left of the picture. */
const readLabels = (page: Page) =>
  stage(page).evaluate((element) => {
    const { left, top, width, height } = element.getBoundingClientRect();
    const labels = [...element.querySelectorAll<SVGGElement>('[data-names]')]
      .filter((group) => Number(group.style.opacity) > 0.15)
      .map((group) => {
        const id = group.dataset.names!;
        const tip = group.querySelector('[class*=leaderEnd]')!.getBoundingClientRect();
        const word = element.querySelector(`[data-label="${id}"]`)!.getBoundingClientRect();
        return {
          id, x: tip.x + tip.width / 2 - left, y: tip.y + tip.height / 2 - top,
          box: { left: word.left - left, right: word.right - left, top: word.top - top, bottom: word.bottom - top },
        };
      });
    const tools = element.querySelector('[role=group]')!.getBoundingClientRect();
    return { labels, width, height, tools: { left: tools.left - left, top: tools.top - top } };
  });

test('every line ends on the part that its label names, and no word covers another or a button', async ({ page, isMobile }) => {
  test.slow();
  await openPaused(page);
  const model = myelinModel(isMobile ? 'light' : 'full');
  const camera = createCamera();
  const duration = Number(await page.getByRole('slider', { name: 'Timeline' }).getAttribute('max'));
  const wrong: string[] = [];
  const seen = new Set<string>();
  for (let step = 0; step <= 45; step += 1) {
    const time = Math.round((duration * step * 100) / 45) / 100;
    await goTo(page, time);
    const { labels, width, height, tools } = await readLabels(page);
    placeCamera(camera, JSON.parse((await stage(page).getAttribute('data-view'))!) as CameraPose, width / height);
    labels.forEach(({ id, x, y, box }, index) => {
      seen.add(id);
      const ray = new Raycaster();
      ray.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
      const parts = partsAt(model, ray);
      if (!parts.includes(id as LabelId)) wrong.push(`${id} ends on ${parts.join() || 'nothing'} at ${time} s`);
      if (box.left < 0 || box.top < 0 || box.right > width || box.bottom > height) wrong.push(`${id} is cut off at ${time} s`);
      if (box.right > tools.left && box.bottom > tools.top) wrong.push(`${id} lies under the buttons at ${time} s`);
      for (const other of labels.slice(index + 1)) {
        const apart = box.right <= other.box.left || other.box.right <= box.left || box.bottom <= other.box.top || other.box.bottom <= box.top;
        if (!apart) wrong.push(`${id} covers ${other.id} at ${time} s`);
      }
    });
  }
  expect(wrong).toEqual([]);
  expect([...seen].sort()).toEqual(Object.keys(model.anchors).sort());
});

test('during the race the signal with myelin arrives first, and the same moment always gives the same picture', async ({ page }) => {
  await openPaused(page);
  /** Returns the labels that name an arrival. */
  const arrivals = async () => (await readLabels(page)).labels.map(({ id }) => id).filter((id) => id.startsWith('arrived')).sort();
  await goTo(page, RACE_LAUNCH + 3);
  expect(await arrivals()).toEqual(['arrivedWrapped']);
  const first = await stage(page).screenshot();
  await goTo(page, phaseRange(myelin, 'race').end - 0.05);
  expect(await arrivals()).toEqual(['arrivedBare', 'arrivedWrapped']);
  await page.getByRole('slider', { name: 'Speed' }).fill('0.1');
  await goTo(page, RACE_LAUNCH + 3);
  expect(await largestDifference(page, first, await stage(page).screenshot())).toBeLessThanOrEqual(3);
});

test('without 3D graphics the flat drawing teaches the same steps', async ({ page }) => {
  await withoutWebGL(page);
  await openPaused(page);
  await expect(page.locator('main button svg [data-part="sheath"]').first()).toBeVisible();
  await expect(stage(page)).toHaveCount(0);
});
