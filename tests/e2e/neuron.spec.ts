/**
 * End-to-end tests for the neuron scenes: playing, slow motion, dragging the timeline and moving between scenes.
 */
import { expect, test, type Page } from '@playwright/test';
import { neuronScenes } from '../../src/data/neuron/index.ts';
import { MAX_FRAME_SECONDS } from '../../src/features/neuron/clock/clock.ts';

const timeline = (page: Page) => page.getByRole('slider', { name: 'Timeline' });
const speed = (page: Page) => page.getByRole('slider', { name: 'Speed' });

/** Returns the current moment of the scene in seconds. */
const now = async (page: Page) => Number(await timeline(page).inputValue());

/** Waits until the scene has reached a moment. */
const reach = (page: Page, time: number) => expect.poll(() => now(page)).toBeGreaterThan(time);

/** Opens the tab and returns the address of every scene. Waits for the list first: reading an empty list would test nothing. */
async function sceneAddresses(page: Page): Promise<string[]> {
  await page.goto('./#/neuron');
  const links = page.getByRole('navigation', { name: 'Scenes' }).getByRole('link');
  await expect(links).toHaveCount(neuronScenes.length);
  return links.evaluateAll((all) => all.map((link) => link.getAttribute('href')!));
}

test('a scene plays by itself, stands still while paused, and starts over on request', async ({ page }) => {
  await page.goto('./#/neuron');
  await reach(page, 0.5);
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  const paused = await now(page);
  await page.waitForTimeout(400);
  expect(await now(page)).toBe(paused);

  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await reach(page, paused + 0.3);
  await timeline(page).fill('20');
  await page.getByRole('button', { name: 'Play from the start' }).click();
  expect(await now(page)).toBeLessThan(5);
  await reach(page, 0.3);
});

test('changing the speed while playing neither jumps nor restarts', async ({ page }) => {
  await page.goto('./#/neuron/action-potential');
  await timeline(page).fill('10');
  // Read the moment right before and right after the change, inside the page, so that no time is lost in between.
  const [before, after] = await page.evaluate(() => {
    const [time, rate] = document.querySelectorAll<HTMLInputElement>('input[type=range]');
    const first = Number(time!.value);
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(rate, '0.1');
    rate!.dispatchEvent(new Event('input', { bubbles: true }));
    return [first, Number(time!.value)];
  });
  expect(before).toBeGreaterThanOrEqual(10);
  expect(after).toBeCloseTo(before, 5);
  await expect(speed(page)).toHaveAttribute('aria-valuetext', '0.1×');

  const slowStart = await now(page);
  await page.waitForTimeout(1500);
  const slowAdvance = (await now(page)) - slowStart;
  expect(slowAdvance).toBeGreaterThan(0.02);
  expect(slowAdvance).toBeLessThan(0.8);
});

test('a slow device shows fewer frames, but the scene still takes its normal time', async ({ page }) => {
  await page.goto('./#/neuron');
  await expect(timeline(page)).toBeVisible();
  const { played, frames } = await page.evaluate(async () => {
    const slider = document.querySelector<HTMLInputElement>('input[type=range]')!;
    /** Keeps the page busy, so that it reaches only about three frames per second. */
    const stall = () => {
      const end = performance.now() + 300;
      while (performance.now() < end);
    };
    /** Waits for the next frame and returns its time, the same one that the animation gets. */
    const nextFrame = () => new Promise<number>(requestAnimationFrame);
    let previous = await nextFrame();
    const start = Number(slider.value);
    const lengths: number[] = [];
    for (let frame = 0; frame < 10; frame += 1) {
      stall();
      const time = await nextFrame();
      lengths.push((time - previous) / 1000);
      previous = time;
    }
    return { played: Number(slider.value) - start, frames: lengths };
  });
  // A busy test machine can add a pause of its own. Beyond the clock's limit such a frame counts as a hidden tab.
  const passed = frames.reduce((sum, length) => sum + Math.min(length, MAX_FRAME_SECONDS), 0);
  expect(passed).toBeGreaterThan(2.9);
  expect(played / passed).toBeGreaterThan(0.95);
});

