/**
 * End-to-end tests for the lesson scenes: playing, changing the speed, dragging the timeline and moving between scenes.
 */
import { expect, test, type Page } from '@playwright/test';
import { dopaminePredictionError, hebbianStdp, ltpLtd, lessonScenes, openChapters, phaseRange, synapse, type LessonScene } from '../../src/data/lessons/index.ts';
import { MAX_FRAME_SECONDS } from '../../src/features/lessons/clock/clock.ts';
import { CROSSING, TESTS } from '../../src/features/lessons/scenes/plasticityModel.ts';
import { CALCIUM_DEPARTURES, CALCIUM_SECONDS } from '../../src/features/lessons/scenes/synapseModel.ts';
import { withoutWebGL } from './support/webgl.ts';

const timeline = (page: Page) => page.getByRole('slider', { name: 'Timeline' });
const speed = (page: Page) => page.getByRole('slider', { name: 'Speed' });

/** Returns the current moment of the scene in seconds. */
const now = async (page: Page) => Number(await timeline(page).inputValue());

/** Waits until the scene has reached a moment. */
const reach = (page: Page, time: number) => expect.poll(() => now(page)).toBeGreaterThan(time);

/** The address of the first scene, for tests that work with any scene. */
const FIRST = `./#/lessons/${lessonScenes[0].id}`;

/** The menu of scenes. On small screens its chapters are in a panel. */
const menu = (page: Page) => page.getByRole('navigation', { name: /^(Scenes|Các cảnh)$/ });

/** The button that opens the panel. It is not there where the menu stands beside the picture. */
const chooser = (page: Page) => page.getByRole('button', { name: /^(Choose a scene|Chọn cảnh)/ });

/** Opens the panel of the menu if there is one. */
async function showMenu(page: Page) {
  await expect(menu(page)).toBeVisible();
  if (await chooser(page).isVisible()) await chooser(page).click();
}

/** Opens the overview and returns the address of every scene. Waits for the list first: reading an empty list would test nothing. */
async function sceneAddresses(page: Page): Promise<string[]> {
  await page.goto('./#/lessons');
  const links = page.locator('main ol').getByRole('link');
  await expect(links).toHaveCount(lessonScenes.length);
  return links.evaluateAll((all) => all.map((link) => link.getAttribute('href')!));
}

/** Helpers that the measurements below use inside the page. */
interface Probe {
  /** Returns how visible an element is, from its own and all outer opacities. */
  visibility: (element: Element) => number;
  /**
   * Moves the timeline and waits until React has put that moment into the page. It does not wait for the screen:
   * reading positions makes the browser compute the layout anyway, and painting hundreds of moments in software
   * is what takes long on a busy machine. A 3D stage places its labels while it draws, so there it waits for the drawing.
   */
  seek: (time: number) => Promise<void>;
}

/** The browser's window, with the helpers that `openScene` adds. */
type ProbedWindow = Window & { probe: Probe };

