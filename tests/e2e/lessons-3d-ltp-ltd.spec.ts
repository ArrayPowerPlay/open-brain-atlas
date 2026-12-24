/**
 * End-to-end tests for the 3D scene about LTP and LTD: lines that end on the thing they name, a chart that counts the
 * same receptors as the picture shows, the same picture for the same moment, and the flat drawing without 3D graphics.
 */
import { expect, test, type Page } from '@playwright/test';
import { Raycaster, Vector2 } from 'three';
import { ltpLtd, phaseRange } from '../../src/data/lessons/index.ts';
import { ltpLtdShapes } from '../../src/features/lessons/scenes/ltpLtdShapes.ts';
import { ampaCount, LABEL_IDS, NEXT, partAt, SMALL, type LabelId } from '../../src/features/lessons/scenes/ltpLtdStage.ts';
import { CROSSING, TESTS } from '../../src/features/lessons/scenes/plasticityModel.ts';
import type { CameraPose } from '../../src/features/lessons/stage3d/cameraPath.ts';
import { createCamera, placeCamera } from '../../src/features/lessons/stage3d/projection.ts';
import { largestDifference } from './support/pixels.ts';
import { withoutWebGL } from './support/webgl.ts';

const stage = (page: Page) => page.locator('[data-stage="3d"]');
const panel = (page: Page) => page.locator('[data-panel="response"]');
const timeline = (page: Page) => page.getByRole('slider').first();

/** Opens the scene and pauses it once it is drawn. */
async function openPaused(page: Page) {
  await page.goto('./#/lessons/ltp-ltd');
  await page.getByRole('button', { name: /^(Pause|Tạm dừng)$/ }).click();
  await page.evaluate(() => document.fonts.ready);
}

/** Moves to a moment and waits until it is drawn. */
async function goTo(page: Page, time: number) {
  const moment = Math.round(time * 100) / 100;
  await timeline(page).fill(String(moment));
  await expect.poll(async () => Math.abs(Number(await stage(page).getAttribute('data-shown')) - moment)).toBeLessThan(0.006);
}

/** Reads the columns of the chart that can be seen: taken seats, the number below, and how much of the curve is drawn (0–1). */
const readColumns = (page: Page) =>
  panel(page).evaluate((element) => {
    const width = element.querySelector('svg')!.clientWidth / 3;
    return [...element.querySelectorAll<SVGElement>('[data-column]')].map((column) => ({
      seen: Number(column.querySelector<SVGElement>('[data-moves=receptors]')!.style.opacity) > 0.9,
      seats: [...column.querySelectorAll<SVGElement>('[data-seat]')].filter((seat) => Number(seat.style.opacity) > 0.9).length,
      number: Number(column.querySelector('[data-moves=number]')!.textContent),
      drawn: Number(column.querySelector('[data-moves=clip]')!.getAttribute('width')) / width,
    }));
  });

test('every line on the page ends on the thing that its label names, clear of the chart', async ({ page, isMobile }) => {
  test.slow();
  await openPaused(page);
  const shapes = ltpLtdShapes(isMobile ? 'light' : 'full');
  const camera = createCamera();
  const duration = Number(await timeline(page).getAttribute('max'));
  const wrong: string[] = [];
  const seen = new Set<string>();
  for (let step = 0; step <= 45; step += 1) {
    const time = Math.round((duration * step * 100) / 45) / 100;
    await goTo(page, time);
    const { tips, width, height, pose, chart } = await stage(page).evaluate((element) => {
      const frame = element.getBoundingClientRect();
      return {
        width: frame.width,
        height: frame.height,
        pose: JSON.parse(element.dataset.view!) as CameraPose,
        chart: element.querySelector('[data-panel]')!.getBoundingClientRect().left - frame.left,
        tips: [...element.querySelectorAll<SVGGElement>('[data-names]')]
          .filter((group) => Number(group.style.opacity) > 0.2)
          .map((group) => {
            const box = group.querySelector('[class*=leaderEnd]')!.getBoundingClientRect();
            const word = element.querySelector(`[data-label="${group.dataset.names!}"]`)!.getBoundingClientRect();
            return { id: group.dataset.names!, x: box.x + box.width / 2 - frame.left, y: box.y + box.height / 2 - frame.top, right: word.right - frame.left };
          }),
      };
    });
    placeCamera(camera, pose, width / height);
    for (const { id, x, y, right } of tips) {
      seen.add(id);
      const ray = new Raycaster();
      ray.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
      const part = partAt(shapes, ray, time, SMALL.includes(id as LabelId));
      if (part !== id) wrong.push(`${id} ends on ${part} at ${time} s`);
      if (right > chart) wrong.push(`${id} is covered by the chart at ${time} s`);
    }
  }
  expect(wrong).toEqual([]);
  expect([...seen].sort()).toEqual([...LABEL_IDS].sort());
});