test('the space bar pauses the picture and does not scroll the page', async ({ page }) => {
  await page.goto('./#/neuron');
  await page.getByRole('button', { name: /^Pause the animation/ }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('links and the back button move between scenes, keeping the speed', async ({ page }) => {
  await page.goto('./#/neuron');
  await speed(page).fill('0.5');
  await page.getByRole('link', { name: /^Next/ }).click();
  await expect(page).toHaveURL(/#\/neuron\/action-potential$/);
  await expect(page.getByRole('heading', { level: 2, name: 'Action potential' })).toBeFocused();
  expect(await now(page)).toBeLessThan(5);
  await expect(speed(page)).toHaveValue('0.5');

  await page.getByRole('navigation', { name: 'Scenes' }).getByRole('link', { name: /synapse/i }).click();
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Crossing a synapse');
  await page.goBack();
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Action potential');
  await page.goBack();
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Parts of a neuron');
});

test('switching the language keeps the scene, the moment and the pause', async ({ page }) => {
  await page.goto('./#/neuron/synapse');
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await timeline(page).fill('12');
  await expect(page.getByRole('heading', { level: 3, name: 'Vesicles release' })).toBeVisible();
  await page.getByRole('button', { name: 'Switch to Vietnamese' }).click();
  await expect(page.getByRole('heading', { level: 3, name: 'Các túi thả chất dẫn truyền' })).toBeVisible();
  await expect(page.getByRole('slider', { name: 'Tiến trình' })).toHaveValue('12');
  await expect(page.getByRole('button', { name: 'Phát', exact: true })).toBeVisible();
});

test('every scene fits the screen and stops at its end', async ({ page }) => {
  for (const address of await sceneAddresses(page)) {
    await page.goto(`./${address}`);
    const scene = neuronScenes.find(({ id }) => address.endsWith(id))!;
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(scene.title.en);
    const end = Number(await timeline(page).getAttribute('max'));
    await timeline(page).fill(String(end - 0.2));
    await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
    expect(await now(page)).toBeCloseTo(end, 1);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `${address}`).toBeLessThanOrEqual(0);
  }
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('picture, controls and the start of the explanation are visible without scrolling', async ({ page }) => {
    for (const address of await sceneAddresses(page)) {
      await page.goto(`./${address}`);
      const scene = neuronScenes.find(({ id }) => address.endsWith(id))!;
      await expect(page.getByRole('heading', { level: 2 })).toHaveText(scene.title.en);
      const picture = (await page.getByRole('button', { name: /the animation/ }).boundingBox())!;
      const play = (await page.getByRole('button', { name: /^(Play|Pause)$/ }).boundingBox())!;
      const rate = (await speed(page).boundingBox())!;
      const title = (await page.getByRole('heading', { level: 3 }).first().boundingBox())!;
      const tabs = (await page.getByRole('navigation', { name: 'Main' }).boundingBox())!;
      // The first line of the text is as tall as the title and follows right below it.
      const firstLine = title.y + title.height * 2;
      const order = [picture.y, picture.y + picture.height, play.y, rate.y, title.y, firstLine, tabs.y];
      expect(order, `${address}`).toEqual([...order].sort((a, b) => a - b));
      expect(picture.height, `${address}`).toBeGreaterThan(300);
    }
  });
});

/** Browser windows on which nothing may need scrolling, from a phone with its address bar to a laptop. */
const FIRST_SCREENS = [
  { width: 390, height: 664 },
  { width: 390, height: 844 },
  { width: 1024, height: 600 },
  { width: 1366, height: 650 },
  { width: 1440, height: 900 },
];

/** Moments that are measured, spread over the whole scene. */
const MOMENTS = 30;

/**
 * Looks at a scene's picture at many moments and returns everything that is hard to read, as short descriptions:
 * letters that are too small, texts that leave the picture or cover each other, ions that do not hold their symbol.
 */
async function findUnreadable(page: Page): Promise<string[]> {
  return page.evaluate(async (count) => {
    const problems = new Set<string>();
    const slider = document.querySelector<HTMLInputElement>('input[type=range]')!;
    /** Returns how visible an element is, from its own and all outer opacities. */
    const visibility = (element: Element) => {
      let result = 1;
      for (let node: Element | null = element; node && node.tagName !== 'BUTTON'; node = node.parentElement) {
        result *= Number(getComputedStyle(node).opacity);
      }
      return result;
    };
    await document.fonts.ready;
    for (let step = 0; step <= count; step += 1) {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(slider, String((Number(slider.max) * step) / count));
      slider.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const picture = document.querySelector('main button svg')!;
      const frame = picture.getBoundingClientRect();
      const texts = [...picture.querySelectorAll('text')].filter((text) => visibility(text) > 0.25);
      const words: { name: string; box: DOMRect }[] = [];
      for (const text of texts) {
        const name = text.textContent;
        const scale = text.getScreenCTM()!.a;
        const size = parseFloat(getComputedStyle(text).fontSize) * scale;
        const ball = text.parentElement!.querySelector('circle');
        const charge = text.querySelector('[class*=ionCharge]');
        if (ball && charge instanceof SVGTSpanElement) {
          // An ion: the first and last corner of its symbol lie inside the ball, and the charge is not tiny.
          const [first, last] = [text.getStartPositionOfChar(0), text.getEndPositionOfChar(text.getNumberOfChars() - 1)];
          const chargeSize = parseFloat(getComputedStyle(charge).fontSize);
          const reach = Math.max(Math.hypot(first.x, first.y), Math.hypot(last.x, last.y - chargeSize * 0.62));
          if (reach > ball.r.baseVal.value - 0.5) problems.add(`${name} leaves its ball: ${reach.toFixed(1)}`);
          if (chargeSize * scale < 8.25) problems.add(`${name} has a charge of ${(chargeSize * scale).toFixed(1)}px`);
          continue;
        }
        if (size < 11.95) problems.add(`"${name}" is ${size.toFixed(1)}px`);
        const box = text.getBoundingClientRect();
        if (box.left < frame.left || box.right > frame.right || box.top < frame.top - 4 || box.bottom > frame.bottom + 4) {
          problems.add(`"${name}" leaves the picture`);
        }
        words.push({ name, box });
      }
      words.forEach(({ name, box }, index) => {
        for (const other of words.slice(index + 1)) {
          // Line boxes are taller than letters, so a small vertical overlap is not visible.
          const across = Math.min(box.right, other.box.right) - Math.max(box.left, other.box.left);
          const down = Math.min(box.bottom, other.box.bottom) - Math.max(box.top, other.box.top);
          if (across > 0.5 && down > box.height * 0.3) problems.add(`"${name}" covers "${other.name}"`);
        }
      });
    }
    return [...problems];
  }, MOMENTS);
}

for (const size of FIRST_SCREENS) {
  for (const locale of ['en-US', 'vi-VN']) {
    test.describe(`first screen at ${size.width}×${size.height}, ${locale}`, () => {
      test.use({ viewport: size, locale });

      test('shows picture, controls and the longest explanation, all readable', async ({ page }) => {
        await page.goto('./#/neuron');
        for (const { id, title } of neuronScenes) {
          await page.evaluate((hash) => (window.location.hash = hash), `#/neuron/${id}`);
          await expect(page.getByRole('heading', { level: 2 })).toHaveText(locale === 'vi-VN' ? title.vi : title.en);
          const { hidden, scrolled } = await page.evaluate(() => {
            const nav = document.querySelector('header nav')!;
            const bar = getComputedStyle(nav).position === 'fixed' ? nav.getBoundingClientRect().top : window.innerHeight;
            const top = document.querySelector('header')!.getBoundingClientRect().height;
            // The explanations of all steps lie on top of each other, so this includes the longest one.
            const parts = document.querySelectorAll('main button svg, main input[type=range], main h3 ~ p, main article h3');
            const outside = [...parts]
              .filter((part) => !part.closest('section'))
              .map((part) => ({ part: part.textContent || part.tagName, box: part.getBoundingClientRect() }))
              .filter(({ box }) => box.bottom > bar || box.top < top)
              .map(({ part, box }) => `${part.slice(0, 30)}: ${Math.round(box.top)}–${Math.round(box.bottom)} of ${Math.round(bar)}`);
            return { hidden: outside, scrolled: window.scrollY };
          });
          expect.soft(hidden, id).toEqual([]);
          // In a row that scrolls sideways, the open scene has to be in sight as well.
          const current = page.locator('main ol a[aria-current]');
          const [link, row] = [(await current.boundingBox())!, (await page.locator('main ol').boundingBox())!];
          expect.soft(link.x, id).toBeGreaterThanOrEqual(row.x - 1);
          expect.soft(link.x + link.width, id).toBeLessThanOrEqual(Math.min(size.width, row.x + row.width) + 1);
          expect(scrolled).toBe(0);
          expect.soft(await findUnreadable(page), id).toEqual([]);
        }
      });
    });
  }
}

test('no line or branch runs through the words of the charts and of the learning scene', async ({ page }) => {
  for (const id of ['hebbian-stdp', 'dopamine-prediction-error']) {
    await page.goto(`./#/neuron/${id}`);
    await expect(timeline(page)).toBeVisible();
    const crossed = await page.evaluate(async (count) => {
      const found = new Set<string>();
      const slider = document.querySelector<HTMLInputElement>('input[type=range]')!;
        await document.fonts.ready;
      for (let step = 0; step <= count; step += 1) {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(slider, String((Number(slider.max) * step) / count));
        slider.dispatchEvent(new Event('input', { bubbles: true }));
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        const picture = document.querySelector('main button svg')!;
        const lines = [...picture.querySelectorAll<SVGGeometryElement>('[class*=guide], [class*=playhead], [class*=cellEdge]')];
        const words = [...picture.querySelectorAll<SVGTextElement>('[class*=chartTitle], [class*=_label], [class*=verdict]')];
        for (const word of words) {
          // The word, or a group around it, may be faded out.
          if (word.closest('[opacity="0"]')) continue;
          const box = word.getBBox();
          // Points over the height of the small letters, along the whole word.
          const points = Array.from({ length: 41 }, (_, index) => index).flatMap((index) =>
            [0.3, 0.5, 0.72].map((share) => new DOMPoint(box.x + (box.width * index) / 40, box.y + box.height * share)),
          );
          const hit = lines.some((line) => {
            const edge = line.getBBox();
            // Only what comes close is worth a precise look. A straight line has no area, so its box is compared.
            if (edge.x > box.x + box.width || edge.x + edge.width < box.x) return false;
            if (edge.y > box.y + box.height * 0.8 || edge.y + edge.height < box.y + box.height * 0.25) return false;
            return line.tagName === 'line' || points.some((point) => (line).isPointInFill(point));
          });
          if (hit) found.add(word.textContent);
        }
      }
      return [...found];
    }, MOMENTS);
    expect(crossed, id).toEqual([]);
  }
});

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });

    test('the numbers in the list of scenes have enough contrast, also while hovered', async ({ page }) => {
      await page.goto('./#/neuron/synapse');
      const links = page.getByRole('navigation', { name: 'Scenes' }).getByRole('link');
      await expect(links).toHaveCount(neuronScenes.length);
      for (const index of [2, 3]) {
        for (const hovered of [false, true]) {
          if (hovered) await links.nth(index).hover();
          else await page.mouse.move(0, 0);
          const ratio = () =>
            links.nth(index).evaluate((link) => {
              const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
              /** Paints colours over each other and returns the luminance of the result. */
              const luminance = (...colors: [color: string, alpha: number][]) => {
                for (const [color, alpha] of colors) {
                  context.globalAlpha = alpha;
                  context.fillStyle = color;
                  context.fillRect(0, 0, 1, 1);
                }
                const [red, green, blue] = [...context.getImageData(0, 0, 1, 1).data].map((value) => {
                  const share = value / 255;
                  return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
                });
                return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!;
              };
              const number = getComputedStyle(link.querySelector('span')!);
              const ground: [string, number][] = [
                [getComputedStyle(document.body).backgroundColor, 1],
                [getComputedStyle(link).backgroundColor, 1],
              ];
              const back = luminance(...ground);
              const front = luminance(...ground, [number.color, Number(number.opacity)]);
              return (Math.max(front, back) + 0.05) / (Math.min(front, back) + 0.05);
            });
          await expect.poll(ratio, { message: `link ${index + 1}, hovered: ${hovered}` }).toBeGreaterThanOrEqual(4.5);
        }
      }
    });
  });
}

test('a source opens in a new tab, so the scene stays open', async ({ page, context }) => {
  // The page behind the link is not needed, and tests must not depend on other sites.
  await context.route(/^https:/, (route) => route.fulfill({ contentType: 'text/html', body: 'source' }));
  await page.goto('./#/neuron/action-potential');
  const opened = context.waitForEvent('page');
  await page.getByRole('link', { name: /^Ionic Mechanisms and Action Potentials/ }).click();
  expect((await opened).url()).toMatch(/^https:/);
  await expect(page).toHaveURL(/#\/neuron\/action-potential$/);
});
