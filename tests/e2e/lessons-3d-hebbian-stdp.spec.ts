/**
 * End-to-end tests for the 3D scene about Hebb and STDP: labels that point at the right thing, a graph that keeps in step
 * with the neurons and stays readable, and the flat drawing where the browser has no 3D graphics.
 */
import { expect, test, type Page } from '@playwright/test';
import { Raycaster, Vector2 } from 'three';
import { hebbianStdp, phaseRange } from '../../src/data/lessons/index.ts';
import { hebbianShapes } from '../../src/features/lessons/scenes/hebbianShapes.ts';
import { LABEL_IDS, NARROW_LABELS, partAtRay } from '../../src/features/lessons/scenes/hebbianStage.ts';
import { change, interval, PAIRS } from '../../src/features/lessons/scenes/stdpModel.ts';
import type { CameraPose } from '../../src/features/lessons/stage3d/cameraPath.ts';
import { createCamera, placeCamera } from '../../src/features/lessons/stage3d/projection.ts';
import { largestDifference } from './support/pixels.ts';
import { withoutWebGL } from './support/webgl.ts';

const stage = (page: Page) => page.locator('[data-stage="3d"]');
const panel = (page: Page) => page.locator('[data-panel="timing"]');
const phase = (id: (typeof hebbianStdp.phases)[number]['id']) => phaseRange(hebbianStdp, id);

/** Opens the scene and pauses it once it is drawn. */
async function openPaused(page: Page) {
  await page.goto('./#/lessons/hebbian-stdp');
  await page.getByRole('button', { name: /^(Pause|Tạm dừng)$/ }).click();
  await page.evaluate(() => document.fonts.ready);
}

/** Moves to a moment and waits until it is drawn. */
async function goTo(page: Page, time: number) {
  await page.getByRole('slider', { name: /^(Timeline|Thanh thời gian)$/ }).fill(time.toFixed(2));
  await expect.poll(async () => Math.abs(Number(await stage(page).getAttribute('data-shown')) - time)).toBeLessThan(0.012);
}

/** Reads the moving parts of the graph, in pixels of the drawing. */
const readGraph = (page: Page) =>
  panel(page).evaluate((element) => {
    const find = (part: string) => element.querySelector<SVGGraphicsElement>(`[data-moves="${part}"]`)!;
    /** Horizontal place of a row's spike. */
    const spike = (side: string) => find(side).transform.baseVal.getItem(0).matrix.e;
    const lit = (side: string) => Number((find(side).lastElementChild as SVGElement).style.opacity);
    return {
      width: element.querySelector('svg')!.clientWidth,
      reading: find('reading').textContent,
      sender: { x: spike('sender'), lit: lit('sender') },
      receiver: { x: spike('receiver'), lit: lit('receiver') },
      dot: { x: Number(find('dot').getAttribute('cx')), y: Number(find('dot').getAttribute('cy')) },
      zero: Number(element.querySelector('line[class*=axis]')!.getAttribute('y1')),
      opposite: Number(find('opposite').style.opacity),
    };
  });

