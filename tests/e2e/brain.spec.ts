/**
 * End-to-end tests for the 3D brain page, using the real model in the real browser.
 */
import { expect, test, type Locator, type Page } from '@playwright/test';
import { largestDifference, measureBrain, measureGrid, measureSolidity, readPixelStats } from './support/pixels.ts';
import { LOW_SCREENS, overlap, waitForStillScene } from './support/scene.ts';

test.describe.configure({ timeout: 90_000 });

const panel = (page: Page) => page.getByRole('complementary');
const title = (page: Page) => panel(page).getByRole('heading', { level: 2 });
const search = (page: Page) => page.getByRole('combobox', { name: 'Search regions' });

/** Opens an address and waits until the brain is drawn and at rest. */
async function open(page: Page, hash = '#/') {
  await page.goto(`./${hash}`);
  await waitForStillScene(page);
}

/**
 * Shows the brain in the colours of its regions instead of glowing, as after turning the glowing mode off. For tests that
 * measure the picture: only this one comes to rest, and only this one is solid.
 */
async function showColours(page: Page) {
  await page.addInitScript(() => localStorage.setItem('oba-brain-glow', 'off'));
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
  await showColours(page);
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
  // A part of a lobe has a second line that names the lobe.
  const name = await label.locator('span').evaluate((element) => element.firstChild?.textContent ?? '');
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

test('the first visit shows the glowing brain, and its signals keep running', async ({ page }) => {
  await open(page);
  const canvas = page.locator('canvas');
  await expect(page.getByRole('button', { name: 'Glowing brain' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('The signal paths are an illustration')).toBeInViewport({ ratio: 1 });
  const first = await canvas.screenshot();
  await expect(async () => {
    expect(await largestDifference(page, await canvas.screenshot(), first)).toBeGreaterThan(50);
  }).toPass();
});

test('turned off, the brain shows its colours, comes to rest, and stays like that on the next visit', async ({ page }) => {
  const canvas = page.locator('canvas');
  const toggle = page.getByRole('button', { name: 'Glowing brain' });
  await open(page);
  const glowing = await canvas.screenshot();
  await toggle.click();
  await expect(page.getByText('The signal paths are an illustration')).toHaveCount(0);
  await waitForStillScene(page);
  // A picture that only changes when something happens.
  const rest = await canvas.screenshot();
  expect(await largestDifference(page, rest, glowing)).toBeGreaterThan(50);
  await page.waitForTimeout(1000);
  expect(await largestDifference(page, await canvas.screenshot(), rest)).toBeLessThanOrEqual(2);

  await page.reload();
  await waitForStillScene(page);
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await toggle.click();
  await expect(page.getByText('The signal paths are an illustration')).toBeVisible();
});

/** Windows of a computer, of a phone held sideways and of a phone held upright: width and height. */
const GLOW_SCREENS = [[1440, 900], [1024, 600], [844, 390], [390, 844]] as const;

for (const language of ['en-US', 'vi-VN']) {
  for (const [width, height] of GLOW_SCREENS) {
    test.describe(`the glow button in ${language} in a window of ${width} by ${height}`, () => {
      test.use({ locale: language, viewport: { width, height } });
      test.beforeEach(({ isMobile }) => {
        test.skip(isMobile !== (width < 1000), 'The size is set here, so one project is enough');
      });
      const toggle = (page: Page) => page.getByRole('button', { name: /^(Glowing brain|Não phát sáng)$/ });
      const note = (page: Page) => page.getByText(/^(The signal paths are|Đường tín hiệu chỉ để)/);

      /** Returns the place of an element, which must be there. */
      const place = async (element: Locator) => {
        const box = await element.boundingBox();
        if (!box) throw new Error('An element is missing');
        return box;
      };

      test('lies below the search box, in line with it and clear of everything else', async ({ page }) => {
        // An unknown address, so that the notice shows as well. It hides the hint, which is checked once it is gone.
        await page.goto('./#/region/nowhere');
        const notice = page.getByText(/^(That region isn’t in|Trang này không có vùng)/);
        await expect(notice).toBeVisible();
        const message = await place(notice);
        await waitForStillScene(page);
        await expect(page.getByText(/^(Drag to rotate|Kéo để xoay)/)).toBeVisible();

        const bar = await place(page.getByRole('combobox').locator('xpath=ancestor::div[2]'));
        const button = await place(toggle(page));
        const remark = await place(note(page));
        expect(Math.abs(button.x - bar.x)).toBeLessThanOrEqual(1);
        expect(Math.abs(remark.x - bar.x)).toBeLessThanOrEqual(1);
        expect(button.y - bar.y - bar.height).toBeGreaterThanOrEqual(8);
        expect(button.y - bar.y - bar.height).toBeLessThanOrEqual(16);
        expect(remark.y).toBeGreaterThanOrEqual(button.y + button.height);
        await expect(note(page)).toHaveCSS('text-align', /start|left/);

        const others = {
          notice: message,
          hint: await place(page.getByText(/^(Drag to rotate|Kéo để xoay)/)),
          slider: await place(page.getByRole('slider').locator('xpath=ancestor::div[1]')),
          zoom: await place(page.getByRole('button', { name: /^(Zoom in|Phóng to)$/ }).locator('xpath=..')),
          information: await place(page.getByRole('button', { name: /^(About the model|Về mô hình)/ })),
        };
        for (const [name, other] of Object.entries(others)) {
          for (const own of [button, remark]) {
            const shared = overlap(own, other);
            expect(Math.min(shared.width, shared.height), name).toBe(0);
          }
        }
      });

      test('covers no part of the brain, and stays in place beside an open panel', async ({ page }) => {
        await open(page);
        const boxes = [await place(toggle(page)), await place(note(page))];
        await toggle(page).click(); // Only the solid brain can be measured.
        /** Expects nothing but ground, or the soft shadow of the brain, where button and remark lie. */
        const expectNoBrain = async (when: string) => {
          await waitForStillScene(page);
          await toggle(page).evaluate((element) => (element.style.opacity = '0'));
          for (const clip of boxes) {
            expect(await measureSolidity(page, clip), when).toBeLessThan(0.3);
          }
          await toggle(page).evaluate((element) => (element.style.opacity = ''));
        };
        await expectNoBrain('whole brain');
        await page.goto('./#/region/cerebellum');
        await expect(title(page)).toBeVisible();
        if (width < 1000) {
          // Small screens give the room to the panel.
          await expect(toggle(page)).toBeHidden();
          return;
        }
        await expect(async () => expect(await place(toggle(page))).toEqual(boxes[0])).toPass();
        await expectNoBrain('open panel');
      });

      test('disappears behind the list and the search results', async ({ page }) => {
        await open(page);
        const own = [await place(toggle(page)), await place(note(page))];
        /** Expects the finder to be what a press on the middle or the left end of button and remark reaches. */
        const expectCovered = async () => {
          for (const { x, y, width: across, height: down } of own) {
            for (const part of [0.1, 0.5]) {
              const covered = await page.evaluate(
                ([left, top]) => !!document.elementFromPoint(left, top)?.closest('section, [role="listbox"]'),
                [x + across * part, y + down / 2] as const,
              );
              expect(covered).toBe(true);
            }
          }
        };
        await page.getByRole('button', { name: /^(Show all regions|Mở danh sách vùng)$/ }).click();
        await expectCovered();
        await page.keyboard.press('Enter'); // Closes the list again.
        await page.getByRole('combobox').fill('a');
        await expect(page.getByRole('listbox')).toBeVisible();
        await expectCovered();
        // One short result, or none, does not reach below the remark and must not cut through it.
        for (const words of ['pons', 'xyzxyz']) {
          await page.getByRole('combobox').fill(words);
          await expect(note(page)).toBeHidden();
        }
        await page.getByRole('combobox').fill('');
        await expect(toggle(page)).toBeVisible();
      });
    });
  }
}

test('without the glowing mode, regions can be pointed at, opened and peeled as well', async ({ page, isMobile }) => {
  await showColours(page);
  await open(page);
  const point = await pointOnBrain(page);
  const label = page.getByTestId('hover-label');
  let name = /./;
  if (!isMobile) {
    await page.mouse.move(point.x, point.y);
    await expect(label).not.toBeEmpty();
    name = new RegExp(`^${await label.locator('span').evaluate((element) => element.firstChild?.textContent ?? '')}$`);
  }
  await press(page, point, isMobile);
  await expect(title(page)).toHaveText(name);
  await page.keyboard.press('Escape');
  await expect(panel(page)).toHaveCount(0);

  const slider = page.getByRole('slider', { name: 'Peel layers' });
  await slider.press('ArrowRight');
  await slider.press('ArrowRight');
  await waitForStillScene(page);
  await press(page, point, isMobile);
  await expect(page).toHaveURL(/#\/region\/(corpus-callosum|thalamus|basal-ganglia|ventricles|hippocampus|amygdala)$/);
});

test('without a graphics card, the brain starts with the lightest picture', async ({ page }) => {
  await page.goto('./');
  // Never anything else, not even before the first frame.
  const quality = await page.waitForFunction(() => document.querySelector<HTMLElement>('[data-quality]')?.dataset.quality);
  expect(await quality.jsonValue()).toBe('light');
});

/** Returns a list that fills with the names of the model files the page asks for. */
function watchModels(page: Page): string[] {
  const files: string[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith('.glb')) files.push(request.url().split('/').at(-1) ?? '');
  });
  return files;
}

/**
 * Makes the page start with the best picture on a device that turns out to be slow. The tests draw in software, which is
 * always slow; under the name of a real card that is only found out by measuring.
 */
async function pretendStrong(page: Page) {
  await page.addInitScript(() => {
    // A strong device on paper, wherever the test runs: a phone with few cores would start with the lightest picture.
    Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 });
    Object.defineProperty(navigator, 'deviceMemory', { get: () => 8 });
    const getParameter = Object.getOwnPropertyDescriptor(WebGL2RenderingContext.prototype, 'getParameter')?.value as (key: number) => unknown;
    WebGL2RenderingContext.prototype.getParameter = function (key: number) {
      const value = getParameter.call(this, key);
      return typeof value === 'string' && value.includes('SwiftShader') ? 'ANGLE (Intel, Intel(R) UHD Graphics, OpenGL 4.6)' : value;
    };
    // Every quality that the page shows, from the first one on.
    const seen: string[] = [];
    Object.assign(window, { seenQualities: seen });
    new MutationObserver(() => {
      const now = document.querySelector<HTMLElement>('[data-quality]')?.dataset.quality;
      if (now && now !== seen.at(-1)) seen.push(now);
    }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-quality'] });
  });
}

/** Hides the touch screen from the first guess, which would never give a phone the best picture to start with. */
async function pretendMouse(page: Page) {
  await page.addInitScript(() => {
    const ask = window.matchMedia.bind(window);
    window.matchMedia = (query) => ask(query === '(pointer: coarse)' ? 'not all' : query);
  });
}

test('a weak device downloads only the lighter model', async ({ page }) => {
  const models = watchModels(page);
  await open(page);
  await expect(page.locator('[data-model]')).toHaveAttribute('data-model', 'models/brain-medium.glb');
  expect(models).toEqual(['brain-medium.glb']);
});

test('the best picture has every fold and downloads nothing else', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('oba-brain-quality', 'full'));
  const models = watchModels(page);
  await open(page);
  await expect(page.locator('[data-model]')).toHaveAttribute('data-model', 'models/brain.glb');
  expect(models).toEqual(['brain.glb']);
});

