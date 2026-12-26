/**
 * End-to-end tests for the site frame: tabs, history, language, dark ground and small screens.
 */
import { expect, test } from '@playwright/test';
import { mainNavigation, moreButton, showTab } from './support/navigation.ts';
import { LOW_SCREENS, waitForStillScene } from './support/scene.ts';

/** Every tab in navigation order: its hash, and something that is only there once its content has loaded. */
const TAB_CONTENTS = {
  '#/': 'canvas',
  '#/lessons': 'main ol a',
  '#/lab': 'main [data-experiment]',
  '#/quiz': 'main a[href^="#/quiz/"]',
  '#/history': 'main article h3',
  '#/facts': 'main article a[href*="mcgovern.mit.edu"]',
  '#/resources': 'main article a[href*="deepmind.google"]',
};

test('tabs open pages and the back button returns to the previous one', async ({ page }) => {
  await page.goto('./#/resources');
  await expect(await showTab(page, 'Resources')).toHaveAttribute('aria-current', 'page');

  await (await showTab(page, 'Lessons')).click();
  await expect(page).toHaveURL(/#\/lessons$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/lessons/i);
  await (await showTab(page, 'Quiz')).click();
  await expect(page).toHaveTitle(/quiz/i);

  await page.goBack();
  await expect(await showTab(page, 'Lessons')).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/lessons/i);
  await page.goBack();
  await expect(page).toHaveURL(/#\/resources$/);
});

test('an address from before the tab was called Lessons still opens its scene', async ({ page }) => {
  await page.goto('./#/neuron/synapse');
  await expect(await showTab(page, 'Lessons')).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Crossing a synapse');
  await expect(page.getByRole('navigation', { name: 'Scenes' }).locator('[aria-current]')).toHaveAttribute('href', '#/lessons/synapse');

  await page.goto('./#/facts');
  await page.goto('./#/neuron');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lessons');
  await expect(page.locator('main ol a').first()).toHaveAttribute('href', '#/lessons/neuron-anatomy');
});

test('an unknown address opens the 3D brain and does not trap the back button', async ({ page }) => {
  await page.goto('./#/facts');
  await expect(await showTab(page, 'Facts & myths')).toHaveAttribute('aria-current', 'page');
  await page.evaluate(() => (window.location.hash = '#/nope'));
  await expect(page).toHaveURL(/#\/$/);
  await expect(await showTab(page, '3D brain')).toHaveAttribute('aria-current', 'page');
  await page.goBack();
  await expect(page).toHaveURL(/#\/facts$/);
});

test('the skip link is the first stop and jumps to the content without changing the address', async ({ page }) => {
  await page.goto('./#/facts');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page).toHaveURL(/#\/facts$/);
});

test('the chosen language is remembered after a reload', async ({ page }) => {
  await page.goto('./#/facts');
  await page.getByRole('button', { name: 'Switch to Vietnamese' }).click();
  await expect(await showTab(page, 'Sự thật & hiểu nhầm')).toBeVisible();
  await page.reload();
  await expect(await showTab(page, 'Sự thật & hiểu nhầm')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await page.getByRole('button', { name: 'Chuyển sang tiếng Anh' }).click();
  await expect(await showTab(page, 'Facts & myths')).toBeVisible();
});

for (const [locale, lang] of [['vi-VN', 'vi'], ['en-GB', 'en'], ['fr-FR', 'en']] as const) {
  test.describe(`browser language ${locale}`, () => {
    test.use({ locale });
    test(`starts in ${lang}`, async ({ page }) => {
      await page.goto('./#/facts');
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(await showTab(page, lang === 'vi' ? 'Tài liệu' : 'Resources')).toBeVisible();
    });
  });
}

for (const chosen of [undefined, 'light']) {
  test.describe(`with ${chosen ? 'the light ground of an earlier version still chosen' : 'nothing chosen'}`, () => {
    test.use({ colorScheme: 'light' });
    test.beforeEach(async ({ page }) => {
      if (chosen) await page.addInitScript((value) => localStorage.setItem('oba-theme', value), chosen);
    });

    test('the page is dark before the application code runs', async ({ page }) => {
      await page.route('**/*.js', (route) => route.abort());
      await page.goto('./');
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(10, 16, 36)');
      await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
      await expect(page.locator('meta[name=theme-color]')).toHaveAttribute('content', '#0a1024');
      // The browser paints its own empty page dark as well, while the style sheet is still on its way.
      await expect(page.locator('meta[name=color-scheme]')).toHaveAttribute('content', 'dark');
    });

    test('the site opens dark, stays so and has no other ground to offer', async ({ page }) => {
      const problems: string[] = [];
      page.on('pageerror', (error) => problems.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error') problems.push(message.text());
      });
      await page.goto('./#/facts');
      await expect(page.locator(TAB_CONTENTS['#/facts']).first()).toBeAttached();
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(10, 16, 36)');
      await expect(page.locator('meta[name=theme-color]')).toHaveAttribute('content', '#0a1024');
      await expect(page.getByRole('banner').getByRole('button', { name: 'Switch to Vietnamese' })).toBeVisible();
      await expect(page.getByRole('banner').getByRole('button', { name: /theme/i })).toHaveCount(0);
      expect(problems).toEqual([]);
    });
  });
}

test('a tab whose code cannot be downloaded offers a reload', async ({ page }) => {
  await page.goto('./#/facts');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.route('**/*.js', (route) => route.abort());
  await (await showTab(page, 'Quiz')).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await page.unroute('**/*.js');
  await page.getByRole('button', { name: 'Reload page' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/quiz/i);
});

for (const width of [390, 320]) {
  for (const locale of ['en-US', 'vi-VN']) {
    test.describe(`${width}px wide in ${locale}`, () => {
      test.use({ locale, viewport: { width, height: 700 } });
      test('fits without sideways scrolling and has finger-sized tabs', async ({ page }) => {
        test.setTimeout(90_000);
        for (const [hash, content] of Object.entries(TAB_CONTENTS)) {
          await page.goto(`./${hash}`);
          await expect(page.locator(content).first()).toBeAttached();
          if (hash === '#/') await waitForStillScene(page);
          const links = mainNavigation(page).getByRole('link');
          await expect(links).toHaveCount(4);
          await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow, hash).toBeLessThanOrEqual(0);

          await moreButton(page).click();
          await expect(links).toHaveCount(7);
          // The panel slides in. On the way, positions are fractions, and a height of 44 is measured as 43.99997.
          await links.last().evaluate(async (link) => {
            for (let part: Element | null = link; part; part = part.parentElement) {
              await Promise.allSettled(part.getAnimations().map((animation) => animation.finished));
            }
          });
          for (const control of [...(await links.all()), moreButton(page), ...(await page.getByRole('banner').getByRole('button').all())]) {
            const box = await control.boundingBox();
            expect(box?.height).toBeGreaterThanOrEqual(44);
            expect(box?.width).toBeGreaterThanOrEqual(44);
            expect(box!.x).toBeGreaterThanOrEqual(0);
            expect(box!.x + box!.width).toBeLessThanOrEqual(width);
          }
          const clipped = await links.evaluateAll((all) => all.some((link) => link.scrollWidth > link.clientWidth));
          expect(clipped, `${hash} has clipped labels`).toBe(false);
        }
      });
    });
  }
}

test('the 3D canvas fills the space left by the bars, without page scrolling', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('canvas')).toBeVisible();
  await expect(async () => {
    const canvas = await page.locator('canvas').boundingBox();
    const main = await page.getByRole('main').boundingBox();
    const viewport = page.viewportSize();
    expect(canvas?.width).toBe(viewport?.width);
    expect(canvas?.height).toBeCloseTo(main?.height ?? 0, 0);
    expect(canvas?.height).toBeGreaterThan((viewport?.height ?? 0) * 0.8);
  }).toPass();
  expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)).toBeLessThanOrEqual(0);
});

