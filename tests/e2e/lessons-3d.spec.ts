/**
 * End-to-end tests for lesson scenes in 3D: labels that point at the right part, turning and zooming by hand, the way
 * back to the scene's view, scrolling on phones, and the flat drawing where the browser has no 3D graphics.
 */
import { expect, test, type Page } from '@playwright/test';
import { Raycaster, Vector2 } from 'three';
import { neuronAnatomy, phaseRange } from '../../src/data/lessons/index.ts';
import { anatomyModel, partAt } from '../../src/features/lessons/scenes/anatomyStage.ts';
import type { CameraPose } from '../../src/features/lessons/stage3d/cameraPath.ts';
import { createCamera, placeCamera } from '../../src/features/lessons/stage3d/projection.ts';
import { chooseTheme } from './support/theme.ts';
import { largestDifference } from './support/pixels.ts';

const stage = (page: Page) => page.locator('[data-stage="3d"]');
const surface = (page: Page) => page.getByRole('button', { name: /the animation/ });
const back = (page: Page) => page.getByRole('button', { name: 'Back to the scene’s view' });

/** Opens the scene and pauses it once it is drawn. */
async function openPaused(page: Page) {
  await page.goto('./#/lessons/neuron-anatomy');
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.evaluate(() => document.fonts.ready);
}

/** Moves to a moment and waits until it is drawn. */
async function goTo(page: Page, time: number) {
  await page.getByRole('slider', { name: 'Timeline' }).fill(String(time));
  await expect.poll(async () => Math.abs(Number(await stage(page).getAttribute('data-shown')) - time)).toBeLessThan(0.002);
}

/** Listens to all scripts from now on. The result tells whether one of them was Three.js, whatever its file is called. */
function watchForThree(page: Page): () => Promise<boolean> {
  const texts: Promise<string>[] = [];
  page.on('response', (response) => {
    if (response.url().endsWith('.js')) texts.push(response.text());
  });
  return async () => (await Promise.all(texts)).some((text) => text.includes('THREE.WebGLRenderer'));
}

/** Returns the camera on screen. */
const view = async (page: Page) => JSON.parse((await stage(page).getAttribute('data-view'))!) as CameraPose;

/** Returns the ends of all visible lines in pixels from the top left of the picture, and the size of the picture. */
const readTips = (page: Page) =>
  stage(page).evaluate((element) => {
    const { left, top, width, height } = element.getBoundingClientRect();
    const tips = [...element.querySelectorAll<SVGGElement>('[data-names]')]
      .filter((group) => Number(group.style.opacity) > 0.2)
      .map((group) => {
        const box = group.querySelector('[class*=leaderEnd]')!.getBoundingClientRect();
        return { id: group.dataset.names!, x: box.x + box.width / 2 - left, y: box.y + box.height / 2 - top };
      });
    return { tips, width, height };
  });

/** Drags across the picture with the mouse. */
async function drag(page: Page, x: number, y: number) {
  const box = (await surface(page).boundingBox())!;
  const [startX, startY] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + x / 2, startY + y / 2);
  await page.mouse.move(startX + x, startY + y);
  await page.mouse.up();
}

test('every line on the page ends on the part that its label names, at every moment', async ({ page, isMobile }) => {
  test.slow();
  await openPaused(page);
  const model = anatomyModel(isMobile ? 'light' : 'full');
  const camera = createCamera();
  const duration = Number(await page.getByRole('slider', { name: 'Timeline' }).getAttribute('max'));
  const wrong: string[] = [];
  const seen = new Set<string>();
  for (let step = 0; step <= 45; step += 1) {
    const time = Math.round((duration * step * 100) / 45) / 100;
    await goTo(page, time);
    const { tips, width, height } = await readTips(page);
    placeCamera(camera, await view(page), width / height);
    for (const { id, x, y } of tips) {
      seen.add(id);
      const ray = new Raycaster();
      ray.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
      const part = partAt(model, ray, id === 'nucleus');
      if (part !== id) wrong.push(`${id} ends on ${part} at ${time} s`);
    }
  }
  expect(wrong).toEqual([]);
  expect([...seen].sort()).toEqual(Object.keys(neuronAnatomy.labels).sort());
});

test('the same moment gives the same picture, however it was reached, and a paused scene stands still', async ({ page }) => {
  await openPaused(page);
  const moment = phaseRange(neuronAnatomy, 'axon').start + 3;
  await goTo(page, moment);
  const first = await stage(page).screenshot();
  await page.waitForTimeout(300);
  expect(await largestDifference(page, first, await stage(page).screenshot())).toBeLessThanOrEqual(3);
  await goTo(page, 40);
  await page.getByRole('slider', { name: 'Speed' }).fill('0.1');
  await goTo(page, moment);
  expect(await largestDifference(page, first, await stage(page).screenshot())).toBeLessThanOrEqual(3);
});