test('a slow device changes to the lighter model without losing the picture, the region or the view', async ({ page, isMobile }) => {
  // Everything here is slow on purpose, and the first model takes the longest to draw in software.
  test.setTimeout(240_000);
  await pretendStrong(page);
  await pretendMouse(page);
  const models = watchModels(page);
  // Held back until the picture with the first model has been taken.
  let release = () => undefined as void;
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/brain-medium.glb', async (route) => {
    await held;
    await route.continue();
  });
  await page.goto('./#/region/motor-cortex');
  const frame = page.locator('[data-model]');
  await expect(frame).toHaveAttribute('data-quality', 'balanced', { timeout: 80_000 });
  await waitForStillScene(page);
  await expect(frame).toHaveAttribute('data-model', 'models/brain.glb');
  await page.waitForTimeout(1500);
  // Waiting for the file is no reason to lower the quality any further.
  await expect(frame).toHaveAttribute('data-quality', 'balanced');
  const before = await measureBrain(page);
  // From now on, any moment without a picture leaves a trace.
  await page.evaluate(() => {
    const seen: string[] = [];
    Object.assign(window, { seenScenes: seen });
    const look = () => {
      const canvas = document.querySelector('canvas');
      const ready = canvas?.closest<HTMLElement>('[data-ready]')?.dataset.ready;
      const state = document.querySelector<HTMLElement>('[data-scene]')?.dataset.scene ?? 'none';
      seen.push(canvas ? `${ready} ${state}` : 'no canvas');
      requestAnimationFrame(look);
    };
    look();
  });
  release();
  await expect(frame).toHaveAttribute('data-model', 'models/brain-medium.glb', { timeout: 60_000 });
  await waitForStillScene(page);
  const seen = await page.evaluate(() => [...new Set((window as unknown as { seenScenes: string[] }).seenScenes)]);
  expect(seen.filter((state) => !/^true (still|moving)$/.test(state))).toEqual([]);
  await expect(title(page)).toHaveText('Motor cortex');
  const after = await measureBrain(page);
  for (const edge of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(after[edge] - before[edge]), edge).toBeLessThan(8);
  expect(models).toEqual(['brain.glb', 'brain-medium.glb']);
  // The new shapes can be pressed like the old ones.
  await page.keyboard.press('Escape');
  await expect(panel(page)).toHaveCount(0);
  await waitForStillScene(page);
  await press(page, await pointOnBrain(page), isMobile);
  await expect(title(page)).toBeVisible();
});