/** Opens a scene, waits for its fonts, pauses it, and adds the helpers for measuring its picture to the page. */
async function openScene(page: Page, { id, title }: LessonScene, vietnamese = false) {
  await page.goto(`./#/lessons/${id}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(vietnamese ? title.vi : title.en);
  // Pressed inside the page: a real click first scrolls the button into view, and some tests check that nothing scrolls.
  await page
    .getByRole('button', { name: vietnamese ? 'Tạm dừng' : 'Pause', exact: true })
    .evaluate((button: HTMLButtonElement) => button.click());
  await page.evaluate(async () => {
    const slider = document.querySelector<HTMLInputElement>('input[type=range]')!;
    const value = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!;
    (window as unknown as ProbedWindow).probe = {
      visibility: (element) => {
        let result = 1;
        for (let node: Element | null = element; node && node.tagName !== 'BUTTON'; node = node.parentElement) {
          result *= Number(getComputedStyle(node).opacity);
        }
        return result;
      },
      seek: async (time) => {
        value.set!.call(slider, String(time));
        slider.dispatchEvent(new Event('input', { bubbles: true }));
        await new Promise((done) => setTimeout(done));
        const stage = document.querySelector<HTMLElement>('[data-stage="3d"]');
        while (stage && Math.abs(Number(stage.dataset.shown) - Number(slider.value)) > 0.002) await new Promise(requestAnimationFrame);
      },
    };
    await document.fonts.ready;
  });
}

/** Whether a screen is one of a phone, upright or sideways. */
const isPhone = ({ width, height }: { width: number; height: number }) => Math.min(width, height) < 500;

/**
 * Sets the screen size for the tests of a group. As they bring their own size, they run in one project only:
 * phone sizes on the emulated phone, all others on the desktop.
 */
function useScreen(viewport: { width: number; height: number }) {
  test.use({ viewport });
  test.skip(({ isMobile }) => isMobile !== isPhone(viewport), 'runs in the other project');
}

test('a scene plays by itself, stands still while paused, and starts over on request', async ({ page }) => {
  await page.goto(FIRST);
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

test('changing the speed while playing neither jumps nor restarts, and takes effect at once', async ({ page }) => {
  await page.goto('./#/lessons/action-potential');
  // The scene starts with its first picture.
  await reach(page, 0);
  await timeline(page).fill('10');
  for (const chosen of [0.5, 2]) {
    // Read the moment right before and right after the change, inside the page, so that no time is lost in between.
    const { before, after, played, passed } = await page.evaluate(async ({ rate, limit }) => {
      const [time, slider] = document.querySelectorAll<HTMLInputElement>('input[type=range]');
      /** Waits for the next frame and returns its time, the same one that the animation gets. */
      const nextFrame = () => new Promise<number>(requestAnimationFrame);
      await nextFrame();
      const first = Number(time!.value);
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(slider, String(rate));
      slider!.dispatchEvent(new Event('input', { bubbles: true }));
      const second = Number(time!.value);
      let previous = await nextFrame();
      const start = Number(time!.value);
      let sum = 0;
      while (sum < 2) {
        const now = await nextFrame();
        // Beyond the clock's limit, a frame counts as a hidden tab.
        sum += Math.min((now - previous) / 1000, limit);
        previous = now;
      }
      return { before: first, after: second, played: Number(time!.value) - start, passed: sum };
    }, { rate: chosen, limit: MAX_FRAME_SECONDS });
    expect(before).toBeGreaterThanOrEqual(10);
    expect(after).toBeCloseTo(before, 5);
    await expect(speed(page)).toHaveAttribute('aria-valuetext', `${chosen}×`);
    expect(played / passed / chosen, `pace at ${chosen}×`).toBeGreaterThan(0.95);
    expect(played / passed / chosen, `pace at ${chosen}×`).toBeLessThan(1.05);
  }
});

test('the keyboard reaches half, normal and double speed exactly', async ({ page }) => {
  await page.goto(FIRST);
  await expect(speed(page)).toHaveValue('1');
  await speed(page).focus();
  for (const [key, value] of [['Home', '0.5'], ['ArrowRight', '0.75'], ['ArrowRight', '1'], ['ArrowUp', '1.25'], ['End', '2'],
    ['ArrowRight', '2'], ['ArrowLeft', '1.75'], ['ArrowLeft', '1.5'], ['ArrowDown', '1.25'], ['ArrowLeft', '1']] as const) {
    await page.keyboard.press(key);
    await expect(speed(page)).toHaveValue(value);
    await expect(speed(page)).toHaveAttribute('aria-valuetext', `${value}×`);
  }
});

test('a slow device shows fewer frames, but the scene still takes its normal time', async ({ page }) => {
  await page.goto(FIRST);
  // The scene starts with its first picture.
  await reach(page, 0);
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
  await page.goto(FIRST);
  await page.getByRole('button', { name: /^Pause the animation/ }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('links and the back button move between scenes, keeping the speed', async ({ page }) => {
  await page.goto(FIRST);
  await speed(page).fill('0.5');
  await page.getByRole('link', { name: /^Next/ }).click();
  await expect(page).toHaveURL(/#\/lessons\/neuron-types$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Neurons come in many shapes' })).toBeFocused();
  expect(await now(page)).toBeLessThan(5);
  await expect(speed(page)).toHaveValue('0.5');

  await showMenu(page);
  await menu(page).getByRole('button', { name: 'Chapter 2: Connections and learning' }).click();
  await menu(page).getByRole('link', { name: 'Crossing a synapse' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Crossing a synapse');
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Neurons come in many shapes');
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Parts of a neuron');
});

test('the overview leads to every scene, and back to where the visitor left it', async ({ page }) => {
  await page.goto('./#/lessons');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(openChapters.map(({ title }) => title.en));
  const last = lessonScenes.at(-1)!;
  const link = page.locator('main ol').getByRole('link', { name: last.title.en });
  await link.click();
  await expect(page.getByRole('heading', { level: 1, name: last.title.en })).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await menu(page).getByRole('link', { name: 'All chapters' }).click();
  await expect(page).toHaveURL(/#\/lessons$/);
  await expect(link).toBeFocused();
  // In sight, and not below the tab bar of phones.
  const box = (await link.boundingBox())!;
  expect(box.y).toBeGreaterThan(60);
  expect(box.y + box.height).toBeLessThan(page.viewportSize()!.height - 60);
});

test('the arrows lead from the last scene of a chapter to the next chapter and back', async ({ page }) => {
  await page.goto('./#/lessons/glia');
  await page.getByRole('link', { name: 'Go to the next scene: Crossing a synapse' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Crossing a synapse' })).toBeFocused();
  await showMenu(page);
  await expect(menu(page).getByRole('button', { name: /^Chapter 2/ })).toHaveAttribute('aria-expanded', 'true');
  await expect(menu(page).getByRole('button', { name: /^Chapter 1/ })).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: /^Go to the previous scene/ }).click();
  await expect(page).toHaveURL(/#\/lessons\/glia$/);
});

test('an unknown scene opens the overview and does not trap the back button', async ({ page }) => {
  await page.goto('./#/lessons/myelin');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Myelin and jumping signals');
  await page.evaluate(() => (window.location.hash = '#/lessons/no-such-scene'));
  await expect(page).toHaveURL(/#\/lessons$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lessons');
  await page.goBack();
  await expect(page).toHaveURL(/#\/lessons\/myelin$/);
});

for (const size of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 844, height: 390 }, { width: 768, height: 1024 }, { width: 1024, height: 600 }, { width: 1440, height: 900 }]) {
  for (const locale of ['en-US', 'vi-VN']) {
    test.describe(`overview at ${size.width}×${size.height}, ${locale}`, () => {
      useScreen(size);
      test.use({ locale });

      test('fits the width, and every scene has a finger-sized link whose knot lies on the fibre', async ({ page }) => {
        await page.goto('./#/lessons');
        await expect(page.locator('main ol a')).toHaveCount(lessonScenes.length);
        await page.evaluate(() => document.fonts.ready);
        const { overflow, low, off } = await page.evaluate(() => {
          const links = [...document.querySelectorAll<HTMLElement>('main ol a')];
          return {
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            low: links.filter((link) => link.offsetHeight < 44).length,
            off: links.filter((link) => {
              const knot = link.querySelector('[aria-hidden]')!.getBoundingClientRect();
              const content = link.closest('ol')!.parentElement!;
              const fibre = getComputedStyle(content, '::before');
              const middle = content.getBoundingClientRect().left + parseFloat(fibre.left) + parseFloat(fibre.width) / 2;
              return Math.abs(knot.left + knot.width / 2 - middle) > 1;
            }).length,
          };
        });
        expect(overflow).toBeLessThanOrEqual(0);
        expect(low).toBe(0);
        expect(off).toBe(0);
      });

      test('the signal of the first picture runs inside the axon', async ({ page }) => {
        await page.goto('./#/lessons');
        await expect(page.locator('main ol a')).toHaveCount(lessonScenes.length);
        const distances = await page.evaluate(() => {
          /** Returns a place on a path, given as a share of its length, in pixels of the screen. */
          const place = (path: SVGPathElement, share: number) =>
            path.getPointAtLength(path.getTotalLength() * share).matrixTransform(path.getScreenCTM()!);
          const [picture, moving] = document.querySelectorAll('main section:first-of-type svg');
          // There is one axon for phones and one for wider screens; the group of the other one is not displayed.
          const shown = [...moving!.querySelectorAll('path')].filter((path) => getComputedStyle(path.parentElement!).display !== 'none');
          return shown.flatMap((signal) => {
            const axon = [...picture!.querySelectorAll('path')].find((path) => path.getAttribute('d') === signal.getAttribute('d'))!;
            return [0, 0.25, 0.5, 0.75, 1].map((share) => {
              const [a, b] = [place(signal, share), place(axon, share)];
              return Math.hypot(a.x - b.x, a.y - b.y);
            });
          });
        });
        // Three layers of light, measured at five places.
        expect(distances).toHaveLength(15);
        expect(Math.max(...distances)).toBeLessThan(1);
      });
    });
  }
}

test('switching the language keeps the scene, the moment and the pause', async ({ page }) => {
  await page.goto('./#/lessons/synapse');
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  const moment = String(phaseRange(synapse, 'release').start + 1);
  await timeline(page).fill(moment);
  await expect(page.getByRole('heading', { level: 2, name: 'Vesicles empty out' })).toBeVisible();
  await page.getByRole('button', { name: 'Switch to Vietnamese' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Các túi thả chất dẫn truyền' })).toBeVisible();
  await expect(page.getByRole('slider', { name: 'Thanh thời gian' })).toHaveValue(moment);
  await expect(page.getByRole('button', { name: 'Phát', exact: true })).toBeVisible();
});

test('the overview links to every scene, in the order of the lessons', async ({ page }) => {
  expect(await sceneAddresses(page)).toEqual(lessonScenes.map(({ id }) => `#/lessons/${id}`));
});

