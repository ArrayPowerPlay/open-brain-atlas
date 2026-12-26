/**
 * End-to-end tests for the brain dictionary, and for difficult words that can be pressed outside of the lessons.
 */
import { expect, test, type Locator, type Page } from '@playwright/test';
import { TERMS } from '../../src/data/glossary/index.ts';
import { LANGUAGE_STORAGE_KEY } from '../../src/i18n/index.ts';
import { option, verdict } from './support/quiz.ts';

const total = TERMS.length;
const search = (page: Page) => page.getByRole('searchbox');
const entry = (page: Page, id: string) => page.locator(`#term-${id}`);
const card = (page: Page) => page.locator('[role="dialog"]:popover-open');
/** The difficult words in a part of the page. */
const words = (within: Page | Locator) => within.locator('button[popovertarget]');

/** Chooses the language, as for a visitor who chose it before. */
const use = (page: Page, language: 'en' | 'vi') =>
  page.addInitScript(([key, value]) => localStorage.setItem(key!, value!), [LANGUAGE_STORAGE_KEY, language]);

/** Checks that the card lies fully on the screen, clear of the bars, next to its word and in front of everything. */
async function expectCardInView(page: Page) {
  await expect(card(page)).toHaveCSS('opacity', '1');
  await expect(async () => {
    const problems = await card(page).evaluate((element) => {
      const box = element.getBoundingClientRect();
      const style = getComputedStyle(document.documentElement);
      const near = document.querySelector(`button[popovertarget="${element.id}"]`)!.getBoundingClientRect();
      const found: string[] = [];
      if (box.left < 8 || box.right > innerWidth - 8) found.push(`leaves the side: ${box.left} to ${box.right}`);
      if (box.top < parseFloat(style.scrollPaddingTop) - 16) found.push('lies under the header');
      if (box.bottom > innerHeight - parseFloat(style.scrollPaddingBottom) + 16) found.push('lies under the tabs');
      if (Math.min(Math.abs(box.top - near.bottom), Math.abs(near.top - box.bottom)) > 12) found.push('is far from its word');
      if (box.top < near.bottom && box.bottom > near.top) found.push('covers its word');
      if (box.width < 200 || element.scrollWidth > element.clientWidth) found.push('is too narrow');
      for (const [x, y] of [[box.left + 12, box.top + 12], [box.right - 12, box.bottom - 12]] as const) {
        if (!element.contains(document.elementFromPoint(x, y))) found.push('is covered by something');
      }
      return found;
    });
    expect(problems).toEqual([]);
  }).toPass({ timeout: 10_000 });
}

/** Opens a word and checks its card; Escape closes only the card and gives the focus back. */
async function openAndClose(page: Page, word: Locator) {
  await word.scrollIntoViewIfNeeded();
  await word.click();
  await expectCardInView(page);
  await page.keyboard.press('Escape');
  await expect(card(page)).toHaveCount(0);
  await expect(word).toBeFocused();
}