test('a slow device keeps the first model when the lighter one cannot be loaded', async ({ page, isMobile }) => {
  test.setTimeout(180_000);
  await pretendStrong(page);
  await pretendMouse(page);
  await page.route('**/brain-medium.glb', (route) => route.abort());
  await page.goto('./');
  const frame = page.locator('[data-model]');
  // Without that file, the other savings are all that is left.
  await expect(frame).toHaveAttribute('data-quality', 'light', { timeout: 80_000 });
  await expect(frame).toHaveAttribute('data-model', 'models/brain.glb');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await waitForStillScene(page);
  await press(page, await pointOnBrain(page), isMobile);
  await expect(title(page)).toBeVisible();
});

test('a device that draws slowly gets a lighter picture', async ({ page }) => {
  // The glowing brain draws all the time, so there is enough to measure.
  await pretendStrong(page);
  await page.goto('./');
  await expect(page.locator('[data-quality]')).toHaveAttribute('data-quality', 'light', { timeout: 80_000 });
  const seen = await page.evaluate(() => (window as unknown as { seenQualities: string[] }).seenQualities);
  expect(seen.length, `went through ${seen.join(', ')}`).toBeGreaterThan(1);
});

test('a slow device remembers its lowered quality across reload and skips brain.glb', async ({ page }) => {
  test.setTimeout(180_000);
  await pretendStrong(page);
  await pretendMouse(page);
  await page.goto('./');
  await expect(page.locator('[data-quality]')).toHaveAttribute('data-quality', 'light', { timeout: 80_000 });

  const models = watchModels(page);
  await page.reload();
  // The page names its model before it asks for the file, so wait for the finished picture before looking at the downloads.
  await waitForStillScene(page);
  const frame = page.locator('[data-model]');
  await expect(frame).toHaveAttribute('data-quality', 'light');
  await expect(frame).toHaveAttribute('data-model', 'models/brain-medium.glb');
  const seen = await page.evaluate(() => (window as unknown as { seenQualities: string[] }).seenQualities);
  expect(seen[0], `started at ${seen.join(', ')}`).toBe('light');
  expect(models).toEqual(['brain-medium.glb']);
});

