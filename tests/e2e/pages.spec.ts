/**
 * End-to-end tests for the two reading pages: facts & myths, and resources.
 */
import { expect, test, type Page } from '@playwright/test';

/** How far the page can scroll sideways. */
const sidewaysOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('facts can be filtered, and an explanation opens with the keyboard', async ({ page }) => {
  await page.goto('./#/facts');
  await expect(page.getByRole('article')).toHaveCount(16);
  await page.getByText('Myths', { exact: true }).click();
  await expect(page.getByRole('article')).toHaveCount(8);

  const first = page.getByRole('article').first();
  await expect(first.getByRole('link').first()).toBeHidden();
  await first.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(first.getByRole('link').first()).toBeVisible();
  // The difficult words of the explanation come first, in the order of the text, then its sources. Nothing else is between.
  for (const word of await first.locator('button[popovertarget]').all()) {
    await page.keyboard.press('Tab');
    await expect(word).toBeFocused();
  }
  await page.keyboard.press('Tab');
  await expect(first.getByRole('link').first()).toBeFocused();
});

test('resource filters combine, can end empty, and clear again', async ({ page }) => {
  await page.goto('./#/resources');
  await expect(page.getByRole('article')).toHaveCount(48);
  await page.getByRole('combobox', { name: 'Topic' }).selectOption({ label: 'Quick overview' });
  await expect(page.getByRole('article')).toHaveCount(2);
  await expect(page.getByText('2 of 48 links')).toBeVisible();
  await page.getByRole('combobox', { name: 'Level' }).selectOption({ label: 'In depth' });
  await expect(page.getByText('No link matches all of these filters.')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.getByRole('article')).toHaveCount(48);
});

test('the content of every reading page lies in the same centred column', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones use the full width');
  for (const [hash, content] of [['#/facts', 'main article'], ['#/quiz', 'main li:has(> a)'], ['#/resources', 'main section']] as const) {
    for (const width of [1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`./${hash}`);
      const heading = await page.getByRole('heading', { level: 1 }).boundingBox();
      const box = await page.locator(content).first().boundingBox();
      if (!heading || !box) throw new Error(`No content on ${hash}`);
      const right = width - box.x - box.width;
      expect(Math.abs(box.x - right), hash).toBeLessThanOrEqual(2);
      expect(box.x, hash).toBeCloseTo(heading.x, 0);
      expect(box.width, hash).toBeCloseTo(1024, 0);
    }
  }
});

test('the first resource is already on screen below the filters', async ({ page }) => {
  await page.goto('./#/resources');
  await expect(page.getByRole('article').first().getByRole('link')).toBeInViewport({ ratio: 1 });
});

for (const width of [390, 320]) {
  for (const locale of ['en-US', 'vi-VN']) {
    test.describe(`${width}px wide in ${locale}`, () => {
      test.use({ locale, viewport: { width, height: 700 } });
      test('both pages fit with everything open, and controls are finger-sized', async ({ page }) => {
        for (const hash of ['#/facts', '#/resources']) {
          await page.goto(`./${hash}`);
          await expect(page.getByRole('article').first()).toBeVisible();
          await page.locator('details').evaluateAll((all) => all.forEach((item) => item.setAttribute('open', '')));
          expect(await sidewaysOverflow(page), hash).toBeLessThanOrEqual(0);
          for (const control of await page.locator('main :is(summary, select, fieldset label)').all()) {
            expect((await control.boundingBox())?.height).toBeGreaterThanOrEqual(44);
          }
        }
      });
    });
  }
}
