/**
 * End-to-end tests for the 3D scene about dopamine and prediction error: labels that point at the right thing, a chart
 * that keeps in step with the neuron, and the flat drawing where the browser has no 3D graphics.
 */
import { expect, test, type Page } from '@playwright/test';
import { Raycaster, Vector2 } from 'three';
import { dopaminePredictionError, phaseRange } from '../../src/data/lessons/index.ts';
import { chartAt, dopamineModel, omissionDue, rowSpikes, thingAt } from '../../src/features/lessons/scenes/dopamineStage.ts';
import type { CameraPose } from '../../src/features/lessons/stage3d/cameraPath.ts';
import { createCamera, placeCamera } from '../../src/features/lessons/stage3d/projection.ts';
import { largestDifference } from './support/pixels.ts';
import { withoutWebGL } from './support/webgl.ts';

const stage = (page: Page) => page.locator('[data-stage="3d"]');
const panel = (page: Page) => page.locator('[data-panel="dopamine"]');

/** Opens the scene and pauses it once it is drawn. */
async function openPaused(page: Page) {
  await page.goto('./#/lessons/dopamine-prediction-error');
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.evaluate(() => document.fonts.ready);
}

/** Moves to a moment and waits until it is drawn. */
async function goTo(page: Page, time: number) {
  await page.getByRole('slider', { name: 'Timeline' }).fill(String(time));
  await expect.poll(async () => Math.abs(Number(await stage(page).getAttribute('data-shown')) - time)).toBeLessThan(0.006);
}

/** Reads the running part of the chart: which set of trials is on show, and how wide each row is uncovered. */
const readChart = (page: Page) =>
  panel(page).evaluate((element) => {
    const width = Number(element.querySelector('svg')!.getAttribute('width'));
    const block = [...element.querySelectorAll<SVGElement>('[data-block]')].find((group) => Number(group.style.opacity) > 0.5);
    return {
      block: block && Number(block.dataset.block),
      rows: [...(block?.querySelectorAll('[data-row]') ?? [])].map((row) => Number(row.getAttribute('width')) / width),
      marks: [...(block?.querySelectorAll('[data-row] path') ?? [])].map((path) => (path.getAttribute('d')!.match(/M/g) ?? []).length),
      outcomes: Number(element.querySelector<SVGElement>('[data-part=outcomes]')!.style.opacity),
      curves: [...element.querySelectorAll('[data-curve]')].map((curve) => Number(curve.getAttribute('width')) / width),
    };
  });

test('every line on the page ends on the thing that its label names, clear of the chart', async ({ page, isMobile }) => {
  test.slow();
  await openPaused(page);
  const model = dopamineModel(isMobile);
  const camera = createCamera();
  const duration = Number(await page.getByRole('slider', { name: 'Timeline' }).getAttribute('max'));
  const wrong: string[] = [];
  const seen = new Set<string>();
  for (let step = 0; step <= 30; step += 1) {
    const time = Math.round((duration * step * 100) / 30) / 100;
    await goTo(page, time);
    const { tips, width, height, pose, chart } = await stage(page).evaluate((element) => {
      const frame = element.getBoundingClientRect();
      return {
        width: frame.width,
        height: frame.height,
        pose: JSON.parse(element.dataset.view!) as CameraPose,
        chart: element.querySelector('[data-panel]')!.getBoundingClientRect().left - frame.left,
        tips: [...element.querySelectorAll<SVGGElement>('[data-names]')]
          .filter((group) => Number(group.style.opacity) > 0.2)
          .map((group) => {
            const box = group.querySelector('[class*=leaderEnd]')!.getBoundingClientRect();
            const word = element.querySelector(`[data-label="${group.dataset.names!}"]`)!.getBoundingClientRect();
            return { id: group.dataset.names!, x: box.x + box.width / 2 - frame.left, y: box.y + box.height / 2 - frame.top, right: word.right - frame.left };
          }),
      };
    });
    placeCamera(camera, pose, width / height);
    for (const { id, x, y, right } of tips) {
      seen.add(id);
      const ray = new Raycaster();
      ray.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
      const thing = thingAt(model, ray, time);
      if (thing !== (id === 'noJuice' ? 'juice' : id)) wrong.push(`${id} ends on ${thing} at ${time} s`);
      if (right > chart) wrong.push(`${id} is covered by the chart at ${time} s`);
    }
  }
  expect(wrong).toEqual([]);
  expect([...seen].sort()).toEqual(isMobile ? ['neuron'] : ['juice', 'light', 'neuron', 'noJuice']);
});