// One test for each scene: a single test for all of them needs more time with every scene that is added.
for (const scene of lessonScenes) {
  test(`${scene.id} fits the screen and stops at its end`, async ({ page }) => {
    await page.goto(`./#/lessons/${scene.id}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(scene.title.en);
    // Before its first picture a scene stands still, also at the end of the timeline.
    await expect(page.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
    const end = Number(await timeline(page).getAttribute('max'));
    await timeline(page).fill(String(end - 0.2));
    await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
    expect(await now(page)).toBeCloseTo(end, 1);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test.describe('on a phone', () => {
  useScreen({ width: 390, height: 844 });

  for (const scene of lessonScenes) {
    test(`${scene.id}: picture, controls and the start of the explanation are visible without scrolling`, async ({ page }) => {
      await page.goto(`./#/lessons/${scene.id}`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(scene.title.en);
      const picture = (await page.getByRole('button', { name: /the animation/ }).boundingBox())!;
      const play = (await page.getByRole('button', { name: /^(Play|Pause)$/ }).boundingBox())!;
      const rate = (await speed(page).boundingBox())!;
      const title = (await page.getByRole('heading', { level: 2 }).first().boundingBox())!;
      const tabs = (await page.getByRole('navigation', { name: 'Main' }).boundingBox())!;
      // The first line of the text is as tall as the title and follows right below it.
      const firstLine = title.y + title.height * 2;
      const order = [picture.y, picture.y + picture.height, play.y, rate.y, title.y, firstLine, tabs.y];
      expect(order).toEqual([...order].sort((a, b) => a - b));
      expect(picture.height).toBeGreaterThan(300);
    });
  }
});

