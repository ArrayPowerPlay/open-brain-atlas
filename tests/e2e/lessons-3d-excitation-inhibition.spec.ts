/**
 * End-to-end tests for the scene "Excite or inhibit" in 3D: labels that end on the right thing, a graph that shows the
 * same moment as the picture and stays readable, and the flat drawing where the browser has no 3D graphics.
 */
import { expect, test, type Page } from '@playwright/test';
import { Raycaster, Vector2 } from 'three';
import { excitationInhibition, sceneDuration } from '../../src/data/lessons/index.ts';
import { excitationModel, LABEL_IDS, partAt } from '../../src/features/lessons/scenes/excitationStage.ts';
import { SPIKE_TIME, voltage } from '../../src/features/lessons/scenes/summationModel.ts';
import type { CameraPose } from '../../src/features/lessons/stage3d/cameraPath.ts';
import { createCamera, placeCamera } from '../../src/features/lessons/stage3d/projection.ts';
import { largestDifference } from './support/pixels.ts';
import { withoutWebGL } from './support/webgl.ts';

const stage = (page: Page) => page.locator('[data-stage="3d"]');
const reading = (page: Page) => stage(page).locator('[data-moves="reading"]');

/** Opens the scene and pauses it once it is drawn. */
async function openPaused(page: Page) {
  await page.goto('./#/lessons/excitation-inhibition');
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.evaluate(() => document.fonts.ready);
}

/** Moves to a moment and waits until it is drawn. */
async function goTo(page: Page, time: number) {
  await page.getByRole('slider', { name: 'Timeline' }).fill(String(time));
  await expect.poll(async () => Math.abs(Number(await stage(page).getAttribute('data-shown')) - time)).toBeLessThan(0.002);
}

/** Returns the camera, the ends of all visible lines, and every word that covers another, the graph or a button. */
const inspect = (page: Page) =>
  stage(page).evaluate((element) => {
    const { left, top, width, height } = element.getBoundingClientRect();
    const tips = [...element.querySelectorAll<SVGGElement>('[data-names]')]
      .filter((group) => Number(group.style.opacity) > 0.2)
      .map((group) => {
        const box = group.querySelector('[class*=leaderEnd]')!.getBoundingClientRect();
        return { id: group.dataset.names!, x: box.x + box.width / 2 - left, y: box.y + box.height / 2 - top };
      });
    const panel = element.querySelector('[data-panel]')!.getBoundingClientRect();
    const boxes = [
      ...[...element.querySelectorAll<HTMLElement>('[data-label]')].filter((word) => Number(word.style.opacity) > 0.2).map((word) => ({ name: word.textContent, box: word.getBoundingClientRect() })),
      { name: 'the graph', box: panel },
      ...[...element.querySelectorAll('[role=group] button')].map((button) => ({ name: button.getAttribute('aria-label')!, box: button.getBoundingClientRect() })),
    ];
    const covered = boxes.flatMap(({ name, box }, index) =>
      boxes.slice(index + 1)
        .filter(({ box: other }) => box.left < other.right - 0.5 && box.right > other.left + 0.5 && box.top < other.bottom - 0.5 && box.bottom > other.top + 0.5)
        .map((other) => `${name} covers ${other.name}`),
    );
    const outside = [...element.querySelectorAll('[data-panel] text')]
      .filter((text) => {
        const box = text.getBoundingClientRect();
        return box.left < panel.left || box.right > panel.right || box.top < panel.top || box.bottom > panel.bottom;
      })
      .map((text) => `${text.textContent} leaves the graph`);
    const merged = ['+', '−'].flatMap((kind) => {
      const signs = [...element.querySelectorAll(`[data-sign="${kind}"]`)].map((sign) => sign.getBoundingClientRect());
      return signs.slice(1).filter((box, index) => box.left < signs[index]!.right + 2).map(() => `the ${kind} of two steps run together`);
    });
    return { pose: element.dataset.view!, tips, problems: [...covered, ...outside, ...merged], width, height };
  });

for (const locale of ['en-US', 'vi-VN']) {
  test.describe(locale, () => {
    test.use({ locale });

    test('every line ends on the thing its label names, and nothing covers anything', async ({ page, isMobile }) => {
      test.slow();
      await page.goto('./#/lessons/excitation-inhibition');
      await page.getByRole('button', { name: /^(Pause|Tạm dừng)$/ }).click();
      await page.evaluate(() => document.fonts.ready);
      const model = excitationModel(isMobile ? 'light' : 'full');
      const camera = createCamera();
      const wrong: string[] = [];
      const seen = new Set<string>();
      for (let step = 0; step <= 45; step += 1) {
        const time = Math.round((sceneDuration(excitationInhibition) * step * 100) / 45) / 100;
        await page.getByRole('slider').first().fill(String(time));
        await expect.poll(async () => Math.abs(Number(await stage(page).getAttribute('data-shown')) - time)).toBeLessThan(0.002);
        const { pose, tips, problems, width, height } = await inspect(page);
        wrong.push(...problems.map((problem) => `${problem} at ${time} s`));
        placeCamera(camera, JSON.parse(pose) as CameraPose, width / height);
        for (const { id, x, y } of tips) {
          seen.add(id);
          const ray = new Raycaster();
          ray.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
          const expected = { trigger: 'hillock', fires: 'axon', silent: 'axon' }[id] ?? id;
          const part = partAt(model, ray, isMobile);
          if (part !== expected) wrong.push(`${id} ends on ${part} at ${time} s`);
        }
      }
      expect(wrong).toEqual([]);
      expect([...seen].sort()).toEqual([...LABEL_IDS].sort());
    });
  });
}

test('the graph shows the voltage of the moment in the picture', async ({ page }) => {
  await openPaused(page);
  for (const time of [3, 13.5, SPIKE_TIME + 0.6, 32.5, 41]) {
    const moment = Math.round(time * 100) / 100;
    await goTo(page, moment);
    const value = Math.round(voltage(moment));
    await expect(reading(page)).toHaveText(`${value < 0 ? '−' : '+'}${Math.abs(value)} mV`);
  }
});

test('the same moment gives the same picture, however it was reached', async ({ page }) => {
  await openPaused(page);
  await goTo(page, 19.6);
  const first = await stage(page).screenshot();
  await goTo(page, 38);
  await page.getByRole('slider', { name: 'Speed' }).fill('0.1');
  await goTo(page, 19.6);
  expect(await largestDifference(page, first, await stage(page).screenshot())).toBeLessThanOrEqual(3);
});

test('without 3D graphics the flat drawing teaches the same steps', async ({ page }) => {
  await withoutWebGL(page);
  await openPaused(page);
  await expect(page.locator('main button svg [data-part="inhibitory"]').first()).toBeVisible();
  await expect(stage(page)).toHaveCount(0);
});
