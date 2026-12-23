/**
 * End-to-end tests for the 3D view of the action potential: labels that point at the right thing, a voltage panel that
 * agrees with the picture and can be read, and the flat drawing where the browser has no 3D graphics.
 */
import { expect, test, type Page } from '@playwright/test';
import { Raycaster, Vector2 } from 'three';
import { actionPotential, phaseRange, sceneDuration } from '../../src/data/lessons/index.ts';
import { voltage } from '../../src/features/lessons/scenes/actionPotentialModel.ts';
import { COMPACT, thingAt, WIDE } from '../../src/features/lessons/scenes/actionPotentialStage.ts';
import type { CameraPose } from '../../src/features/lessons/stage3d/cameraPath.ts';
import { createCamera, placeCamera } from '../../src/features/lessons/stage3d/projection.ts';
import { largestDifference } from './support/pixels.ts';

const stage = (page: Page) => page.locator('[data-stage="3d"]');
const panel = (page: Page) => page.locator('[data-panel="voltage"]');
const DURATION = sceneDuration(actionPotential);

/** Opens the scene and pauses it once it is drawn. */
async function openPaused(page: Page) {
  await page.goto('./#/lessons/action-potential');
  await page.getByRole('button', { name: /^(Pause|Tạm dừng)$/ }).click();
  await page.evaluate(() => document.fonts.ready);
}

/** Moves to a moment and waits until it is drawn. */
async function goTo(page: Page, time: number) {
  await page.getByRole('slider', { name: /^(Timeline|Tiến trình)$/ }).fill(String(time));
  await expect.poll(async () => Math.abs(Number(await stage(page).getAttribute('data-shown')) - time)).toBeLessThan(0.002);
}

/** Returns moments spread over the whole scene, rounded like the timeline. */
const moments = (count: number) => Array.from({ length: count + 1 }, (_, step) => Math.round((DURATION * step * 100) / count) / 100);

test('every line on the page ends on the thing that its label names, at every moment', async ({ page, isMobile }) => {
  test.slow();
  await openPaused(page);
  const layout = isMobile ? COMPACT : WIDE;
  const camera = createCamera();
  const wrong: string[] = [];
  const seen = new Set<string>();
  for (const time of moments(45)) {
    await goTo(page, time);
    const { tips, width, height, view } = await stage(page).evaluate((element) => {
      const frame = element.getBoundingClientRect();
      const visible = [...element.querySelectorAll<SVGGElement>('[data-names]')].filter((group) => Number(group.style.opacity) > 0.2);
      return {
        width: frame.width,
        height: frame.height,
        view: element.dataset.view!,
        tips: visible.map((group) => {
          const box = group.querySelector('[class*=leaderEnd]')!.getBoundingClientRect();
          return { id: group.dataset.names!, x: box.x + box.width / 2 - frame.left, y: box.y + box.height / 2 - frame.top };
        }),
      };
    });
    placeCamera(camera, JSON.parse(view) as CameraPose, width / height);
    for (const { id, x, y } of tips) {
      seen.add(id);
      const ray = new Raycaster();
      ray.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
      const thing = thingAt(layout, ray, time);
      if (thing !== (id === 'stimulus' ? 'membrane' : id)) wrong.push(`${id} ends on ${thing} at ${time} s`);
    }
  }
  expect(wrong).toEqual([]);
  expect([...seen].sort()).toEqual(['potassiumChannel', 'sodiumChannel', 'stimulus']);
});