/** Browser windows on which nothing may need scrolling, from a phone with its address bar to a laptop. */
const FIRST_SCREENS = [
  { width: 390, height: 664 },
  { width: 390, height: 844 },
  { width: 1024, height: 600 },
  { width: 1366, height: 650 },
  { width: 1440, height: 900 },
  // Tablets, and a small laptop.
  { width: 768, height: 900 },
  { width: 768, height: 1024 },
  { width: 820, height: 1180 },
  { width: 1024, height: 768 },
  // Phones held sideways.
  { width: 740, height: 360 },
  { width: 844, height: 390 },
  { width: 932, height: 430 },
];

/** Moments that are measured, spread over the whole scene. */
const MOMENTS = 30;

/**
 * Looks at a scene's picture at many moments and returns everything that is hard to read, as short descriptions:
 * letters that are too small, texts that leave the picture or cover each other, ions that do not hold their symbol.
 */
async function findUnreadable(page: Page): Promise<string[]> {
  return page.evaluate(async (count) => {
    const { visibility, seek } = (window as unknown as ProbedWindow).probe;
    const problems = new Set<string>();
    const slider = document.querySelector<HTMLInputElement>('input[type=range]')!;
    for (let step = 0; step <= count; step += 1) {
      await seek((Number(slider.max) * step) / count);
      const picture = document.querySelector('[data-stage="3d"], main button svg')!;
      const frame = picture.getBoundingClientRect();
      const texts = [...picture.querySelectorAll('text')].filter((text) => visibility(text) > 0.25);
      // On a 3D stage the words are page text on top of the picture.
      const pageTexts = [...picture.querySelectorAll<HTMLElement>('[data-label]')].filter((text) => visibility(text) > 0.25);
      const words: { name: string; box: DOMRect; label: Element }[] = [];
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
          const { left, right, top, bottom } = text.getBoundingClientRect();
          const covered = [0.1, 0.5, 0.9].some((share) =>
            document
              .elementFromPoint(left + (right - left) * share, (top + bottom) / 2)
              ?.matches('[data-part=glutamate], [data-part=transmitter]'),
          );
          if (covered) problems.add(`${name} is covered by a molecule`);
          continue;
        }
        if (size < 11.95) problems.add(`"${name}" is ${size.toFixed(1)}px`);
        const box = text.getBoundingClientRect();
        if (box.left < frame.left || box.right > frame.right || box.top < frame.top - 4 || box.bottom > frame.bottom + 4) {
          problems.add(`"${name}" leaves the picture`);
        }
        words.push({ name, box, label: text.parentElement! });
      }
      for (const text of pageTexts) {
        const box = text.getBoundingClientRect();
        const size = parseFloat(getComputedStyle(text).fontSize);
        if (size < 11.95) problems.add(`"${text.textContent}" is ${size}px`);
        if (box.left < frame.left || box.right > frame.right || box.top < frame.top || box.bottom > frame.bottom) {
          problems.add(`"${text.textContent}" leaves the picture`);
        }
        for (const tool of picture.querySelectorAll('[role=group] button')) {
          const other = tool.getBoundingClientRect();
          if (box.left < other.right && box.right > other.left && box.top < other.bottom && box.bottom > other.top) {
            problems.add(`"${text.textContent}" lies under a button`);
          }
        }
        words.push({ name: text.textContent, box, label: picture.querySelector(`[data-names="${text.dataset.label}"]`)! });
      }
      words.forEach(({ name, box }, index) => {
        for (const other of words.slice(index + 1)) {
          // Line boxes are taller than letters, so a small vertical overlap is not visible.
          const across = Math.min(box.right, other.box.right) - Math.max(box.left, other.box.left);
          const down = Math.min(box.bottom, other.box.bottom) - Math.max(box.top, other.box.top);
          if (across > 0.5 && down > box.height * 0.3) problems.add(`"${name}" covers "${other.name}"`);
          else if (across > -5 && down > box.height * 0.5) problems.add(`"${name}" touches "${other.name}"`);
        }
      });
      // A leader line keeps clear of the words that do not belong to it.
      for (const line of picture.querySelectorAll<SVGLineElement>('line[class*=leader]')) {
        if (visibility(line) <= 0.25) continue;
        const matrix = line.getScreenCTM()!;
        const [from, to] = [new DOMPoint(line.x1.baseVal.value, line.y1.baseVal.value), new DOMPoint(line.x2.baseVal.value, line.y2.baseVal.value)].map(
          (point) => point.matrixTransform(matrix),
        );
        for (const { name, box, label } of words) {
          if (label === line.parentElement) continue;
          const near = Array.from({ length: 101 }, (_, index) => index / 100).some((share) => {
            const [x, y] = [from!.x + (to!.x - from!.x) * share, from!.y + (to!.y - from!.y) * share];
            return x > box.left - 6 && x < box.right + 6 && y > box.top && y < box.bottom;
          });
          if (near) problems.add(`the line of "${line.parentElement!.textContent || line.parentElement!.getAttribute('data-names')}" runs along "${name}"`);
        }
      }
    }
    return [...problems];
  }, MOMENTS);
}