test('the moist surface shows no fine grid', async ({ page }) => {
  // Only the better pictures have moist reflections.
  await page.addInitScript(() => localStorage.setItem('oba-brain-quality', 'full'));
  await showColours(page);
  await open(page);
  expect(await measureGrid(page, await page.locator('canvas').screenshot())).toBeLessThan(1.04);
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

test('search also finds regions by what they do, and says why', async ({ page }) => {
  await open(page);
  for (const query of ['memory', 'tri nho']) {
    await search(page).fill(query);
    await expect(page.getByRole('option', { name: /^Hippocampus/ })).toContainText('new memories of events and facts');
    await expect(page.getByRole('option').first()).toContainText('Hippocampus');
  }
  await search(page).fill('broca');
  await expect(page.getByRole('option').first()).toHaveText('Prefrontal cortex');
  await search(page).fill('motor');
  await expect(page.getByRole('option').first()).toHaveText('Motor cortex');
  await expect(page.getByRole('option', { name: /^Thalamus/ })).toContainText('motor areas');
  await search(page).fill('breathing');
  await page.getByRole('option', { name: /^Medulla/ }).click();
  await expect(page).toHaveURL(/#\/region\/medulla$/);
});

for (const locale of ['en-US', 'vi-VN']) {
  test.describe(`the search box in ${locale}`, () => {
    test.use({ locale });
    test('shows its whole hint on small screens', async ({ page, isMobile }) => {
      test.skip(!isMobile, 'The sizes are set here, so one project is enough');
      await page.goto('./');
      for (const [width, height] of [[740, 360], [568, 320], [844, 390], [320, 568]] as const) {
        await page.setViewportSize({ width, height });
        await page.evaluate(() => document.fonts.ready);
        const spare = await page.getByRole('combobox').evaluate((element) => {
          const input = element as HTMLInputElement;
          const style = getComputedStyle(input);
          const context = document.createElement('canvas').getContext('2d');
          if (!context) throw new Error('2D canvas is not available');
          context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
          return input.getBoundingClientRect().width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - context.measureText(input.placeholder).width;
        });
        expect(spare, `${width} by ${height}`).toBeGreaterThanOrEqual(1);
      }
    });
  });
}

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

test('a region leads to its lessons without opening "Learn more", and back returns to that region', async ({ page }) => {
  await open(page, '#/region/hippocampus');
  const lessons = panel(page).getByRole('region', { name: 'Lessons with this region' });
  await expect(lessons.getByRole('link')).toHaveCount(3);
  for (const link of await lessons.getByRole('link').all()) {
    expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  }
  await lessons.getByRole('link', { name: 'How a memory forms' }).click();
  await expect(page).toHaveURL(/#\/lessons\/memory-formation$/);
  await expect(page.getByRole('heading', { name: 'How a memory forms' }).first()).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/#\/region\/hippocampus$/);
  await expect(title(page)).toHaveText('Hippocampus');

  // The same with the keyboard alone, from a region that one lesson talks about.
  await open(page, '#/region/insula');
  const only = lessons.getByRole('link');
  await expect(only).toHaveText(['Touch and pain']);
  await panel(page).getByRole('button', { name: 'Learn more' }).focus();
  await page.keyboard.press('Shift+Tab');
  await expect(only).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#\/lessons\/touch-pain$/);
  await page.goBack();
  await expect(title(page)).toHaveText('Insula');

  // No lesson talks about the ventricles.
  await open(page, '#/region/ventricles');
  await expect(title(page)).toHaveText('Ventricles');
  await expect(lessons).toHaveCount(0);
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
  await showColours(page);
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

test('the whole brain stays in view beside the panel of a region', async ({ page, isMobile }) => {
  await showColours(page);
  for (const region of ['medulla', 'pons', 'hippocampus', 'cerebellum']) {
    await open(page, `#/region/${region}`);
    await expect(title(page)).toBeVisible();
    await waitForStillScene(page);
    const stage = await page.getByRole('main').boundingBox();
    const beside = await panel(page).boundingBox();
    const search = await page.getByRole('combobox').boundingBox();
    if (!stage || !beside || !search) throw new Error('Missing stage, panel or search box');
    // Just below the header; on phones just below the search box, which spans the whole width.
    const strip = isMobile
      ? { x: 0, y: search.y + search.height + 16, width: stage.width, height: 4 }
      : { x: search.x + search.width + 90, y: stage.y + 4, width: beside.x - search.x - search.width - 110, height: 10 };
    const stats = await readPixelStats(page, await page.screenshot({ clip: strip }));
    expect(stats.distinctColours, region).toBeLessThanOrEqual(3);
  }
});

for (const [width, height] of [[1024, 600], [1366, 650]] as const) {
  test(`the hint keeps clear of the brain in a window of ${width} by ${height}`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'The size is set here, so one project is enough');
    await page.setViewportSize({ width, height });
    await showColours(page);
    await open(page);
    const hint = page.getByText('Drag to rotate');
    const clip = await hint.boundingBox();
    if (!clip) throw new Error('There is no hint');
    // Only the soft shadow of the brain may reach this far.
    expect(await measureSolidity(page, clip)).toBeLessThan(0.3);
  });
}

test('the controls stay readable in front of an enlarged brain', async ({ page }) => {
  await showColours(page);
  await open(page);
  for (let step = 0; step < 4; step += 1) await page.getByRole('button', { name: 'Zoom in' }).click();
  await waitForStillScene(page);
  for (const control of [page.getByText('Peel layers:'), page.getByRole('button', { name: 'About the model' })]) {
    const box = await control.boundingBox();
    if (!box) throw new Error('A control is missing');
    // The plain surface alone, without its words and rounded corners. The folds of a brain behind it would add many colours.
    await control.evaluate((element) => {
      for (const part of [element, ...element.querySelectorAll<HTMLElement>('*')]) Object.assign((part as HTMLElement).style, { color: 'transparent', transition: 'none' });
    });
    const clip = { x: box.x + 6, y: box.y + 6, width: box.width - 12, height: box.height - 12 };
    expect((await readPixelStats(page, await page.screenshot({ clip }))).distinctColours).toBeLessThanOrEqual(2);
  }
});

test('the handle of the sheet is large enough for a finger', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Only phones have the sheet');
  await open(page, '#/region/thalamus');
  const handle = page.getByRole('button', { name: 'Show more of this panel' });
  await panel(page).evaluate((sheet) => Promise.all(sheet.parentElement?.getAnimations().map(({ finished }) => finished) ?? []));
  const box = await handle.boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(44);
  expect(box?.width).toBeGreaterThanOrEqual(44);
  await page.touchscreen.tap((box?.x ?? 0) + (box?.width ?? 0) / 2, (box?.y ?? 0) + 42);
  await expect(panel(page)).toHaveAttribute('data-expanded', 'true');
  // It must not take presses from the button beside it.
  await panel(page).getByRole('button', { name: 'Close' }).tap({ position: { x: 4, y: 4 } });
  await expect(panel(page)).toHaveCount(0);
});

test('without the model file the page says so, hides the 3D controls and still opens regions', async ({ page }) => {
  await page.route('**/brain*.glb', (route) => route.abort());
  await page.goto('./');
  const alert = page.getByRole('alert');
  await expect(alert.getByRole('heading', { name: 'The 3D brain didn’t load' })).toBeVisible();
  await expect(page.getByRole('slider')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Zoom in' })).toHaveCount(0);
  await expect(page.getByText('Drag to rotate')).toHaveCount(0);
  await search(page).fill('pons');
  await page.keyboard.press('Enter');
  await expect(title(page)).toHaveText('Pons');
  await page.unroute('**/brain*.glb');
  await alert.getByRole('button', { name: 'Reload page' }).click();
  await waitForStillScene(page);
  await expect(alert).toHaveCount(0);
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

for (const [width, height] of LOW_SCREENS) {
  test.describe(`a phone held sideways, ${width} by ${height}`, () => {
    test.use({ locale: 'vi-VN', viewport: { width, height } });

    test('shows a large brain clear of its controls', async ({ page, isMobile }) => {
      test.skip(!isMobile, 'The size is set here, so one project is enough');
      await showColours(page);
      await open(page);
      const brain = await measureBrain(page);
      expect(brain.height).toBeGreaterThan(height * 0.55);
      expect(brain.width).toBeGreaterThan(270);
      const controls = [page.getByRole('combobox'), page.getByRole('slider'), page.getByRole('button', { name: 'Phóng to' })];
      for (const control of controls) {
        await expect(control).toBeInViewport({ ratio: 1 });
        const box = await control.boundingBox();
        // The corners of the box around the brain are empty, so a little may be shared.
        if (box) expect(overlap(brain, box).width).toBeLessThan(30);
      }
    });

    test('puts the panel beside the brain', async ({ page, isMobile }) => {
      test.skip(!isMobile, 'The size is set here, so one project is enough');
      await showColours(page);
      await open(page, '#/region/motor-cortex');
      await expect(title(page)).toBeVisible();
      await waitForStillScene(page);
      const brain = await measureBrain(page);
      const beside = await panel(page).boundingBox();
      if (!beside) throw new Error('There is no panel');
      expect(brain.width).toBeGreaterThan(260);
      expect(brain.x + brain.width).toBeLessThanOrEqual(beside.x);
      expect(beside.height).toBeGreaterThan(height * 0.7);
      expect(beside.y + beside.height).toBeLessThanOrEqual(height);
      await expect(panel(page).getByRole('heading', { name: 'Vị trí' })).toBeInViewport({ ratio: 1 });
      await panel(page).getByRole('button', { name: 'Đóng' }).click();
      await expect(panel(page)).toHaveCount(0);
    });
  });
}

for (const [width, height] of [[768, 1024], [844, 1000]] as const) {
  test(`the slider fills its card in a window of ${width} by ${height}`, async ({ page, isMobile }) => {
    test.skip(!isMobile, 'The size is set here, so one project is enough');
    await page.setViewportSize({ width, height });
    await open(page);
    const slider = await page.getByRole('slider').boundingBox();
    const card = await page.getByRole('slider').locator('xpath=ancestor::div[1]').boundingBox();
    if (!slider || !card) throw new Error('The slider is missing');
    expect(slider.width).toBeGreaterThan(card.width * 0.85);
    expect(slider.width).toBeGreaterThan(250);
  });
}

for (const language of ['en-US', 'vi-VN'] as const) {
  test.describe(`landscape controls fit in 740 by 360 in ${language}`, () => {
    test.use({ locale: language, viewport: { width: 740, height: 360 } });

    test('keeps the layer slider, model info button and view controls fully inside the viewport', async ({ page, isMobile }) => {
      test.skip(!isMobile, 'The size is set here, so one project is enough');
      await open(page);
      const slider = page.getByRole('slider');
      const info = page.getByRole('button', { name: /^(About the model|Về mô hình)/ });
      const zoomIn = page.getByRole('button', { name: /^(Zoom in|Phóng to)$/ });
      const reset = page.getByRole('button', { name: /^(Back to the first view|Về góc nhìn ban đầu)$/ });

      await expect(slider).toBeInViewport({ ratio: 1 });
      await expect(info).toBeInViewport({ ratio: 1 });
      await expect(zoomIn).toBeInViewport({ ratio: 1 });
      await expect(reset).toBeInViewport({ ratio: 1 });

      const note = page.getByText(/^(The signal paths are|Đường tín hiệu chỉ)/);
      const hint = page.getByText(/^(Drag to rotate|Kéo để xoay)/);
      const sliderCard = slider.locator('xpath=ancestor::div[1]');
      const noteBox = await note.boundingBox();
      const sliderBox = await sliderCard.boundingBox();
      const infoBox = await info.boundingBox();
      const resetBox = await reset.boundingBox();
      if (!noteBox || !sliderBox || !infoBox || !resetBox) throw new Error('A control is missing');

      const hintBox = (await hint.count()) > 0 && (await hint.isVisible()) ? await hint.boundingBox() : null;
      if (hintBox) {
        const hit = overlap(noteBox, hintBox);
        expect(Math.min(hit.width, hit.height)).toBe(0);
      }
      const noteSliderHit = overlap(noteBox, sliderBox);
      expect(Math.min(noteSliderHit.width, noteSliderHit.height)).toBe(0);
      const resetInfoHit = overlap(resetBox, infoBox);
      expect(Math.min(resetInfoHit.width, resetInfoHit.height)).toBe(0);
    });
  });
}