test('the chart counts as many receptors as the picture shows, and draws each response after its signal', async ({ page }) => {
  await openPaused(page);
  for (const [index, name] of (['before', 'potentiated', 'depressed'] as const).entries()) {
    await goTo(page, TESTS[name]);
    const before = (await readColumns(page))[index]!;
    expect(before.seen).toBe(true);
    expect([before.seats, before.number]).toEqual([ampaCount(TESTS[name]), ampaCount(TESTS[name])]);
    expect(before.drawn).toBe(0);
    await goTo(page, TESTS[name] + CROSSING + 1);
    const during = (await readColumns(page))[index]!.drawn;
    expect(during).toBeGreaterThan(0.1);
    expect(during).toBeLessThan(0.6);
  }
  // At the end all three stand side by side.
  await goTo(page, phaseRange(ltpLtd, 'weaker').end);
  const last = await readColumns(page);
  expect(last.map(({ number }) => number)).toEqual([4, 6, 2]);
  for (const { drawn } of last) expect(drawn).toBeGreaterThan(0.8);
});

for (const locale of ['en-US', 'vi-VN']) {
  test.describe(locale, () => {
    test.use({ locale });

    test('every word of the chart stays on the glass and off the other words', async ({ page }) => {
      await openPaused(page);
      await goTo(page, phaseRange(ltpLtd, 'weaker').end);
      const wrong = await panel(page).evaluate((element) => {
        const glass = element.getBoundingClientRect();
        const words = [...element.querySelectorAll('text')].filter(({ textContent }) => textContent).map((word) => ({ name: word.textContent, box: word.getBoundingClientRect() }));
        return words.flatMap(({ name, box }, index) => [
          ...(box.left < glass.left || box.right > glass.right || box.top < glass.top || box.bottom > glass.bottom ? [`${name} leaves the glass`] : []),
          ...words.slice(index + 1).filter(({ box: other }) => box.left < other.right && other.left < box.right && box.top + 3 < other.bottom - 3 && other.top + 3 < box.bottom - 3).map(({ name: other }) => `${name} covers ${other}`),
        ]);
      });
      expect(wrong).toEqual([]);
    });
  });
}

test('the same moment gives the same picture, however it was reached', async ({ page }) => {
  await openPaused(page);
  const moment = phaseRange(ltpLtd, 'insertion').start + 3.1;
  await goTo(page, moment);
  const first = await stage(page).screenshot();
  await goTo(page, NEXT);
  await page.getByRole('slider', { name: 'Speed' }).fill('0.1');
  await goTo(page, moment);
  expect(await largestDifference(page, first, await stage(page).screenshot())).toBeLessThanOrEqual(3);
});

test('without 3D graphics the flat drawing teaches the same steps', async ({ page }) => {
  await withoutWebGL(page);
  await openPaused(page);
  await expect(page.locator('main button svg [data-part="ampa"]').first()).toBeVisible();
  await expect(stage(page)).toHaveCount(0);
});
