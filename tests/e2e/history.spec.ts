/**
 * End-to-end tests for the history tab: opening, filters, jumps, shared links, large pictures, ways on, and small screens.
 */
import { expect, test, type Page } from '@playwright/test';
import { showTab } from './support/navigation.ts';

const EVENTS = 24;

/** The entry of one event by the start of its English name. */
const entry = (page: Page, name: RegExp) => page.getByRole('article', { name });
/** The button that opens the review of an event, in either language. */
const TOGGLE = /^(What was right|Đúng ở đâu)/;

/** How far the page can scroll sideways. */
const sidewaysOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** Waits until the page has stopped scrolling. */
async function waitForStillScroll(page: Page) {
  let before = -1;
  await expect(async () => {
    const now = await page.evaluate(() => window.scrollY);
    const isStill = now === before;
    before = now;
    expect(isStill).toBe(true);
  }).toPass({ intervals: [150] });
}

test('the tab opens, and an event unfolds with the keyboard and gives the page its address', async ({ page }) => {
  await page.goto('./#/quiz');
  await (await showTab(page, 'History')).click();
  await expect(page).toHaveURL(/#\/history$/);
  await expect(page).toHaveTitle(/^History/);
  await expect(page.getByRole('article')).toHaveCount(EVENTS);

  const gage = entry(page, /^Phineas Gage/);
  const toggle = gage.getByRole('button', { name: TOGGLE });
  await expect(gage.getByText('What they got right')).toBeHidden();
  await toggle.focus();
  const before = await page.evaluate(() => window.scrollY);
  await page.keyboard.press('Enter');
  await expect(gage.getByText('What they got right')).toBeVisible();
  await expect(page).toHaveURL(/#\/history\/phineas-gage$/);
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
  // The difficult words of the opened part come first, in the order of the text. Nothing else is between.
  for (const word of await toggle.locator('xpath=following::button[@popovertarget][ancestor::article[@id="event-phineas-gage"]]').all()) {
    await page.keyboard.press('Tab');
    await expect(word).toBeFocused();
  }
  await page.keyboard.press('Tab');
  await expect(gage.getByRole('link', { name: 'Prefrontal cortex' })).toBeFocused();

  await toggle.press('Enter');
  await expect(gage.getByText('What they got right')).toBeHidden();
  await expect(page).toHaveURL(/#\/history$/);
  // Opening an event is not a step of its own for the back button.
  await page.goBack();
  await expect(page).toHaveURL(/#\/quiz$/);
});

test('a shared link opens its event below the bars, also from another tab', async ({ page }) => {
  for (const start of ['./#/history/split-brain', './#/facts']) {
    await page.goto(start);
    if (start.endsWith('facts')) await page.evaluate(() => (window.location.hash = '#/history/split-brain'));
    const event = entry(page, /^Split-brain/);
    await expect(event.getByText('What they got right')).toBeVisible();
    await waitForStillScroll(page);
    await expect(event.getByRole('heading', { level: 3 })).toBeInViewport({ ratio: 1 });
    await expect(event.getByRole('heading', { level: 3 })).toBeFocused();
    const top = (await event.boundingBox())!.y;
    const bars = await page.evaluate(() => {
      const header = document.querySelector('header')!.getBoundingClientRect().bottom;
      const eras = document.querySelector('main nav')!.getBoundingClientRect();
      return eras.width >= window.innerWidth ? eras.bottom : header;
    });
    expect(top).toBeGreaterThanOrEqual(bars);
    expect(top).toBeLessThan(bars + 60);
  }
});

test('an unknown event shows the whole timeline', async ({ page }) => {
  await page.goto('./#/history/nothing-like-this');
  await expect(page).toHaveURL(/#\/history$/);
  await expect(page.getByRole('article')).toHaveCount(EVENTS);
});

test('the filters combine, count, can end empty, and clear again', async ({ page }) => {
  await page.goto('./#/history');
  await expect(page.getByText(`${EVENTS} events`, { exact: true })).toBeVisible();
  await page.getByText('Wrong', { exact: true }).first().click();
  await expect(page.getByRole('article')).toHaveCount(3);
  await expect(page.getByText(`3 of ${EVENTS} events`)).toBeVisible();
  await page.getByRole('combobox', { name: 'Era' }).selectOption({ label: '19th century' });
  await expect(page.getByRole('article')).toHaveCount(1);
  await page.getByRole('combobox', { name: 'Era' }).selectOption({ label: 'Before 1500' });
  await expect(page.getByText('No event matches both filters.')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.getByRole('article')).toHaveCount(EVENTS);
});

test('a jump leads to the start of an era and marks it', async ({ page }) => {
  await page.goto('./#/history');
  const jump = page.getByRole('navigation', { name: 'Eras' }).getByRole('button', { name: /^1950–1999/ });
  await jump.click();
  await waitForStillScroll(page);
  await expect(page.getByRole('heading', { level: 2, name: '1950–1999' })).toBeInViewport({ ratio: 1 });
  await expect(jump).toHaveAttribute('aria-current', 'true');
  await expect(jump).toBeInViewport({ ratio: 1 });
});

test.describe('in Vietnamese', () => {
  test.use({ locale: 'vi-VN' });
  test('the credit of an enlarged picture gives date and licence in Vietnamese', async ({ page }) => {
    await page.goto('./#/history');
    await page.getByRole('button', { name: /^Phóng to ảnh/ }).first().click();
    const credit = page.getByRole('dialog').getByRole('figure');
    await expect(credit).toContainText('Jeff Dahl · khoảng 1600 TCN (cuộn giấy cói) · ');
    await expect(credit.getByRole('link', { name: /^Phạm vi công cộng/ })).toBeVisible();
    await expect(credit).not.toContainText(/BCE|papyrus\)|Public domain/);
  });
});

test('a picture opens large with its credit, and closes with Escape, the button and a press beside it', async ({ page }) => {
  await page.goto('./#/history');
  const open = page.getByRole('button', { name: /^Enlarge picture: An Egyptian/ });
  const dialog = page.getByRole('dialog');
  await open.click();
  const small = (await open.boundingBox())!;
  await expect.poll(async () => (await dialog.getByRole('img').boundingBox())!.width).toBeGreaterThan(small.width);
  await expect(dialog.getByRole('link', { name: /Public domain/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();

  await page.keyboard.press('Enter');
  await dialog.getByRole('button', { name: 'Close picture' }).click();
  await expect(dialog).toBeHidden();

  await open.click();
  await dialog.click({ position: { x: 6, y: 6 } });
  await expect(dialog).toBeHidden();
});

test('an event leads to its region and lesson, and back to the same place', async ({ page }) => {
  await page.goto('./#/history');
  const cajal = entry(page, /^Cajal/);
  await cajal.getByRole('button', { name: TOGGLE }).click();
  await cajal.getByRole('link', { name: 'Crossing a synapse' }).click();
  await expect(page).toHaveURL(/#\/lessons\/synapse$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Crossing a synapse');
  await page.goBack();
  await expect(cajal.getByRole('heading', { level: 3 })).toBeInViewport();
  await cajal.getByRole('link', { name: 'Cerebellum' }).click();
  await expect(page).toHaveURL(/#\/region\/cerebellum$/);
  await expect(page.getByRole('complementary')).toContainText('Cerebellum');
});

test('pictures load only when they are near, and the page keeps its height while they do', async ({ page }) => {
  const loaded: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/history/') && request.url().endsWith('.webp')) loaded.push(request.url());
  });
  await page.goto('./#/history');
  await expect(page.getByRole('article')).toHaveCount(EVENTS);
  await page.evaluate(() => document.fonts.ready);
  const height = () => page.evaluate(() => document.documentElement.scrollHeight);
  const before = await height();
  expect(loaded.length).toBeLessThan(EVENTS);
  for (const image of await page.locator('article img').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
  }
  expect(loaded).toHaveLength(EVENTS);
  expect(await height()).toBe(before);
});

test('the page ends shortly after the last event, also with everything folded', async ({ page }) => {
  await page.goto('./#/history');
  const last = entry(page, /^Every neuron/);
  await expect(last).toBeAttached();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(last.getByRole('button', { name: TOGGLE })).toBeInViewport();
});

test('the signal glides after the page while scrolling, without a jump, and then rests', async ({ page }) => {
  await page.goto('./#/history');
  await expect(page.getByRole('article')).toHaveCount(EVENTS);
  const frames = await page.evaluate(async () => {
    const signal = document.querySelector<HTMLElement>('main [data-era]')!.parentElement!.lastElementChild as HTMLElement;
    const place = () => Number(/, ([-\d.]+)px/.exec(signal.style.transform)?.[1]);
    const all: { time: number; place: number }[] = [];
    const start = performance.now();
    while (performance.now() - start < 4000) {
      const time = await new Promise<number>(requestAnimationFrame);
      window.scrollTo(0, Math.min(Math.max(time - start, 0) * 0.6, 900));
      all.push({ time: time / 1000, place: place() });
    }
    return all;
  });
  const steps = frames.slice(1).map((frame, index) => {
    const { time, place } = frames[index]!;
    return { seconds: frame.time - time, distance: frame.place - place };
  });
  // Far less than a jump: even in a slow frame it covers only part of the way that is left.
  expect(frames.at(-1)!.place).toBeGreaterThan(400);
  for (const { seconds, distance } of steps) {
    expect(distance).toBeGreaterThanOrEqual(-0.01);
    expect(distance).toBeLessThan(40 + 2500 * seconds);
  }
  expect(frames.at(-1)!.place).toBeCloseTo(frames.at(-20)!.place, 1);
});

for (const [width, height] of [[320, 640], [390, 844], [844, 390], [1024, 768], [1440, 900]] as const) {
  for (const locale of ['en-US', 'vi-VN']) {
    test.describe(`${width} by ${height} in ${locale}`, () => {
      test.use({ locale, viewport: { width, height } });
      test('fits with everything open, and controls are finger-sized', async ({ page, isMobile }) => {
        test.skip(isMobile !== width < 900, 'Small sizes belong to phones');
        await page.goto('./#/history');
        await expect(page.getByRole('article')).toHaveCount(EVENTS);
        expect(await sidewaysOverflow(page)).toBeLessThanOrEqual(0);
        await page.getByRole('button', { name: TOGGLE }).evaluateAll((all) => all.forEach((button) => (button as HTMLElement).click()));
        await expect(page.getByRole('button', { name: TOGGLE, expanded: true })).toHaveCount(EVENTS);
        expect(await sidewaysOverflow(page)).toBeLessThanOrEqual(0);
        // A difficult word is a part of its line, so only the area around it that reacts to a finger can be large. As in the lessons.
        const small = await page.locator('main :is(button, select, fieldset label, li li a[href^="#"])').evaluateAll((all) =>
          all.filter((element) => element.hasAttribute('popovertarget')
            ? parseFloat(getComputedStyle(element, '::after').height) < 40
            : element.getBoundingClientRect().height < 43.9).map((element) => element.textContent),
        );
        expect(small).toEqual([]);
        // No text is wider than its place, and none runs out of the page.
        const wide = await page.locator('main article :is(h3, h4, p, dd, dt, a)').evaluateAll((all) =>
          all.filter((element) => element.getBoundingClientRect().right > document.documentElement.clientWidth).map((element) => element.textContent),
        );
        expect(wide).toEqual([]);
      });
    });
  }
}
