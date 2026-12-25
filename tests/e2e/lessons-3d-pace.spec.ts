/**
 * End-to-end tests for the pace of a 3D scene: it uses every frame of the browser, and on a slow device it draws fewer
 * pixels, and never more again.
 *
 * The tests draw in software, whose speed depends on the machine. So the page gets a clock of its own, on which every
 * frame takes exactly as long as the test says, whatever it really took.
 */
import { expect, test, type Page } from '@playwright/test';

interface PaceWindow {
  /** Length of the next frames in milliseconds. */
  frameLength: number;
  /** Every number of pixels per CSS pixel that was on screen, from the first one on. */
  seenRatios: number[];
  /** How many different moments of the scene were drawn. */
  pictures: number;
  /** How many frames the browser offered since the first picture. */
  offered: number;
}

/** Opens a scene on a device whose frames take this long, and waits until it plays. */
async function open(page: Page, frameLength: number) {
  await page.addInitScript((length) => {
    const state = Object.assign(window, { frameLength: length, seenRatios: [] as number[], pictures: 0, offered: 0 });
    const nextFrame = window.requestAnimationFrame.bind(window);
    let now = performance.now();
    let shown: string | undefined;
    // Asks first in every frame, so it runs before the page's own callbacks.
    const advance = () => {
      nextFrame(advance);
      now += state.frameLength;
      const canvas = document.querySelector<HTMLCanvasElement>('[data-stage="3d"] canvas');
      const moment = document.querySelector<HTMLElement>('[data-shown]')?.dataset.shown;
      if (!canvas || !moment) return;
      state.offered += 1;
      const ratio = Math.round((canvas.width / canvas.clientWidth) * 20) / 20;
      if (ratio !== state.seenRatios.at(-1)) state.seenRatios.push(ratio);
      if (moment !== shown) state.pictures += 1;
      shown = moment;
    };
    nextFrame(advance);
    window.requestAnimationFrame = (callback) => nextFrame(() => callback(now));
    performance.now = () => now;
  }, frameLength);
  await page.goto('./#/lessons/neuron-anatomy');
  await expect.poll(() => pictures(page), { timeout: 60_000 }).toBeGreaterThan(1);
}

const pictures = (page: Page) => page.evaluate(() => (window as unknown as PaceWindow).pictures);
const ratios = (page: Page) => page.evaluate(() => (window as unknown as PaceWindow).seenRatios);

/** Changes how long frames take from now on. */
const setFrameLength = (page: Page, length: number) =>
  page.evaluate((next) => Object.assign(window, { frameLength: next }), length);

/** Waits for a number of further pictures. */
async function watch(page: Page, count: number) {
  const goal = (await pictures(page)) + count;
  await expect.poll(() => pictures(page), { timeout: 90_000 }).toBeGreaterThanOrEqual(goal);
}

test.use({ deviceScaleFactor: 2 });
test.beforeEach(async ({ page, isMobile }) => {
  test.slow();
  // Software draws a smaller picture sooner.
  if (!isMobile) await page.setViewportSize({ width: 960, height: 640 });
});

test('a playing scene shows a new moment in every frame of the browser', async ({ page }) => {
  await open(page, 1000 / 60);
  await watch(page, 6);
  const count = () => page.evaluate(() => {
    const { pictures, offered } = window as unknown as PaceWindow;
    return { pictures, offered };
  });
  const before = await count();
  await watch(page, 30);
  const after = await count();
  // Every second frame would be 30 frames per second on most screens.
  expect((after.offered - before.offered) / (after.pictures - before.pictures)).toBeLessThan(1.15);
});

for (const [name, frameLength] of [
  ['40 frames per second', 25],
  ['25 frames per second', 40],
  ['less than two frames per second', 600],
] as const) {
  test(`at an even ${name}, the scene is soon drawn with fewer pixels, and stays so`, async ({ page }) => {
    await open(page, frameLength);
    await expect.poll(async () => (await ratios(page)).at(-1), { timeout: 60_000 }).toBe(1);
    // The page is put together again when the scene stops and goes on.
    await page.getByRole('button', { name: 'Pause', exact: true }).click();
    await page.getByRole('button', { name: 'Play', exact: true }).click();
    await setFrameLength(page, 1000 / 60);
    await watch(page, 10);
    const seen = await ratios(page);
    expect(seen.at(-1)).toBe(1);
    expect(seen, 'never goes back up').toEqual([...seen].sort((a, b) => b - a));
  });
}

test('a hitch, a pause and a hidden tab do not cost any pixels', async ({ page }) => {
  await open(page, 1000 / 60);
  await watch(page, 12);
  await setFrameLength(page, 900);
  await watch(page, 1);
  await setFrameLength(page, 1000 / 60);
  await watch(page, 12);

  // While paused, pictures only follow the hand of the visitor.
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await setFrameLength(page, 200);
  const slider = page.getByRole('slider', { name: 'Timeline' });
  for (let step = 1; step <= 24; step += 1) await slider.fill(String(step / 2));
  await setFrameLength(page, 1000 / 60);
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await watch(page, 6);

  // A hidden tab may get a frame now and then.
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await setFrameLength(page, 1000);
  await watch(page, 24);
  await setFrameLength(page, 1000 / 60);
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden');
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await watch(page, 12);
  expect(await ratios(page)).toHaveLength(1);
});