test.describe('the dictionary', () => {
  for (const language of ['vi', 'en'] as const) {
    test(`shows the whole hint in its search box in ${language}`, async ({ page, isMobile }) => {
      test.skip(!isMobile, 'The sizes are set here, so one project is enough');
      await use(page, language);
      await page.goto('./#/glossary');
      for (const [width, height] of [[390, 844], [360, 640], [320, 568], [740, 360]] as const) {
        await page.setViewportSize({ width, height });
        const spare = await search(page).evaluate(async (element) => {
          await document.fonts.ready;
          const input = element as HTMLInputElement;
          const style = getComputedStyle(input);
          const context = document.createElement('canvas').getContext('2d')!;
          context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
          // Not clientWidth: for an input, Chromium leaves the padding out of it already.
          const edges = [style.paddingLeft, style.paddingRight, style.borderLeftWidth, style.borderRightWidth].reduce((sum, edge) => sum + parseFloat(edge), 0);
          return input.getBoundingClientRect().width - edges - context.measureText(input.placeholder).width;
        });
        expect(spare, `${width} by ${height}`).toBeGreaterThanOrEqual(1);
      }
    });
  }

  test('is reached from Resources with the keyboard, and finds a word typed without accents', async ({ page }) => {
    await use(page, 'vi');
    await page.goto('./#/resources');
    const pages = page.getByRole('navigation', { name: 'Các phần của Tài liệu' });
    await expect(pages.getByRole('link', { name: 'Đọc thêm' })).toHaveAttribute('aria-current', 'page');
    await pages.getByRole('link', { name: 'Từ điển não' }).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/glossary$/);
    await expect(page).toHaveTitle(/^Từ điển não/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Từ điển não');
    // The tab stays the open one. On a phone it is behind the button "More".
    await expect(page.locator('header nav a[href="#/resources"]')).toHaveAttribute('aria-current', 'page');
    await expect(page.getByRole('article')).toHaveCount(total);

    await search(page).fill('hoi hai ma');
    await expect(page.getByRole('article')).toHaveCount(1);
    await expect(entry(page, 'hippocampus')).toBeVisible();
    await search(page).fill('khong co tu nay');
    await expect(page.getByRole('article')).toHaveCount(0);
    await expect(page.getByText('Không có từ nào khớp với “khong co tu nay”.')).toBeVisible();
    await page.getByRole('button', { name: 'Xoá tìm kiếm' }).click();
    await expect(page.getByRole('article')).toHaveCount(total);
    await expect(search(page)).toBeFocused();
  });

  test('opens at the word in the address, and back leads there again from a region and a lesson', async ({ page }) => {
    await page.goto('./#/glossary/spinal-cord');
    await expect(entry(page, 'spinal-cord')).toHaveAttribute('aria-current', 'true');
    await expect(entry(page, 'spinal-cord').getByRole('heading')).toBeInViewport({ ratio: 1 });

    const pons = entry(page, 'pons');
    await pons.getByRole('link', { name: 'See it on the 3D brain' }).click();
    await expect(page).toHaveURL(/#\/region\/pons$/);
    await expect(page.getByRole('heading', { level: 2, name: 'Pons' })).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/#\/glossary\/pons$/);
    await expect(pons.getByRole('heading')).toBeInViewport({ ratio: 1 });

    const myelin = entry(page, 'myelin');
    await myelin.locator('a[href="#/lessons/myelin"]').click();
    await expect(page).toHaveURL(/#\/lessons\/myelin$/);
    await page.goBack();
    await expect(page).toHaveURL(/#\/glossary\/myelin$/);
    await expect(myelin.getByRole('heading')).toBeInViewport({ ratio: 1 });
  });

  test('shows the whole list for an unknown word', async ({ page }) => {
    await page.goto('./#/glossary/no-such-word');
    await expect(page).toHaveURL(/#\/glossary$/);
    await expect(page.getByRole('article')).toHaveCount(total);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('is linked from the lessons and from the card of a word', async ({ page }) => {
    await page.goto('./#/lessons');
    await page.getByRole('link', { name: /Look it up in the brain dictionary/ }).click();
    await expect(page).toHaveURL(/#\/glossary$/);
    await page.goto('./#/history');
    const word = words(page.getByRole('main')).first();
    await word.scrollIntoViewIfNeeded();
    await word.click();
    await card(page).getByRole('link', { name: 'Open in the brain dictionary' }).click();
    await expect(page).toHaveURL(/#\/glossary\/[a-z-]+$/);
    await expect(card(page)).toHaveCount(0);
    await expect(page.locator('article[aria-current="true"]').getByRole('heading')).toBeInViewport({ ratio: 1 });
  });

  for (const language of ['en', 'vi'] as const) {
    for (const width of [320, 390, 1440]) {
      test(`fits ${width}px with everything open, and controls are finger-sized (${language})`, async ({ page }) => {
        await use(page, language);
        await page.setViewportSize({ width, height: 800 });
        await page.goto('./#/glossary/action-potential');
        await expect(page.getByRole('article')).toHaveCount(total);
        await page.locator('details').evaluateAll((all) => all.forEach((item) => item.setAttribute('open', '')));
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
        const low = await page.locator('main :is(summary, select, input, nav a, article > ul a)').evaluateAll((all) =>
          all.filter((item) => item.getBoundingClientRect().height < 43.5).map((item) => item.textContent));
        expect(low).toEqual([]);
      });
    }
  }
});

test.describe('difficult words in the other tabs', () => {
  for (const language of ['en', 'vi'] as const) {
    test(`open next to the word in Facts and History (${language})`, async ({ page }) => {
      await use(page, language);
      await page.goto('./#/facts');
      const fact = page.getByRole('article').filter({ has: words(page) }).first();
      await fact.locator('summary').click();
      await openAndClose(page, words(fact).first());
      await expect(words(fact).first()).toBeVisible();

      await page.goto('./#/history/cajal-neuron-doctrine');
      const event = page.locator('#event-cajal-neuron-doctrine');
      await expect(words(event).last()).toBeVisible();
      for (const word of await words(event).all()) await openAndClose(page, word);
      await expect(event.getByRole('button', { expanded: true })).toBeVisible();
      await expect(page).toHaveURL(/cajal-neuron-doctrine$/);
    });

    test(`open in the panel of a region, which stays open on Escape (${language})`, async ({ page }) => {
      test.slow();
      await use(page, language);
      await page.goto('./#/region/pons');
      const panel = page.getByRole('complementary');
      await expect(words(panel).first()).toBeVisible();
      await panel.getByRole('button', { expanded: false }).last().click();
      expect(await words(panel).count()).toBeGreaterThan(3);
      for (const word of await words(panel).all()) {
        await openAndClose(page, word);
        await expect(panel).toBeVisible();
      }
      await expect(page).toHaveURL(/#\/region\/pons$/);
      // With no card open, Escape closes the panel as before.
      await page.keyboard.press('Escape');
      await expect(panel).toHaveCount(0);
    });
  }

  // The browser reports a card that opened or closed a moment later. On a slow device the next key comes before that.
  test('Escape right after a card has opened closes the card and not the panel', async ({ page }) => {
    await page.goto('./#/region/pons');
    const panel = page.getByRole('complementary');
    await words(panel).first().evaluate((word: HTMLElement) => {
      word.click();
      word.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    await expect(card(page)).toHaveCount(0);
    await expect(page).toHaveURL(/#\/region\/pons$/);
    await expect(panel).toBeVisible();
  });

  test('a second Escape right after the first closes the panel', async ({ page }) => {
    await page.goto('./#/region/pons');
    const panel = page.getByRole('complementary');
    await words(panel).first().click();
    await expectCardInView(page);
    await words(panel).first().evaluate((word) => {
      for (let press = 0; press < 2; press++) {
        word.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      }
    });
    await expect(panel).toHaveCount(0);
    await expect(card(page)).toHaveCount(0);
  });

  test('on a slow device, real presses of Escape close the card first and then the panel', async ({ page }) => {
    test.slow();
    await page.goto('./#/region/pons');
    const panel = page.getByRole('complementary');
    await expect(words(panel).first()).toBeVisible();
    const devtools = await page.context().newCDPSession(page);
    await devtools.send('Emulation.setCPUThrottlingRate', { rate: 6 });
    await words(panel).first().focus();
    // Sent without waiting for one another, as from a quick hand.
    await Promise.all([page.keyboard.press('Enter'), page.keyboard.press('Escape')]);
    await expect(card(page)).toHaveCount(0);
    await expect(panel).toBeVisible();
    await words(panel).first().click();
    await expectCardInView(page);
    await Promise.all([page.keyboard.press('Escape'), page.keyboard.press('Escape')]);
    await expect(panel).toHaveCount(0);
  });

  test('a card in the panel follows its word while the panel scrolls, and closes when the word is out of sight', async ({ page }) => {
    await page.goto('./#/region/pons');
    const panel = page.getByRole('complementary');
    await panel.getByRole('button', { name: 'Learn more' }).click();
    const word = words(panel).last();
    await word.evaluate((element) => element.scrollIntoView({ block: 'center' }));
    await word.click();
    await expectCardInView(page);
    /** Scrolls the panel, whichever of its parts does so. */
    const scroll = (by: number) => word.evaluate((element, distance) => {
      let box = element.parentElement!;
      while (box.scrollHeight <= box.clientHeight || getComputedStyle(box).overflowY !== 'auto') box = box.parentElement!;
      box.scrollTop += distance;
    }, by);
    await scroll(-40);
    await expectCardInView(page);
    await scroll(-5000);
    await expect(card(page)).toHaveCount(0);
    await expect(panel).toBeVisible();
  });

  test('the link in a card leads from one region to another with the keyboard', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Phones have no keyboard.');
    await page.goto('./#/region/pons');
    const panel = page.getByRole('complementary');
    const word = panel.getByRole('button', { name: 'medulla', exact: true });
    await word.focus();
    await page.keyboard.press('Enter');
    await expect(card(page)).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/region\/medulla$/);
    await expect(card(page)).toHaveCount(0);
    await expect(panel.getByRole('heading', { level: 2, name: 'Medulla' })).toBeFocused();
  });

  test('opening a word pauses an experiment, so that its text does not change meanwhile', async ({ page }) => {
    test.setTimeout(150_000);
    await page.goto('./#/lab/when');
    const story = page.locator('[data-outcome]');
    await expect(page.locator('[data-shown]')).toBeAttached({ timeout: 75_000 });
    const pause = page.getByRole('button', { name: 'Pause', exact: true });
    await expect(pause).toBeVisible();
    await words(story).first().click();
    await expectCardInView(page);
    await expect(pause).toHaveCount(0);
    const step = await story.getAttribute('data-outcome');
    await page.waitForTimeout(1000);
    expect(await story.getAttribute('data-outcome')).toBe(step);
    await page.keyboard.press('Escape');
    await expect(card(page)).toHaveCount(0);
  });

  test('no control lies inside another one', async ({ page }) => {
    for (const address of ['facts', 'history', 'glossary', 'region/pons']) {
      await page.goto(`./#/${address}`);
      await expect(page.getByRole('main').getByRole('heading').first()).toBeAttached();
      await expect(page.getByRole('main').locator('article, aside').first()).toBeAttached();
      expect(await page.locator(':is(button, a, summary, label) :is(button, a, summary)').count(), address).toBe(0);
    }
  });

  test('there are none in the quiz, before and after the answer', async ({ page }) => {
    for (const mode of ['by-function', 'lessons']) {
      await page.goto(`./#/quiz/${mode}`);
      await expect(option(page, 0)).toBeVisible();
      await expect(words(page)).toHaveCount(0);
      await option(page, 0).click();
      await expect(verdict(page)).not.toBeEmpty();
      await expect(words(page)).toHaveCount(0);
    }
  });
});