for (const [width, height] of [[568, 320], [667, 375], ...LOW_SCREENS] as const) {
  for (const locale of ['en-US', 'vi-VN']) {
    test.describe(`a phone held sideways, ${width} by ${height} in ${locale}`, () => {
      test.use({ locale, viewport: { width, height } });
      test('has its tabs in a slim header and leaves the rest to the page', async ({ page, isMobile }) => {
        test.skip(!isMobile, 'The size is set here, so one project is enough');
        await page.goto('./#/facts');
        const header = page.getByRole('banner');
        await expect(page.locator(TAB_CONTENTS['#/facts']).first()).toBeAttached();
        await page.evaluate(() => document.fonts.ready);
        expect((await header.boundingBox())?.height).toBeLessThanOrEqual(48);
        const links = mainNavigation(page).getByRole('link');
        // From 896 pixels on, all tabs fit side by side.
        const hasMore = width < 896;
        await expect(links).toHaveCount(hasMore ? 4 : 7);
        await expect(moreButton(page)).toBeVisible({ visible: hasMore });
        const controls = [...(await links.all()), ...(await header.getByRole('button').all())];
        let edge = 0;
        for (const control of controls) {
          const box = await control.boundingBox();
          if (!box) throw new Error('A control is missing');
          expect(box.height).toBeGreaterThanOrEqual(44);
          expect(box.width).toBeGreaterThanOrEqual(44);
          expect(box.x).toBeGreaterThanOrEqual(edge - 0.5);
          expect(box.y + box.height).toBeLessThanOrEqual(48);
          edge = box.x + box.width;
        }
        expect(edge).toBeLessThanOrEqual(width);
        // The smallest phones have no room for the name of the site.
        const name = header.getByRole('link', { name: 'Open Brain Atlas' });
        const brand = (await name.isVisible()) ? await name.boundingBox() : null;
        const first = await links.first().boundingBox();
        if (brand && first) expect(brand.x + brand.width).toBeLessThanOrEqual(first.x);
        expect(await links.evaluateAll((all) => all.some((link) => link.scrollWidth > link.clientWidth))).toBe(false);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        await links.nth(3).click();
        await expect(page).toHaveURL(/#\/quiz$/);
      });
    });
  }
}

for (const [width, height] of [[390, 844], [844, 390]] as const) {
  test(`“More” opens a panel on the screen, shows that a tab inside is open, and closes in every usual way, ${width} by ${height}`, async ({ page, isMobile }) => {
    test.skip(!isMobile, 'The size is set here, so one project is enough');
    await page.setViewportSize({ width, height });
    await page.goto('./#/quiz');
    const more = moreButton(page);
    const inside = mainNavigation(page).getByRole('link', { name: 'Resources' });
    await expect(more).not.toHaveAttribute('aria-current');
    await expect(inside).toBeHidden();

    await more.click();
    await expect(inside).toBeInViewport({ ratio: 1 });
    for (const link of await page.locator('#more-tabs a').all()) {
      expect(await link.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
      expect((await link.locator('svg').boundingBox())!.width).toBeGreaterThan(16);
    }
    await page.keyboard.press('Escape');
    await expect(inside).toBeHidden();
    await expect(more).toBeFocused();

    await page.keyboard.press('Enter');
    await expect(inside).toBeVisible();
    await page.getByRole('heading', { level: 1 }).click();
    await expect(inside).toBeHidden();

    await more.click();
    await page.keyboard.press('Tab');
    await expect(mainNavigation(page).getByRole('link', { name: 'History' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(mainNavigation(page).getByRole('link', { name: 'Facts & myths' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(inside).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/resources$/);
    await expect(inside).toBeHidden();
    await expect(more).toHaveAttribute('aria-current', 'true');
  });
}

test('“More” also closes with a press on the 3D brain', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Wide screens show every tab');
  await page.goto('./');
  await waitForStillScene(page);
  await moreButton(page).click();
  const inside = mainNavigation(page).getByRole('link', { name: 'Resources' });
  await expect(inside).toBeVisible();
  await page.locator('canvas').click({ position: { x: 40, y: 300 } });
  await expect(inside).toBeHidden();
});

for (const width of [896, 1024, 1152, 1440]) {
  for (const locale of ['en-US', 'vi-VN']) {
    test.describe(`${width}px wide in ${locale}`, () => {
      test.use({ locale, viewport: { width, height: 800 } });
      test('the header has room for all seven tabs', async ({ page, isMobile }) => {
        test.skip(isMobile, 'The size is set here, so one project is enough');
        await page.goto('./#/facts');
        await expect(page.locator(TAB_CONTENTS['#/facts']).first()).toBeAttached();
        const links = mainNavigation(page).getByRole('link');
        await page.evaluate(() => document.fonts.ready);
        await expect(links).toHaveCount(7);
        const brand = await page.getByRole('banner').getByRole('link', { name: 'Open Brain Atlas' }).boundingBox();
        let edge = brand!.x + brand!.width;
        for (const control of [...(await links.all()), ...(await page.getByRole('banner').getByRole('button').all())]) {
          const box = (await control.boundingBox())!;
          expect(box.x).toBeGreaterThanOrEqual(edge - 0.5);
          // One line of text.
          expect(box.height).toBeLessThanOrEqual(64);
          edge = box.x + box.width;
        }
        expect(edge).toBeLessThanOrEqual(width);
      });
    });
  }
}

test('the built page tells other apps the full address of a picture that is really there', async ({ request, baseURL }) => {
  const site = 'https://arraypowerplay.github.io/open-brain-atlas/';
  const html = await (await request.get('./')).text();
  const image = /property="og:image" content="([^"]+)"/.exec(html)?.[1] ?? '';
  // The build adds the path of the site to addresses in the page, which must not touch this one.
  expect(image).toBe(`${site}share.jpg`);
  const picture = await request.get(image.replace(site, baseURL ?? ''));
  expect(picture.headers()['content-type']).toBe('image/jpeg');
});
