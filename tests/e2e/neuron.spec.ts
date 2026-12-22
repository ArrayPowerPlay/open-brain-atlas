/**
 * End-to-end tests for the neuron scenes: playing, slow motion, dragging the timeline and moving between scenes.
 */
import { expect, test, type Page } from '@playwright/test';
import { neuronScenes } from '../../src/data/neuron/index.ts';
import { MAX_FRAME_SECONDS } from '../../src/features/neuron/clock/clock.ts';

const timeline = (page: Page) => page.getByRole('slider', { name: 'Timeline' });
const speed = (page: Page) => page.getByRole('slider', { name: 'Speed' });

/** Returns the current moment of the scene in seconds. */
const now = async (page: Page) => Number(await timeline(page).inputValue());

/** Waits until the scene has reached a moment. */
const reach = (page: Page, time: number) => expect.poll(() => now(page)).toBeGreaterThan(time);

/** Opens the tab and returns the address of every scene. Waits for the list first: reading an empty list would test nothing. */
async function sceneAddresses(page: Page): Promise<string[]> {
  await page.goto('./#/neuron');
  const links = page.getByRole('navigation', { name: 'Scenes' }).getByRole('link');
  await expect(links).toHaveCount(neuronScenes.length);
  return links.evaluateAll((all) => all.map((link) => link.getAttribute('href')!));
}

test('a scene plays by itself, stands still while paused, and starts over on request', async ({ page }) => {
  await page.goto('./#/neuron');
  await reach(page, 0.5);
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  const paused = await now(page);
  await page.waitForTimeout(400);
  expect(await now(page)).toBe(paused);

  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await reach(page, paused + 0.3);
  await timeline(page).fill('20');
  await page.getByRole('button', { name: 'Play from the start' }).click();
  expect(await now(page)).toBeLessThan(5);
  await reach(page, 0.3);
});

test('changing the speed while playing neither jumps nor restarts', async ({ page }) => {
  await page.goto('./#/neuron/action-potential');
  await timeline(page).fill('10');
  // Read the moment right before and right after the change, inside the page, so that no time is lost in between.
  const [before, after] = await page.evaluate(() => {
    const [time, rate] = document.querySelectorAll<HTMLInputElement>('input[type=range]');
    const first = Number(time!.value);
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(rate, '0.1');
    rate!.dispatchEvent(new Event('input', { bubbles: true }));
    return [first, Number(time!.value)];
  });
  expect(before).toBeGreaterThanOrEqual(10);
  expect(after).toBeCloseTo(before, 5);
  await expect(speed(page)).toHaveAttribute('aria-valuetext', '0.1×');

  const slowStart = await now(page);
  await page.waitForTimeout(1500);
  const slowAdvance = (await now(page)) - slowStart;
  expect(slowAdvance).toBeGreaterThan(0.02);
  expect(slowAdvance).toBeLessThan(0.8);
});

test('a slow device shows fewer frames, but the scene still takes its normal time', async ({ page }) => {
  await page.goto('./#/neuron');
  await expect(timeline(page)).toBeVisible();
  const { played, frames } = await page.evaluate(async () => {
    const slider = document.querySelector<HTMLInputElement>('input[type=range]')!;
    /** Keeps the page busy, so that it reaches only about three frames per second. */
    const stall = () => {
      const end = performance.now() + 300;
      while (performance.now() < end);
    };
    /** Waits for the next frame and returns its time, the same one that the animation gets. */
    const nextFrame = () => new Promise<number>(requestAnimationFrame);
    let previous = await nextFrame();
    const start = Number(slider.value);
    const lengths: number[] = [];
    for (let frame = 0; frame < 10; frame += 1) {
      stall();
      const time = await nextFrame();
      lengths.push((time - previous) / 1000);
      previous = time;
    }
    return { played: Number(slider.value) - start, frames: lengths };
  });
  // A busy test machine can add a pause of its own. Beyond the clock's limit such a frame counts as a hidden tab.
  const passed = frames.reduce((sum, length) => sum + Math.min(length, MAX_FRAME_SECONDS), 0);
  expect(passed).toBeGreaterThan(2.9);
  expect(played / passed).toBeGreaterThan(0.95);
});

test('the space bar pauses the picture and does not scroll the page', async ({ page }) => {
  await page.goto('./#/neuron');
  await page.getByRole('button', { name: /^Pause the animation/ }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('links and the back button move between scenes, keeping the speed', async ({ page }) => {
  await page.goto('./#/neuron');
  await speed(page).fill('0.5');
  await page.getByRole('link', { name: /^Next/ }).click();
  await expect(page).toHaveURL(/#\/neuron\/action-potential$/);
  await expect(page.getByRole('heading', { level: 2, name: 'Action potential' })).toBeFocused();
  expect(await now(page)).toBeLessThan(5);
  await expect(speed(page)).toHaveValue('0.5');

  await page.getByRole('navigation', { name: 'Scenes' }).getByRole('link', { name: /synapse/i }).click();
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Crossing a synapse');
  await page.goBack();
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Action potential');
  await page.goBack();
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Parts of a neuron');
});

test('switching the language keeps the scene, the moment and the pause', async ({ page }) => {
  await page.goto('./#/neuron/synapse');
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await timeline(page).fill('12');
  await expect(page.getByRole('heading', { level: 3, name: 'Vesicles release' })).toBeVisible();
  await page.getByRole('button', { name: 'Switch to Vietnamese' }).click();
  await expect(page.getByRole('heading', { level: 3, name: 'Các túi thả chất dẫn truyền' })).toBeVisible();
  await expect(page.getByRole('slider', { name: 'Tiến trình' })).toHaveValue('12');
  await expect(page.getByRole('button', { name: 'Phát', exact: true })).toBeVisible();
});

test('every scene fits the screen and stops at its end', async ({ page }) => {
  for (const address of await sceneAddresses(page)) {
    await page.goto(`./${address}`);
    const scene = neuronScenes.find(({ id }) => address.endsWith(id))!;
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(scene.title.en);
    const end = Number(await timeline(page).getAttribute('max'));
    await timeline(page).fill(String(end - 0.2));
    await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
    expect(await now(page)).toBeCloseTo(end, 1);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `${address}`).toBeLessThanOrEqual(0);
  }
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('picture, controls and the start of the explanation are visible without scrolling', async ({ page }) => {
    for (const address of await sceneAddresses(page)) {
      await page.goto(`./${address}`);
      const scene = neuronScenes.find(({ id }) => address.endsWith(id))!;
      await expect(page.getByRole('heading', { level: 2 })).toHaveText(scene.title.en);
      const picture = (await page.getByRole('button', { name: /the animation/ }).boundingBox())!;
      const play = (await page.getByRole('button', { name: /^(Play|Pause)$/ }).boundingBox())!;
      const rate = (await speed(page).boundingBox())!;
      const title = (await page.getByRole('heading', { level: 3 }).first().boundingBox())!;
      const tabs = (await page.getByRole('navigation', { name: 'Main' }).boundingBox())!;
      // The first line of the text is as tall as the title and follows right below it.
      const firstLine = title.y + title.height * 2;
      const order = [picture.y, picture.y + picture.height, play.y, rate.y, title.y, firstLine, tabs.y];
      expect(order, `${address}`).toEqual([...order].sort((a, b) => a - b));
      expect(picture.height, `${address}`).toBeGreaterThan(300);
    }
  });
});
