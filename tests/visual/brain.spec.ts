/**
 * Captures the states of the 3D brain page for review by eye: regions, panel, layers, list, search and hover.
 */
import { expect, test, type Page } from '@playwright/test';
import { waitForStillScene } from '../e2e/support/scene.ts';
import { chooseTheme } from '../e2e/support/theme.ts';

const REGIONS = ['frontal-lobe', 'motor-cortex', 'hippocampus', 'insula', 'cerebellum', 'corpus-callosum'];

/** Every other region, captured in one theme only, to check the camera direction and what covers it. */
const OTHER_REGIONS = [
  'prefrontal-cortex', 'parietal-lobe', 'somatosensory-cortex', 'temporal-lobe', 'occipital-lobe', 'cingulate-cortex',
  'thalamus', 'hypothalamus', 'amygdala', 'basal-ganglia', 'ventricles', 'midbrain', 'pons', 'medulla',
];

/** Opens an address and waits until the brain is drawn and at rest. */
async function open(page: Page, hash: string) {
  await page.goto(`./${hash}`);
  await waitForStillScene(page);
  await page.evaluate(() => document.fonts.ready);
}

test('small laptop width with the list and a panel open', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'The width is set here, so one project is enough');
  await page.setViewportSize({ width: 900, height: 640 });
  await open(page, '#/');
  await page.getByRole('button', { name: 'Show all regions' }).click();
  await page.getByRole('link', { name: 'Amygdala' }).click();
  await expect(page.getByRole('complementary')).toBeVisible();
  await waitForStillScene(page);
  await page.screenshot({ path: 'screenshots/brain-900px.png' });
});

for (const [theme, locale] of [['light', 'vi-VN'], ['dark', 'en-US']] as const) {
  test.describe(`${theme} ${locale}`, () => {
    test.use({ locale });
    test.beforeEach(({ page }) => chooseTheme(page, theme));

    for (const region of theme === 'light' ? [...REGIONS, ...OTHER_REGIONS] : REGIONS) {
      test(`region ${region}`, async ({ page }, testInfo) => {
        await open(page, `#/region/${region}`);
        await expect(page.getByRole('complementary')).toBeVisible();
        await page.screenshot({ path: `screenshots/brain-region-${region}-${testInfo.project.name}-${theme}.png` });
      });
    }

    test('learn more', async ({ page }, testInfo) => {
      await open(page, '#/region/hippocampus');
      await expect(page.getByRole('complementary')).toBeVisible();
      const more = page.getByRole('button', { name: /learn more|tìm hiểu thêm/i });
      test.skip((await more.count()) === 0, 'Nobody has written about this region yet');
      await more.click();
      // The scene does not move here; give the sheet and the button time to finish their short transitions.
      await page.waitForTimeout(400);
      await waitForStillScene(page);
      await page.screenshot({ path: `screenshots/brain-more-${testInfo.project.name}-${theme}.png` });
    });

    test('layers', async ({ page }, testInfo) => {
      await open(page, '#/');
      for (const level of [1, 2, 3]) {
        await page.getByRole('slider').press('ArrowRight');
        await waitForStillScene(page);
        await page.screenshot({ path: `screenshots/brain-layer-${level}-${testInfo.project.name}-${theme}.png` });
      }
    });

    test('list, search, hover and model credits', async ({ page }, testInfo) => {
      const shot = (name: string) =>
        page.screenshot({ path: `screenshots/brain-${name}-${testInfo.project.name}-${theme}.png` });
      await open(page, '#/');
      await page.getByRole('combobox').fill('thuy');
      await shot('search');
      await page.getByRole('combobox').fill('xyz');
      await shot('search-none');
      await page.getByRole('combobox').fill('');
      await page.getByRole('button', { name: /all regions|danh sách vùng/ }).click();
      await shot('list');
      await page.getByRole('button', { name: /list of regions|danh sách vùng/ }).click();
      await page.getByRole('button', { name: /about the model|về mô hình/i }).click();
      await shot('about');
      await page.keyboard.press('Escape');
      if (testInfo.project.name === 'desktop') {
        await page.mouse.move(640, 420);
        await expect(page.getByTestId('hover-label')).not.toBeEmpty();
        await waitForStillScene(page);
        await shot('hover');
      }
    });
  });
}
