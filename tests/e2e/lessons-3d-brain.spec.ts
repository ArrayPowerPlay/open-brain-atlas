/**
 * End-to-end tests for every lesson that plays on the 3D brain (src/features/lessons/brain3d/stories.ts): labels that point
 * at the right part, the same picture for the same moment, a light model for phones, and the flat drawing that stands in.
 */
import { expect, test, type Page } from '@playwright/test';
import { Raycaster, Vector2 } from 'three';
import { phaseRange, sceneDuration } from '../../src/data/lessons/index.ts';
import { problemWith } from '../../src/features/lessons/brain3d/labelCheck.ts';
import { loadShapes } from '../../src/features/lessons/brain3d/loadModel.ts';
import { BRAIN_STORIES } from '../../src/features/lessons/brain3d/stories.ts';
import { playStory } from '../../src/features/lessons/brain3d/story.ts';
import type { CameraPose } from '../../src/features/lessons/stage3d/cameraPath.ts';
import { createCamera, placeCamera } from '../../src/features/lessons/stage3d/projection.ts';
import { largestDifference } from './support/pixels.ts';
import { withoutWebGL } from './support/webgl.ts';

const stage = (page: Page) => page.locator('[data-stage="3d"]');

/** Opens a lesson and pauses it. */
async function openPaused(page: Page, id: string) {
  await page.goto(`./#/lessons/${id}`);
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.evaluate(() => document.fonts.ready);
}

/** Moves to a moment and waits until it is drawn. */
async function goTo(page: Page, time: number) {
  await page.getByRole('slider', { name: 'Timeline' }).fill(String(time));
  await expect.poll(async () => Math.abs(Number(await stage(page).getAttribute('data-shown')) - time)).toBeLessThan(0.006);
}

/** Notes the names of all model files that the page asks for from now on. */
function watchForModels(page: Page): string[] {
  const files: string[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith('.glb')) files.push(request.url().split('/').at(-1)!);
  });
  return files;
}

for (const { scene, story } of BRAIN_STORIES) {
  test.describe(scene.id, () => {
    const play = playStory(scene, story);

    test('every line on the page ends on the part that its label names', async ({ page, isMobile }) => {
      test.slow();
      const models = watchForModels(page);
      await openPaused(page, scene.id);
      const shapes = await loadShapes(isMobile ? 'light' : 'full');
      const camera = createCamera();
      const wrong: string[] = [];
      const seen = new Set<string>();
      for (let step = 0; step <= 30; step += 1) {
        const time = Math.round((sceneDuration(scene) * step * 100) / 30) / 100;
        await goTo(page, time);
        const { tips, width, height, pose } = await stage(page).evaluate((element) => {
          const frame = element.getBoundingClientRect();
          return {
            width: frame.width,
            height: frame.height,
            pose: JSON.parse(element.dataset.view!) as CameraPose,
            tips: [...element.querySelectorAll<SVGGElement>('[data-names]')]
              .filter((group) => Number(group.style.opacity) > 0.2)
              .map((group) => {
                const box = group.querySelector('[class*=leaderEnd]')!.getBoundingClientRect();
                return { id: group.dataset.names!, x: box.x + box.width / 2 - frame.left, y: box.y + box.height / 2 - frame.top };
              }),
          };
        });
        placeCamera(camera, pose, width / height);
        for (const { id, x, y } of tips) {
          seen.add(id);
          const ray = new Raycaster();
          ray.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
          const problem = problemWith(shapes, story, play, id, time, ray);
          if (problem) wrong.push(problem);
        }
      }
      expect(wrong).toEqual([]);
      const expected = Object.entries(story.labels).filter(([, label]) => label !== 'inset' && !(isMobile && label.wideOnly));
      expect(seen.size).toBeGreaterThanOrEqual(Math.ceil(expected.length * 0.8));
      // Phones get the light copy. The large model of the 3D brain page is far too heavy for a lesson.
      expect(new Set(models)).toEqual(new Set([isMobile ? 'brain-lesson-light.glb' : 'brain-lesson.glb']));
    });

    test('the same moment gives the same picture, however it was reached', async ({ page }) => {
      await openPaused(page, scene.id);
      const { start, end } = phaseRange(scene, scene.phases[2]!.id);
      const moment = Math.round((start + end) * 50) / 100;
      await goTo(page, moment);
      const first = await stage(page).screenshot();
      await goTo(page, 2);
      await page.getByRole('slider', { name: 'Speed' }).fill('0.1');
      await goTo(page, moment);
      expect(await largestDifference(page, first, await stage(page).screenshot())).toBeLessThanOrEqual(3);
    });

    test('without 3D graphics the flat drawing names the parts of every step, and no model is loaded', async ({ page, isMobile }) => {
      await withoutWebGL(page);
      const models = watchForModels(page);
      await openPaused(page, scene.id);
      const drawing = page.locator('main button svg', { has: page.locator('[data-part]') });
      for (const { id } of scene.phases) {
        const { start, end } = phaseRange(scene, id);
        // The moment of the step at which most labels are there.
        const moments = Array.from({ length: 20 }, (_, index) => Math.round((start + ((end - start) * index) / 20) * 100) / 100);
        const shownAt = (time: number) => play.labels.filter((label) => play.labelAt(label.id, time, isMobile) > 0.9);
        const best = moments.reduce((most, time) => (shownAt(time).length > shownAt(most).length ? time : most));
        await page.getByRole('slider', { name: 'Timeline' }).fill(String(best));
        for (const label of shownAt(best)) await expect(drawing.locator(`[data-names="${label.id}"]`)).toContainText(scene.labels[label.id]!.en);
        await expect(drawing.locator('[data-part]').first()).toBeAttached();
      }
      await expect(stage(page)).toHaveCount(0);
      expect(models).toEqual([]);
    });

    test('a model that cannot be loaded leaves the flat drawing, not an empty page', async ({ page }) => {
      await page.route('**/*.glb', (route) => route.abort());
      await openPaused(page, scene.id);
      await expect(page.locator('main button svg [data-part]').first()).toBeAttached();
      await expect(stage(page)).toHaveCount(0);
    });
  });
}