test('the panel shows the voltage of the moment in the picture, as a number and as a point on the curve', async ({ page }) => {
  await openPaused(page);
  /** Returns the height of the point in the panel, in pixels. */
  const pointHeight = async () => Number(await panel(page).locator('[data-moves="dot"]').getAttribute('cy'));
  const heights: number[] = [];
  const times = [2, 12, 17, phaseRange(actionPotential, 'peak').start + 1.9, 28, phaseRange(actionPotential, 'hyperpolarization').start + 2, 43];
  for (const time of times) {
    await goTo(page, time);
    const value = Math.round(voltage(time));
    await expect(panel(page).locator('[data-moves="reading"]')).toHaveText(`${value < 0 ? '−' : '+'}${Math.abs(value)} mV`);
    heights.push(await pointHeight());
  }
  // The higher the voltage, the higher the point: a straight relation between both.
  const slope = (heights[3]! - heights[0]!) / (voltage(times[3]!) - voltage(times[0]!));
  expect(slope).toBeLessThan(-0.5);
  heights.forEach((height, index) => {
    expect(height - heights[0]!).toBeCloseTo((voltage(times[index]!) - voltage(times[0]!)) * slope, 0);
  });
});

for (const locale of ['en-US', 'vi-VN']) {
  test.describe(locale, () => {
    test.use({ locale });

    test('all words are readable: none is tiny, cut off, or covered by a word, the panel or a button', async ({ page }) => {
      test.slow();
      await openPaused(page);
      const problems = new Set<string>();
      for (const time of moments(24)) {
        await goTo(page, time);
        const found = await stage(page).evaluate((element) => {
          const wrong: string[] = [];
          const root = element.parentElement!;
          const frame = element.getBoundingClientRect();
          const sheet = root.querySelector('[data-panel]')!.getBoundingClientRect();
          /** Tells whether two boxes share more than a thin line. */
          const meet = (a: DOMRect, b: DOMRect) =>
            Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > a.height * 0.25;
          const outside = [...root.querySelectorAll<HTMLElement>('[data-label], [data-place]')].filter((word) => Number(getComputedStyle(word).opacity) > 0.25);
          const inside = [...root.querySelectorAll<SVGTextElement>('[data-panel] text')];
          const words = [...outside, ...inside].map((word) => ({ word, name: word.textContent, box: word.getBoundingClientRect() }));
          const buttons = [...root.querySelectorAll('[role=group] button')].map((button) => button.getBoundingClientRect());
          words.forEach(({ word, name, box }, index) => {
            if (parseFloat(getComputedStyle(word).fontSize) < 11.95) wrong.push(`"${name}" is tiny`);
            const bounds = word instanceof HTMLElement ? frame : sheet;
            if (box.left < bounds.left || box.right > bounds.right || box.top < bounds.top || box.bottom > bounds.bottom) wrong.push(`"${name}" is cut off`);
            if (word instanceof HTMLElement && meet(box, sheet)) wrong.push(`"${name}" lies under the panel`);
            if (buttons.some((button) => meet(box, button))) wrong.push(`"${name}" lies under a button`);
            for (const other of words.slice(index + 1)) if (meet(box, other.box)) wrong.push(`"${name}" covers "${other.name}"`);
          });
          if (buttons.some((button) => meet(button, sheet))) wrong.push('the panel covers a button');
          return wrong;
        });
        found.forEach((problem) => problems.add(problem));
      }
      expect([...problems]).toEqual([]);
    });
  });
}

test('the same moment gives the same picture, however it was reached', async ({ page }) => {
  await openPaused(page);
  const moment = phaseRange(actionPotential, 'depolarization').start + 2.6;
  const picture = stage(page).locator('..');
  await goTo(page, moment);
  const first = await picture.screenshot();
  await page.waitForTimeout(300);
  expect(await largestDifference(page, first, await picture.screenshot())).toBeLessThanOrEqual(3);
  await goTo(page, 40);
  await page.getByRole('slider', { name: 'Speed' }).fill('0.1');
  await goTo(page, moment);
  expect(await largestDifference(page, first, await picture.screenshot())).toBeLessThanOrEqual(3);
});

test('without 3D graphics the flat drawing teaches the same steps', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = Reflect.get(HTMLCanvasElement.prototype, 'getContext') as (...all: unknown[]) => unknown;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        return type.startsWith('webgl') ? null : getContext.call(this, type, ...rest);
      },
    });
  });
  await openPaused(page);
  await expect(page.locator('main button svg [data-part="sodiumChannel"]').first()).toBeVisible();
  await expect(stage(page)).toHaveCount(0);
});
