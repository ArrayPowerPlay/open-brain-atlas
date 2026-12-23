/**
 * End-to-end tests for the site frame: tabs, history, language, theme and small screens.
 */
import { expect, test, type Page } from '@playwright/test';
import { LOW_SCREENS, waitForStillScene } from './support/scene.ts';
import { chooseTheme } from './support/theme.ts';

/** Every tab in navigation order: its hash, and something that is only there once its content has loaded. */
const TAB_CONTENTS = {
  '#/': 'canvas',
  '#/lessons': 'main ol a',
  '#/quiz': 'main a[href^="#/quiz/"]',
  '#/facts': 'main article a[href*="mcgovern.mit.edu"]',
  '#/resources': 'main article a[href*="deepmind.google"]',
};

/** The main navigation in either language. A lesson scene has a second one. */
const mainNavigation = (page: Page) => page.getByRole('navigation', { name: /^(Main|Điều hướng chính)$/ });

/** Returns the navigation link of a tab by its accessible name. */
const tab = (page: Page, name: string) => page.getByRole('navigation').getByRole('link', { name, exact: true });

test('tabs open pages and the back button returns to the previous one', async ({ page }) => {
  await page.goto('./#/resources');
  await expect(tab(page, 'Resources')).toHaveAttribute('aria-current', 'page');

  await tab(page, 'Lessons').click();
  await expect(page).toHaveURL(/#\/lessons$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/lessons/i);
  await tab(page, 'Quiz').click();
  await expect(page).toHaveTitle(/quiz/i);

  await page.goBack();
  await expect(tab(page, 'Lessons')).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/lessons/i);
  await page.goBack();
  await expect(page).toHaveURL(/#\/resources$/);
});

test('an address from before the tab was called Lessons still opens its scene', async ({ page }) => {
  await page.goto('./#/neuron/synapse');
  await expect(tab(page, 'Lessons')).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Crossing a synapse');
  await expect(page.getByRole('navigation', { name: 'Scenes' }).locator('[aria-current]')).toHaveAttribute('href', '#/lessons/synapse');

  await page.goto('./#/facts');
  await page.goto('./#/neuron');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lessons');
  await expect(page.locator('main ol a').first()).toHaveAttribute('href', '#/lessons/neuron-anatomy');
});

test('an unknown address opens the 3D brain and does not trap the back button', async ({ page }) => {
  await page.goto('./#/facts');
  await expect(tab(page, 'Facts & myths')).toHaveAttribute('aria-current', 'page');
  await page.evaluate(() => (window.location.hash = '#/nope'));
  await expect(page).toHaveURL(/#\/$/);
  await expect(tab(page, '3D brain')).toHaveAttribute('aria-current', 'page');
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
  await expect(tab(page, 'Sự thật & hiểu nhầm')).toBeVisible();
  await page.reload();
  await expect(tab(page, 'Sự thật & hiểu nhầm')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await page.getByRole('button', { name: 'Chuyển sang tiếng Anh' }).click();
  await expect(tab(page, 'Facts & myths')).toBeVisible();
});

for (const [locale, lang] of [['vi-VN', 'vi'], ['en-GB', 'en'], ['fr-FR', 'en']] as const) {
  test.describe(`browser language ${locale}`, () => {
    test.use({ locale });
    test(`starts in ${lang}`, async ({ page }) => {
      await page.goto('./#/facts');
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(tab(page, lang === 'vi' ? 'Tài liệu' : 'Resources')).toBeVisible();
    });
  });
}

test('the site starts dark whatever the system prefers, and a chosen theme is remembered', async ({ page }) => {
  const html = page.locator('html');
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto('./#/facts');
    await expect(html).toHaveAttribute('data-theme', 'dark');
  }

  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(html).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');
});

for (const [chosen, background, toolbar] of [
  [undefined, 'rgb(10, 16, 36)', '#0a1024'],
  ['light', 'rgb(242, 245, 244)', '#f2f5f4'],
] as const) {
  test(`the page has its colours before the application code runs, chosen theme: ${chosen ?? 'none'}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: chosen ? 'dark' : 'light' });
    if (chosen) await chooseTheme(page, chosen);
    await page.route('**/*.js', (route) => route.abort());
    await page.goto('./');
    await expect(page.locator('body')).toHaveCSS('background-color', background);
    await expect(page.locator('meta[name=theme-color]')).toHaveAttribute('content', toolbar);
  });
}

test('a tab whose code cannot be downloaded offers a reload', async ({ page }) => {
  await page.goto('./#/facts');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.route('**/*.js', (route) => route.abort());
  await tab(page, 'Quiz').click();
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
          await expect(links).toHaveCount(5);
          await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow, hash).toBeLessThanOrEqual(0);

          for (const control of [...(await links.all()), ...(await page.getByRole('banner').getByRole('button').all())]) {
            const box = await control.boundingBox();
            expect(box?.height).toBeGreaterThanOrEqual(44);
            expect(box?.width).toBeGreaterThanOrEqual(44);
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
      test('has all five tabs in a slim header and leaves the rest to the page', async ({ page, isMobile }) => {
        test.skip(!isMobile, 'The size is set here, so one project is enough');
        await page.goto('./#/facts');
        const header = page.getByRole('banner');
        await expect(page.locator(TAB_CONTENTS['#/facts']).first()).toBeAttached();
        await page.evaluate(() => document.fonts.ready);
        expect((await header.boundingBox())?.height).toBeLessThanOrEqual(48);
        const links = mainNavigation(page).getByRole('link');
        await expect(links).toHaveCount(5);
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
        await links.nth(2).click();
        await expect(page).toHaveURL(/#\/quiz$/);
      });
    });
  }
}
