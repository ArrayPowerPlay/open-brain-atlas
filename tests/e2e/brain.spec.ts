/**
 * End-to-end tests for the 3D brain page, using the real model in the real browser.
 */
import { expect, test, type Page } from '@playwright/test';
import { largestDifference } from './support/pixels.ts';
import { waitForStillScene } from './support/scene.ts';

test.describe.configure({ timeout: 90_000 });

const panel = (page: Page) => page.getByRole('complementary');
const title = (page: Page) => panel(page).getByRole('heading', { level: 2 });
const search = (page: Page) => page.getByRole('combobox', { name: 'Search regions' });

/** Opens an address and waits until the brain is drawn and at rest. */
async function open(page: Page, hash = '#/') {
  await page.goto(`./${hash}`);
  await waitForStillScene(page);
}

/** Returns a point on the page that lies on the brain: the middle of the free part of the stage. */
async function pointOnBrain(page: Page) {
  const box = await page.getByRole('main').boundingBox();
  if (!box) throw new Error('The page has no main area');
  return { x: box.x + box.width / 2, y: box.y + box.height * 0.45 };
}

/** Clicks with a mouse, or taps on a touch screen. */
async function press(page: Page, point: { x: number; y: number }, isMobile: boolean) {
  if (isMobile) await page.touchscreen.tap(point.x, point.y);
  else await page.mouse.click(point.x, point.y);
}