for (const size of FIRST_SCREENS) {
  for (const locale of ['en-US', 'vi-VN']) {
    test.describe(`first screen at ${size.width}×${size.height}, ${locale}`, () => {
      useScreen(size);
      test.use({ locale });

      for (const scene of lessonScenes) {
        test(`${scene.id} shows picture, controls and the longest explanation, all readable`, async ({ page }) => {
          await openScene(page, scene, locale === 'vi-VN');
          const { hidden, scrolled } = await page.evaluate(() => {
            const nav = document.querySelector('header nav')!;
            const bar = getComputedStyle(nav).position === 'fixed' ? nav.getBoundingClientRect().top : window.innerHeight;
            const top = document.querySelector('header')!.getBoundingClientRect().height;
            // The explanations of all steps lie on top of each other, so this includes the longest one.
            const parts = document.querySelectorAll('main button, main input[type=range], main h2 ~ p, main article h2');
            const outside = [...parts]
              .filter((part) => !part.closest('section'))
              // The panel of the menu is closed; everything else must be there.
              .filter((part) => !part.closest('nav') || part.checkVisibility())
              .map((part) => ({ part: part.textContent || part.tagName, box: part.getBoundingClientRect() }))
              .filter(({ box }) => box.bottom > bar || box.top < top)
              .map(({ part, box }) => `${part.slice(0, 30)}: ${Math.round(box.top)}–${Math.round(box.bottom)} of ${Math.round(bar)}`);
            return { hidden: outside, scrolled: window.scrollY };
          });
          expect.soft(hidden).toEqual([]);
          // The menu names the open scene, either in its column or on the button of its panel, and all of it is in reach.
          const shown = (await chooser(page).isVisible()) ? chooser(page) : menu(page).locator('a[aria-current]');
          await expect.soft(shown).toContainText(locale === 'vi-VN' ? scene.title.vi : scene.title.en);
          for (const part of [shown, menu(page).getByRole('link').first(), page.locator('main nav + div a').last()]) {
            const box = (await part.boundingBox())!;
            expect.soft(box.x).toBeGreaterThanOrEqual(0);
            expect.soft(box.x + box.width).toBeLessThanOrEqual(size.width);
            expect.soft(box.y + box.height).toBeLessThanOrEqual(size.height);
            expect.soft(box.height).toBeGreaterThanOrEqual(43.9);
          }
          expect(scrolled).toBe(0);
          expect.soft(await findUnreadable(page)).toEqual([]);
        });
      }
    });
  }
}