test.describe('with a mouse', () => {
  test.skip(({ isMobile }) => isMobile, 'needs a mouse');

  test('a drag turns the scene without pausing it, the camera then stays, and a button leads back', async ({ page }) => {
    await page.goto('./#/lessons/neuron-anatomy');
    await expect(page.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
    await expect(back(page)).toHaveCount(0);
    await drag(page, 160, 40);
    const own = await view(page);
    await expect(page.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Pause', exact: true }).click();
    // Another step would move the camera of the scene.
    await goTo(page, phaseRange(neuronAnatomy, 'terminals').start + 3);
    expect(await view(page)).toEqual(own);

    await back(page).click();
    await expect.poll(async () => (await view(page)).look[0]).toBeGreaterThan(10);
    await expect(back(page)).toHaveCount(0);
  });

  test('a click still plays and pauses', async ({ page }) => {
    await openPaused(page);
    await surface(page).click();
    await expect(page.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
  });

  test('the wheel scrolls the page until the visitor has taken over the camera, then it zooms', async ({ page }) => {
    await openPaused(page);
    await surface(page).hover();
    const { distance } = await view(page);
    await page.mouse.wheel(0, 200);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    expect((await view(page)).distance).toBe(distance);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole('button', { name: 'Zoom in' }).click();
    await surface(page).hover();
    await page.mouse.wheel(0, 200);
    await expect.poll(async () => (await view(page)).distance).toBeGreaterThan(distance * 0.8);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('the arrow keys turn the scene', async ({ page }) => {
    await openPaused(page);
    await goTo(page, 3);
    const { azimuth } = await view(page);
    await surface(page).focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(async () => (await view(page)).azimuth).toBeGreaterThan(azimuth + 0.1);
  });
});

test.describe('with a finger', () => {
  test.skip(({ isMobile }) => !isMobile, 'needs a touch screen');

  /** Swipes across the picture with one finger, as the browser itself would see it. */
  async function swipe(page: Page, x: number, y: number) {
    const box = (await surface(page).boundingBox())!;
    const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    const session = await page.context().newCDPSession(page);
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] });
    for (let step = 1; step <= 10; step += 1) {
      await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: start.x + (x * step) / 10, y: start.y + (y * step) / 10 }] });
    }
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }

  test('a swipe up scrolls the page, a swipe to the side turns the scene', async ({ page }) => {
    await openPaused(page);
    await goTo(page, 3);
    const { azimuth } = await view(page);
    await swipe(page, 0, -120);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(40);
    await expect(back(page)).toHaveCount(0);
    expect((await view(page)).azimuth).toBe(azimuth);
    await page.evaluate(() => window.scrollTo(0, 0));
    await swipe(page, 120, 0);
    await expect.poll(async () => (await view(page)).azimuth).toBeLessThan(azimuth - 0.3);
    await expect(back(page)).toBeVisible();
  });
});

test('the colours follow the theme at once', async ({ page }) => {
  await chooseTheme(page, 'dark');
  await openPaused(page);
  const dark = await stage(page).screenshot();
  await page.getByRole('button', { name: /light/i }).click();
  await expect.poll(async () => largestDifference(page, dark, await stage(page).screenshot())).toBeGreaterThan(150);
});

test('without 3D graphics the flat drawing teaches the same steps, and Three.js is not loaded', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = Reflect.get(HTMLCanvasElement.prototype, 'getContext') as (...all: unknown[]) => unknown;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        return type.startsWith('webgl') ? null : getContext.call(this, type, ...rest);
      },
    });
  });
  const loadsThree = watchForThree(page);
  await openPaused(page);
  await expect(page.locator('main button svg [data-part="nucleus"]')).toBeVisible();
  await expect(stage(page)).toHaveCount(0);
  expect(await loadsThree()).toBe(false);
});

test('Three.js is loaded for a 3D stage, and not for a flat scene', async ({ page }) => {
  const loadsThree = watchForThree(page);
  await page.goto('./#/lessons/synapse');
  await expect(page.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
  expect(await loadsThree()).toBe(false);
  // The same check must notice Three.js where it is needed, or it would prove nothing.
  await page.getByRole('navigation', { name: 'Scenes' }).getByRole('link').first().click();
  await expect(page.locator('[data-shown]')).toBeVisible();
  expect(await loadsThree()).toBe(true);
});