test('pressing the brain opens the region under the pointer, and dragging only turns it', async ({ page, isMobile }) => {
  await open(page);
  const point = await pointOnBrain(page);
  const before = await page.locator('canvas').screenshot();

  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await page.mouse.move(point.x + 120, point.y + 10, { steps: 4 });
  await page.mouse.up();
  await waitForStillScene(page);
  await expect(page).toHaveURL(/#\/$/);
  await expect(panel(page)).toHaveCount(0);
  expect(await largestDifference(page, await page.locator('canvas').screenshot(), before)).toBeGreaterThan(50);

  await press(page, point, isMobile);
  await expect(page).toHaveURL(/#\/region\/[a-z-]+$/);
  await expect(title(page)).toBeVisible();
  const id = page.url().split('/').at(-1) ?? '';
  await expect(title(page)).toHaveText(new RegExp(id.replaceAll('-', ' '), 'i'));
});

test('pointing at a region shows its name, and that region opens on a click', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Touch screens have no pointer to hover with');
  await open(page);
  const point = await pointOnBrain(page);
  const label = page.getByTestId('hover-label');
  await page.mouse.move(point.x, point.y);
  await expect(label).not.toBeEmpty();
  const name = (await label.textContent()) ?? '';
  await page.mouse.click(point.x, point.y);
  await expect(title(page)).toHaveText(name);

  // The empty corner of the stage belongs to no region.
  await page.mouse.move(12, 700);
  await expect(label).toBeEmpty();
});

test('peeled layers no longer react, and a hidden region comes back when it is opened', async ({ page, isMobile }) => {
  await open(page);
  // On phones the open sheet hides the slider, but it still tells which layers are drawn.
  const slider = page.getByRole('slider', { name: 'Peel layers', includeHidden: true });
  await slider.press('ArrowRight');
  await expect(slider).toHaveAttribute('aria-valuetext', 'White matter');
  await waitForStillScene(page);
  // White matter is in front now. It cannot be opened, and it hides what lies behind it.
  await press(page, await pointOnBrain(page), isMobile);
  await page.waitForTimeout(500);
  await expect(page).toHaveURL(/#\/$/);

  await slider.press('ArrowRight');
  await waitForStillScene(page);
  await press(page, await pointOnBrain(page), isMobile);
  await expect(page).toHaveURL(/#\/region\/(corpus-callosum|thalamus|basal-ganglia|ventricles|hippocampus|amygdala)$/);

  await page.goto('./#/region/motor-cortex');
  await expect(title(page)).toHaveText('Motor cortex');
  await expect(slider).toHaveAttribute('aria-valuetext', 'Cortex');
});

test('search works without accents and with the keyboard only', async ({ page }) => {
  await open(page);
  await search(page).focus();
  await page.keyboard.type('hoi hai ma');
  await expect(page.getByRole('option')).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#\/region\/hippocampus$/);
  await expect(title(page)).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/#\/$/);
  await expect(panel(page)).toHaveCount(0);
  await expect(search(page)).toBeFocused();
});

test('an address opens its region directly, and back and forward follow the visits', async ({ page }) => {
  await open(page, '#/region/insula');
  await expect(title(page)).toHaveText('Insula');
  await expect(page).toHaveTitle('Insula · Open Brain Atlas');

  await search(page).fill('motor');
  await page.keyboard.press('Enter');
  await expect(title(page)).toHaveText('Motor cortex');
  await panel(page).getByRole('link', { name: 'Frontal lobe' }).click();
  await expect(title(page)).toHaveText('Frontal lobe');
  await page.goBack();
  await expect(title(page)).toHaveText('Motor cortex');
  await page.goBack();
  await expect(title(page)).toHaveText('Insula');
  await page.goForward();
  await expect(title(page)).toHaveText('Motor cortex');
  await panel(page).getByRole('button', { name: 'Close' }).click();
  await expect(page).toHaveURL(/#\/$/);
  await expect(page).toHaveTitle('3D brain · Open Brain Atlas');
});

test('an unknown region explains itself and shows the whole brain', async ({ page }) => {
  await open(page, '#/region/left-brain');
  await expect(page.getByText('That region isn’t in this atlas.')).toBeVisible();
  await expect(page).toHaveURL(/#\/$/);
  await expect(panel(page)).toHaveCount(0);
});

test('the list reaches every region with the keyboard', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Show all regions' }).press('Enter');
  const list = page.getByRole('region', { name: 'All regions' });
  await expect(list.getByRole('link')).toHaveCount(20);
  await page.keyboard.press('Tab');
  await expect(list.getByRole('link').first()).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(title(page)).toHaveText('Prefrontal cortex');
  await expect(title(page)).toBeFocused();
});

test('the open panel leaves the brain in view, and the sheet on phones can be pulled up and closed', async ({ page, isMobile }) => {
  await open(page, '#/region/cerebellum');
  const box = await panel(page).boundingBox();
  const stage = await page.getByRole('main').boundingBox();
  if (!box || !stage) throw new Error('Missing panel or stage');
  if (!isMobile) {
    expect(box.x).toBeGreaterThan(stage.width * 0.6);
    return;
  }
  expect(box.height).toBeLessThan(stage.height * 0.55);

  const handle = page.getByRole('button', { name: 'Show more of this panel' });
  const grip = await handle.boundingBox();
  if (!grip) throw new Error('The sheet has no handle');
  /** Drags the handle up or down once the sheet stands still, starting some way below the top of the sheet. */
  const drag = async (distance: number, below = 10) => {
    await panel(page).evaluate((sheet) => Promise.all(sheet.getAnimations().map((animation) => animation.finished)));
    const current = await panel(page).boundingBox();
    const y = (current?.y ?? 0) + below;
    await page.mouse.move(grip.x + grip.width / 2, y);
    await page.mouse.down();
    await page.mouse.move(grip.x + grip.width / 2, y + distance, { steps: 4 });
    await page.mouse.up();
  };
  await drag(-150);
  await expect(panel(page)).toHaveAttribute('data-expanded', 'true');
  await expect(async () => expect((await panel(page).boundingBox())?.height).toBeGreaterThan(stage.height * 0.85)).toPass();
  // A finger rarely hits the thin bar itself: the area just below it must work as well.
  await drag(150, 36);
  await expect(panel(page)).toHaveAttribute('data-expanded', 'false');
  // Back at exactly its first height, so the handle no longer moves when the next drag starts.
  await expect(async () => expect((await panel(page).boundingBox())?.height).toBeCloseTo(box.height, 0)).toPass();
  await drag(150);
  await expect(panel(page)).toHaveCount(0);
});

test('the hint disappears after the first touch and does not come back', async ({ page }) => {
  await open(page);
  const hint = page.getByText('Drag to rotate');
  await expect(hint).toBeVisible();
  const { x, y } = await pointOnBrain(page);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 60, y);
  await page.mouse.up();
  await expect(hint).toHaveCount(0);
  await page.reload();
  await waitForStillScene(page);
  await expect(hint).toHaveCount(0);
});

test('the zoom buttons change the picture, and the camera returns to the first view', async ({ page }) => {
  await open(page);
  const canvas = page.locator('canvas');
  const first = await canvas.screenshot();
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await waitForStillScene(page);
  expect(await largestDifference(page, await canvas.screenshot(), first)).toBeGreaterThan(50);
  await page.getByRole('button', { name: 'Back to the first view' }).click();
  // Away from the buttons, so that no hover colour differs from the first picture.
  await page.mouse.move(5, 5);
  await waitForStillScene(page);
  // Up to 2 of 255 is the browser's own noise in the background gradient, not a different view.
  await expect(async () => {
    expect(await largestDifference(page, await canvas.screenshot(), first)).toBeLessThanOrEqual(2);
  }).toPass({ timeout: 20_000 });
});

test('nothing is requested from another site', async ({ page }) => {
  const foreign: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol.startsWith('http') && url.hostname !== '127.0.0.1') foreign.push(request.url());
  });
  await open(page, '#/region/thalamus');
  expect(foreign).toEqual([]);
});

test('without WebGL the page explains why, and search, list and panel still work', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'The 3D brain can’t be shown here' })).toBeVisible();
  await expect(page.locator('canvas')).toHaveCount(0);
  await search(page).fill('pons');
  await page.keyboard.press('Enter');
  await expect(title(page)).toHaveText('Pons');
});

for (const language of ['en-US', 'vi-VN']) {
  test.describe(`a 320px wide screen in ${language}`, () => {
    test.use({ locale: language, viewport: { width: 320, height: 600 } });
    test('keeps the panel inside the screen', async ({ page }) => {
      await open(page, '#/region/somatosensory-cortex');
      await expect(panel(page)).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
      const close = await panel(page).getByRole('button', { name: /^(Close|Đóng)$/ }).boundingBox();
      expect((close?.x ?? 0) + (close?.width ?? 0)).toBeLessThanOrEqual(320);
      expect(close?.width).toBeGreaterThanOrEqual(44);
    });
  });
}
