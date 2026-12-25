/**
 * Captures every lesson scene at fixed moments: all of them in English, every second one in Vietnamese. `-- -g "synapse"` captures one scene.
 * At the end, whole pages on screens where the player is arranged differently.
 */
import { expect, test, type Page } from '@playwright/test';
import { lessonScenes, phaseRange, type LessonScene } from '../../src/data/lessons/index.ts';

/** Opens a scene, pauses it and waits until fonts are ready. */
async function openPaused(page: Page, scene: LessonScene) {
  await page.goto(`./#/lessons/${scene.id}`);
  await page.getByRole('button', { name: /^(Pause|Tạm dừng)$/ }).click();
  await page.evaluate(() => document.fonts.ready);
}

/** Moves the timeline to a moment and waits for that frame. */
async function goTo(page: Page, time: number) {
  await page.getByRole('slider').first().fill(String(time));
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  // A 3D stage tells which moment it shows.
  const stage = page.locator('[data-stage="3d"]');
  if (await stage.count()) await expect.poll(async () => Math.abs(Number(await stage.getAttribute('data-shown')) - time)).toBeLessThan(0.006);
}

for (const scene of lessonScenes as readonly LessonScene[]) {
  // The middle and the late part of each phase.
  const moments = scene.phases.flatMap(({ id }) => {
    const { start, end } = phaseRange(scene, id);
    return [start + (end - start) * 0.45, start + (end - start) * 0.85];
  });
  for (const language of ['en', 'vi']) {
    test.describe(() => {
      test.use({ locale: language === 'vi' ? 'vi-VN' : 'en-US' });
      test(`${scene.id} ${language}`, async ({ page }, testInfo) => {
        await openPaused(page, scene);
        const stage = page.getByRole('button', { name: /(the animation|cảnh): / });
        const name = `${scene.id}-${testInfo.project.name}-${language}`;
        const step = language === 'en' ? 1 : 2;
        for (let index = 0; index < moments.length; index += step) {
          await goTo(page, moments[index]!);
          const shot = String(index).padStart(2, '0');
          await stage.screenshot({ path: `screenshots/lessons/${name}-${shot}.png`, animations: 'disabled' });
        }
        await goTo(page, moments[3]!);
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `screenshots/lessons/${name}-page.png`, animations: 'disabled' });
        await page.screenshot({ path: `screenshots/lessons/${name}-full.png`, animations: 'disabled', fullPage: true });
        await expect(stage).toBeVisible();
      });
    });
  }
}

/** Other screens: a phone with its browser bars, two laptops with theirs, tablets, and phones held sideways. */
const OTHER_SCREENS = [
  { width: 390, height: 664 },
  { width: 1024, height: 600 },
  { width: 1366, height: 650 },
  { width: 768, height: 900 },
  { width: 768, height: 1024 },
  { width: 820, height: 1180 },
  { width: 1024, height: 768 },
  { width: 740, height: 360 },
  { width: 844, height: 390 },
  { width: 932, height: 430 },
];

for (const viewport of OTHER_SCREENS) {
  for (const locale of ['vi-VN', 'en-US']) {
    test.describe(() => {
      test.use({ viewport, locale });
      test(`screen ${viewport.width}x${viewport.height} ${locale}`, async ({ page }, testInfo) => {
        test.skip(testInfo.project.name !== (viewport.width < 700 ? 'mobile' : 'desktop'), 'belongs to the other kind of device');
        for (const scene of lessonScenes as readonly LessonScene[]) {
          await openPaused(page, scene);
          for (const { id } of scene.phases) {
            const { start, end } = phaseRange(scene, id);
            await goTo(page, start + (end - start) * 0.6);
            const size = `${viewport.width}x${viewport.height}`;
            await page.screenshot({ path: `screenshots/lessons/${scene.id}-${size}-${locale.slice(0, 2)}-${id}.png`, animations: 'disabled' });
          }
        }
      });
    });
  }
}