test('the chart uncovers the spikes in step with the scene, row by row while the light is learned', async ({ page }) => {
  await openPaused(page);
  for (const [phase, block] of [['baseline', 0], ['surprise', 1], ['learning', 2], ['predicted', 3], ['omission', 4]] as const) {
    const time = Math.round((phaseRange(dopaminePredictionError, phase).start + 3.6) * 100) / 100;
    await goTo(page, time);
    const { share, row } = chartAt(time);
    const chart = await readChart(page);
    expect(chart.block).toBe(block);
    expect(chart.marks).toEqual(chart.rows.map((_, item) => rowSpikes(block, item).length));
    chart.rows.forEach((width, item) => expect(width).toBeCloseTo(phase !== 'learning' || item === row ? share : item < row ? 1 : 0, 1));
    expect(chart.outcomes).toBe(0);
  }
  await goTo(page, 45);
  const { outcomes, curves, block } = await readChart(page);
  expect([outcomes, block, ...curves]).toEqual([1, undefined, 1, 1, 1]);
});

test('the chart names the three cases and how the neuron answers each', async ({ page }) => {
  await openPaused(page);
  /** Returns all words that can be read in the chart now. */
  const words = () =>
    panel(page).evaluate((element) =>
      [...element.querySelectorAll('text')]
        .filter((word) => {
          for (let part: Element | null = word; part && part !== element; part = part.parentElement) if (Number((part as SVGElement).style.opacity || 1) < 0.9) return false;
          return true;
        })
        .map((word) => word.textContent),
    );
  const { labels } = dopaminePredictionError;
  for (const [phase, answer] of [['surprise', labels.more], ['predicted', labels.unchanged], ['omission', labels.less]] as const) {
    const { start } = phaseRange(dopaminePredictionError, phase);
    await goTo(page, start + 3.5);
    expect((await words()).join('|'), 'nothing is said before the juice is due').not.toContain(answer.en);
    await goTo(page, start + 6);
    expect((await words()).join('|')).toContain(answer.en);
  }
  await goTo(page, 45);
  const last = (await words()).join('|');
  for (const { en } of [labels.surprising, labels.expected, labels.missed]) expect(last).toContain(en);
  // Every word stays on the glass.
  const outside = await panel(page).evaluate((element) => {
    const glass = element.getBoundingClientRect();
    return [...element.querySelectorAll('text')].filter((word) => {
      const box = word.getBoundingClientRect();
      return box.left < glass.left || box.right > glass.right || box.top < glass.top || box.bottom > glass.bottom;
    }).map((word) => word.textContent);
  });
  expect(outside).toEqual([]);
});

test('no line of the chart runs through its words', async ({ page }) => {
  await openPaused(page);
  const crossed = new Set<string>();
  for (const time of [4, 11, 17, 28, 35, 45]) {
    await goTo(page, time);
    const found = await panel(page).evaluate((element) => {
      const visible = (part: Element): boolean => !part.closest('[style*="opacity: 0;"]');
      const lines = [...element.querySelectorAll<SVGPathElement>('[class*=guide], [data-part=head]')].filter(visible);
      return [...element.querySelectorAll('text')].filter(visible).filter((word) => {
        const box = word.getBoundingClientRect();
        return lines.some((line) => {
          const matrix = line.getScreenCTM()!;
          const length = line.getTotalLength();
          return Array.from({ length: 121 }, (_, step) => line.getPointAtLength((length * step) / 120).matrixTransform(matrix)).some(
            ({ x, y }) => x > box.left && x < box.right && y > box.top + 3 && y < box.bottom - 3,
          );
        });
      }).map((word) => word.textContent);
    });
    found.forEach((word) => crossed.add(`${word} at ${time} s`));
  }
  expect([...crossed]).toEqual([]);
});

test('the same moment gives the same picture, however it was reached', async ({ page }) => {
  await openPaused(page);
  const moment = Math.round((omissionDue + 0.3) * 100) / 100;
  await goTo(page, moment);
  const first = await stage(page).screenshot();
  await goTo(page, 20);
  await page.getByRole('slider', { name: 'Speed' }).fill('0.1');
  await goTo(page, moment);
  expect(await largestDifference(page, first, await stage(page).screenshot())).toBeLessThanOrEqual(3);
});

test('without 3D graphics the flat drawing teaches the same steps', async ({ page }) => {
  await withoutWebGL(page);
  await openPaused(page);
  await page.getByRole('slider', { name: 'Timeline' }).fill('12.7');
  await expect(page.locator('main button svg [class*=rasterTick]').first()).toBeAttached();
  await expect(stage(page)).toHaveCount(0);
});
