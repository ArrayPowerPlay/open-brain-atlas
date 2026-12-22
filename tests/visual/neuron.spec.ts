/**
 * Captures every neuron scene at fixed moments. All scenes and moments in the light theme and one language per
 * screen size; the other themes and languages at every second moment. `-- -g "synapse"` captures one scene.
 */
import { expect, test, type Page } from '@playwright/test';
import { neuronScenes, phaseRange, type NeuronScene } from '../../src/data/neuron/index.ts';

/** Opens a scene, pauses it and waits until fonts are ready. */
async function openPaused(page: Page, scene: NeuronScene) {
  await page.goto(`./#/neuron/${scene.id}`);
  await page.getByRole('button', { name: /^(Pause|Tạm dừng)$/ }).click();
  await page.evaluate(() => document.fonts.ready);
}

/** Moves the timeline to a moment and waits for that frame. */
async function goTo(page: Page, time: number) {
  await page.getByRole('slider').first().fill(String(time));
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
}

for (const scene of neuronScenes as readonly NeuronScene[]) {
  // The middle and the late part of each phase.
  const moments = scene.phases.flatMap(({ id }) => {
    const { start, end } = phaseRange(scene, id);
    return [start + (end - start) * 0.45, start + (end - start) * 0.85];
  });
  for (const colorScheme of ['light', 'dark'] as const) {
    for (const language of ['en', 'vi']) {
      test.describe(() => {
        test.use({ colorScheme, locale: language === 'vi' ? 'vi-VN' : 'en-US' });
        test(`${scene.id} ${colorScheme} ${language}`, async ({ page }, testInfo) => {
          await openPaused(page, scene);
          const stage = page.getByRole('main').getByRole('button').first();
          const name = `${scene.id}-${testInfo.project.name}-${colorScheme}-${language}`;
          const step = colorScheme === 'light' ? 1 : 2;
          for (let index = 0; index < moments.length; index += step) {
            await goTo(page, moments[index]!);
            const shot = String(index).padStart(2, '0');
            await stage.screenshot({ path: `screenshots/neuron/${name}-${shot}.png`, animations: 'disabled' });
          }
          await goTo(page, moments[3]!);
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.screenshot({ path: `screenshots/neuron/${name}-page.png`, animations: 'disabled' });
          await page.screenshot({ path: `screenshots/neuron/${name}-full.png`, animations: 'disabled', fullPage: true });
          await expect(stage).toBeVisible();
        });
      });
    }
  }
}