/** Scenes shown on a 3D stage. */
const stages3D: readonly string[] = [
  'neuron-anatomy',
  'neuron-types',
  'action-potential',
  'glia',
  'synapse',
  'network-firing',
  'myelin',
  'excitation-inhibition',
  'dopamine-prediction-error',
  'brain-map',
  'ltp-ltd',
  'hebbian-stdp',
  'reflex-arc',
  'neurotransmitters',
  'memory-formation',
  'fear-response',
  'attention-decision',
  'sleep',
  'brain-lifespan',
  'brain-disorders',
  'touch-pain',
  'vision',
  'hearing-speech',
  'hand-movement',
  'cerebellum-learning',
];

/** Scenes without leader lines. The small drawing of the action potential has its names right above the channels. */
const withoutLeaders = ({ id }: LessonScene, { width }: { width: number }) =>
  ['dopamine-prediction-error', 'network-firing'].includes(id) || (id === 'action-potential' && width < 500);

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test.describe(`labels at ${viewport.width}×${viewport.height}`, () => {
    useScreen(viewport);

    for (const scene of lessonScenes) {
      // On a 3D stage the thing at the end of a line is found by geometry, see lessons-3d.spec.ts.
      if (stages3D.includes(scene.id)) continue;
      test(`${scene.id}: every leader line ends on the thing that its label names, at every moment`, async ({ page }) => {
        await openScene(page, scene);
        const { wrong, seen } = await page.evaluate(async (count) => {
          const { visibility, seek } = (window as unknown as ProbedWindow).probe;
          const slider = document.querySelector<HTMLInputElement>('input[type=range]')!;
          const problems = new Set<string>();
          let labels = 0;
          for (let step = 0; step <= count; step += 1) {
            const time = (Number(slider.max) * step) / count;
            await seek(time);
            for (const tip of document.querySelectorAll('main button svg [class*=leaderEnd]')) {
              if (visibility(tip) < 0.2) continue;
              labels += 1;
              const label = tip.parentElement!;
              const { left, right, top, bottom } = tip.getBoundingClientRect();
              // The topmost thing at the tip. Light effects are not things, so they carry no name.
              const thing = document
                .elementsFromPoint((left + right) / 2, (top + bottom) / 2)
                .map((element) => element.closest('[data-part]'))
                .find((element) => element && visibility(element) > 0.2)
                ?.getAttribute('data-part');
              const name = label.getAttribute('data-names');
              if (!name || thing !== name) problems.add(`"${label.textContent}" (${name}) ends on ${thing} at ${time.toFixed(1)} s`);
            }
          }
          return { wrong: [...problems], seen: labels };
        }, 90);
        expect(wrong).toEqual([]);
        // If no lines were found where there are some, the check itself would be broken.
        if (withoutLeaders(scene, viewport)) expect(seen).toBe(0);
        else expect(seen).toBeGreaterThan(30);
      });
    }
  });
}

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test.describe(`names while things happen at ${viewport.width}×${viewport.height}`, () => {
    useScreen(viewport);

    /**
     * Returns what is wrong at some moments of the open scene: a label that cannot be seen, whose line ends on something
     * else than the thing it names, or too few ions with their symbol.
     */
    const check = (page: Page, moments: number[], label: string, ion: string, least: number) =>
      page.evaluate(
        async (wanted) => {
          const { visibility, seek } = (window as unknown as ProbedWindow).probe;
          const problems: string[] = [];
          for (const time of wanted.moments) {
            await seek(time);
            const group = document.querySelector(`main button svg [data-names="${wanted.label}"]`);
            if (!group || visibility(group) < 0.9) {
              problems.push(`no label at ${time.toFixed(1)} s`);
              continue;
            }
            const { left, right, top, bottom } = group.querySelector('[class*=leaderEnd]')!.getBoundingClientRect();
            const thing = document
              .elementsFromPoint((left + right) / 2, (top + bottom) / 2)
              .map((element) => element.closest('[data-part]'))
              .find((element) => element && visibility(element) > 0.2)
              ?.getAttribute('data-part');
            if (thing !== wanted.label) problems.push(`the label ends on ${thing} at ${time.toFixed(1)} s`);
            const ions = [...document.querySelectorAll(`main button svg g[data-part="${wanted.ion}"]`)];
            const seen = ions.filter((element) => element.querySelector('text') && visibility(element) > 0.6).length;
            if (seen < wanted.least) problems.push(`${seen} named ions at ${time.toFixed(1)} s`);
          }
          return problems;
        },
        { moments, label, ion, least },
      );

    // The 3D stage has a test of its own; this one is about the flat drawing that takes its place without 3D graphics.
    test('in the flat drawing, the calcium channel keeps its name while Ca²⁺ passes', async ({ page }) => {
      await withoutWebGL(page);
      await openScene(page, synapse);
      const moments = CALCIUM_DEPARTURES.flatMap((departure) => [0.3, 0.5, 0.7].map((share) => departure + CALCIUM_SECONDS * share));
      expect(await check(page, moments, 'calciumChannel', 'calcium', 6)).toEqual([]);
    });

    test('the AMPA receptor has its name while Na⁺ flows in, and the ions carry their symbol', async ({ page }) => {
      await withoutWebGL(page);
      await openScene(page, ltpLtd);
      const moments = [0.4, 0.7, 1, 1.3, 1.6].map((age) => TESTS.before + CROSSING + age);
      expect(await check(page, moments, 'ampa', 'sodium', 2)).toEqual([]);
    });
  });
}