test('every line on the page ends on the thing that its label names, clear of the graph', async ({ page, isMobile }) => {
  test.slow();
  await openPaused(page);
  const shapes = hebbianShapes(isMobile ? 'light' : 'full');
  const camera = createCamera();
  const duration = Number(await page.getByRole('slider', { name: 'Timeline' }).getAttribute('max'));
  const wrong: string[] = [];
  const seen = new Set<string>();
  for (let step = 0; step <= 30; step += 1) {
    const time = Math.round((duration * step * 100) / 30) / 100;
    await goTo(page, time);
    const { tips, width, height, pose, graph } = await stage(page).evaluate((element) => {
      const frame = element.getBoundingClientRect();
      return {
        width: frame.width,
        height: frame.height,
        pose: JSON.parse(element.dataset.view!) as CameraPose,
        graph: element.querySelector('[data-panel]')!.getBoundingClientRect().left - frame.left,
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
      if (right > graph) wrong.push(`${id} is covered by the graph at ${time} s`);
      // The dashed line of the first size lies on top of everything; unit tests check its place.
      if (id === 'atFirst') continue;
      const ray = new Raycaster();
      ray.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
      const part = partAtRay(shapes, ray, time, isMobile);
      if (part !== (id === 'sender' || id === 'receiver' ? id : 'synapse')) wrong.push(`${id} ends on ${part} at ${time} s`);
    }
  }
  expect(wrong).toEqual([]);
  expect([...seen].sort()).toEqual([...(isMobile ? NARROW_LABELS : LABEL_IDS)].sort());
});

test('the graph shows the same order as the neurons, and the point below the spike of B', async ({ page }) => {
  await openPaused(page);
  const { labels } = hebbianStdp;
  for (const id of ['before', 'after', 'window', 'variety'] as const) {
    const { start, end } = phase(id);
    const pair = PAIRS.filter(({ sender }) => sender > start && sender < end)[1]!;
    for (const [side, moment] of [['sender', pair.sender], ['receiver', pair.receiver]] as const) {
      const time = Math.round((moment + 0.12) * 100) / 100;
      await goTo(page, time);
      const graph = await readGraph(page);
      const gap = interval(time);
      expect(graph[side].lit, `${side} lights up in "${id}"`).toBeGreaterThan(0.9);
      expect(graph[side === 'sender' ? 'receiver' : 'sender'].lit).toBeLessThan(0.2);
      expect(graph.sender.x).toBeCloseTo(graph.width / 2, 1);
      expect(Math.sign(graph.receiver.x - graph.sender.x)).toBe(Math.sign(gap));
      expect(graph.dot.x).toBeCloseTo(graph.receiver.x, 1);
      expect(Math.sign(graph.zero - graph.dot.y)).toBe(Math.sign(change(gap)));
      expect(graph.reading).toBe(`${gap > 0 ? labels.senderFirst.en : labels.receiverFirst.en} ${Math.abs(Math.round(gap))}\u00a0ms`);
    }
  }
  expect((await readGraph(page)).opposite).toBe(1);
});

// The words have different lengths in both languages, so they need different room.
for (const locale of ['en-US', 'vi-VN']) {
  test.describe(locale, () => {
    test.use({ locale });

    test('the graph has a zero in the middle, its unit beside a number, and all words on the glass', async ({ page }) => {
      await openPaused(page);
      await goTo(page, phase('variety').start + 4);
      const { words, glass, middle } = await panel(page).evaluate((element) => {
        const { left, right, top, bottom } = element.getBoundingClientRect();
        const chart = element.querySelector('svg')!.getBoundingClientRect();
        return {
          glass: { left, right, top, bottom },
          middle: chart.left + chart.width / 2,
          words: [...element.querySelectorAll('text')].map((word) => {
            const box = word.getBoundingClientRect();
            return { text: word.textContent, left: box.left, right: box.right, top: box.top, bottom: box.bottom };
          }),
        };
      });
      const zero = words.find(({ text }) => text === '0')!;
      expect(Math.abs((zero.left + zero.right) / 2 - middle)).toBeLessThan(2);
      expect(words.filter(({ text }) => /^\+\d+ ms$/.test(text))).toHaveLength(1);
      expect(words.filter((box) => box.left < glass.left || box.right > glass.right || box.top < glass.top || box.bottom > glass.bottom).map(({ text }) => text)).toEqual([]);
      const covered = words.flatMap((a, index) => words.slice(index + 1).filter((b) => a.left < b.right && b.left < a.right && a.top + 2 < b.bottom - 2 && b.top + 2 < a.bottom - 2).map((b) => `${a.text} / ${b.text}`));
      expect(covered).toEqual([]);
    });

    test('no line of the graph runs through its words', async ({ page }) => {
      await openPaused(page);
      const crossed = new Set<string>();
      const sweep = phase('window');
      for (const time of [12, 21, sweep.start + 1.3, ...Array.from({ length: 8 }, (_, step) => sweep.start + 1.5 + step), phase('variety').start + 4]) {
        await goTo(page, time);
        const found = await panel(page).evaluate((element) => {
          const visible = (part: Element): boolean => !part.closest('[style*="opacity: 0;"]');
          const lines = [...element.querySelectorAll<SVGGeometryElement>('[class*=guide], [class*=curve], [class*=opposite], [class*=spike]')].filter(visible);
          return [...element.querySelectorAll('text')].filter(visible).filter((word) => {
            const box = word.getBoundingClientRect();
            return lines.some((line) => {
              const matrix = line.getScreenCTM()!;
              const length = line.getTotalLength();
              return Array.from({ length: 241 }, (_, step) => line.getPointAtLength((length * step) / 240).matrixTransform(matrix)).some(
                ({ x, y }) => x > box.left && x < box.right && y > box.top + 3 && y < box.bottom - 3,
              );
            });
          }).map((word) => word.textContent);
        });
        found.forEach((word) => crossed.add(`${word} at ${time} s`));
      }
      expect([...crossed]).toEqual([]);
    });
  });
}

test('the same moment gives the same picture, however it was reached', async ({ page }) => {
  await openPaused(page);
  const moment = 12.3;
  // The browser may round a pixel of the graph's thin curves differently each time, so the graph is compared by its content.
  const graph = () => panel(page).evaluate((element) => element.outerHTML);
  const picture = () => stage(page).screenshot({ mask: [panel(page)] });
  await goTo(page, moment);
  const first = { picture: await picture(), graph: await graph() };
  await goTo(page, 31);
  expect(await graph()).not.toBe(first.graph);
  await page.getByRole('slider', { name: 'Speed' }).fill('2');
  await goTo(page, moment);
  expect(await graph()).toBe(first.graph);
  expect(await largestDifference(page, first.picture, await picture())).toBeLessThanOrEqual(3);
});

test('without 3D graphics the flat drawing teaches the same steps', async ({ page }) => {
  await withoutWebGL(page);
  await openPaused(page);
  await page.getByRole('slider', { name: 'Timeline' }).fill('12');
  const words = page.locator('main button svg text');
  await expect(words.filter({ hasText: hebbianStdp.labels.change.en }).first()).toBeAttached();
  await expect(words.filter({ hasText: /^0$/ }).first()).toBeAttached();
  await expect(stage(page)).toHaveCount(0);
});