test.describe('on a very small phone', () => {
  useScreen({ width: 320, height: 568 });

  for (const locale of ['en-US', 'vi-VN']) {
    test.describe(locale, () => {
      test.use({ locale });

      // One test per scene, so that a new scene does not use up the time of the others.
      for (const scene of lessonScenes) {
        test(`${scene.id}: the whole picture and the whole explanation are visible together`, async ({ page }) => {
          await openScene(page, scene, locale === 'vi-VN');
          const hidden = await page.evaluate(() => {
            const top = document.querySelector('header')!.getBoundingClientRect().bottom;
            const bottom = document.querySelector('header nav')!.getBoundingClientRect().top;
            return [document.querySelector('[data-stage="3d"], main button svg')!, ...document.querySelectorAll('main article h2, main article h2 + p')]
              .filter((part) => !part.closest('section'))
              .map((part) => ({ name: part.textContent.slice(0, 30), box: part.getBoundingClientRect() }))
              .filter(({ box }) => box.top < top || box.bottom > bottom)
              .map(({ name, box }) => `${name}: ${Math.round(box.top)}–${Math.round(box.bottom)}, visible ${top}–${bottom}`);
          });
          expect(hidden).toEqual([]);
        });
      }
    });
  }
});

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test.describe(`graph of the timing at ${viewport.width}×${viewport.height}`, () => {
    useScreen(viewport);

    // The graph of the 3D stage has a test of its own; this one is about the flat drawing that takes its place without 3D graphics.
    test('has a zero in the middle, and its unit stands beside a number', async ({ page }) => {
      await withoutWebGL(page);
      await openScene(page, hebbianStdp);
      const texts = await page.locator('main button svg text').allTextContents();
      expect(texts).toContain('0');
      expect(texts).not.toContain('ms');
      expect(texts.filter((text) => /^\+\d+ ms$/.test(text))).toHaveLength(1);
    });
  });
}

for (const viewport of FIRST_SCREENS) {
  test.describe(`sliders at ${viewport.width}×${viewport.height}`, () => {
    useScreen(viewport);

    test('the two sliders cannot be mixed up', async ({ page }) => {
      await page.goto(FIRST);
      await expect(page.getByText('Speed', { exact: true })).toBeVisible();
      const [time, rate] = [(await timeline(page).boundingBox())!, (await speed(page).boundingBox())!];
      // The longest value takes no more room than the shortest: nothing moves under the finger.
      await speed(page).fill('1.25');
      await expect(page.getByText('1.25×', { exact: true })).toBeVisible();
      expect([await timeline(page).boundingBox(), await speed(page).boundingBox()]).toEqual([time, rate]);
      const stacked = rate.y >= time.y + time.height;
      // Side by side, the name and value of the speed stand between them.
      expect(stacked || rate.x - (time.x + time.width) > 80).toBe(true);
      for (const { width, height } of [time, rate]) {
        expect(height).toBeGreaterThanOrEqual(44);
        expect(width).toBeGreaterThan(75);
      }
    });
  });
}

for (const scene of [hebbianStdp, dopaminePredictionError]) {
  test(`${scene.id}: no line or branch runs through the words`, async ({ page }) => {
    // The lines and words looked for here belong to the flat drawing. The 3D stage has a test of its own.
    if (scene === hebbianStdp) await withoutWebGL(page);
    await openScene(page, scene);
    const crossed = await page.evaluate(async (count) => {
      const { seek } = (window as unknown as ProbedWindow).probe;
      const found = new Set<string>();
      const slider = document.querySelector<HTMLInputElement>('input[type=range]')!;
      for (let step = 0; step <= count; step += 1) {
        await seek((Number(slider.max) * step) / count);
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
    expect(crossed).toEqual([]);
  });
}

test('the numbers in the menu of scenes have enough contrast, also while hovered', async ({ page }) => {
  await page.goto('./#/lessons/synapse');
  await showMenu(page);
  const links = menu(page).locator('ol').getByRole('link');
  await expect(links).toHaveCount(openChapters[1]!.scenes.length);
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
            [getComputedStyle(link.closest('nav > div > div')!).backgroundColor, 1],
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

test('a source opens in a new tab, so the scene stays open', async ({ page, context }) => {
  // The page behind the link is not needed, and tests must not depend on other sites.
  await context.route(/^https:/, (route) => route.fulfill({ contentType: 'text/html', body: 'source' }));
  await page.goto('./#/lessons/action-potential');
  const opened = context.waitForEvent('page');
  await page.getByRole('link', { name: /^Ionic Mechanisms and Action Potentials/ }).click();
  expect((await opened).url()).toMatch(/^https:/);
  await expect(page).toHaveURL(/#\/lessons\/action-potential$/);
});
