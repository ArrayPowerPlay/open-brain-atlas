/**
 * End-to-end tests for reading: the article below a lesson, and difficult words that show their meaning when pressed.
 */
import { expect, test, type Locator, type Page } from '@playwright/test';
import { chapters, lessonScenes, phaseRange, touchPain, vision } from '../../src/data/lessons/index.ts';
import { loadArticle } from '../../src/data/lessons/articles/index.ts';
import { LANGUAGE_STORAGE_KEY } from '../../src/i18n/index.ts';

/** Opens a lesson in Vietnamese, as for a visitor who chose the language before. */
async function openInVietnamese(page: Page, scene: string) {
  await page.addInitScript(([key]) => localStorage.setItem(key!, 'vi'), [LANGUAGE_STORAGE_KEY]);
  await page.goto(`./#/lessons/${scene}`);
}

const article = (page: Page) => page.getByRole('region', { name: /^(In more detail|Tìm hiểu kỹ hơn)$/ });
const card = (page: Page) => page.locator('[role="dialog"]:popover-open');
const word = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

/** Chooses a moment of the scene. */
const seek = (page: Page, time: number) => page.getByRole('slider', { name: /^(Timeline|Thanh thời gian)$/ }).fill(String(time));

/** Checks that the card lies fully on the screen, clear of the header and the bar of tabs, and next to its word. */
async function expectCardInView(page: Page, name: string) {
  await expect(card(page)).toHaveCSS('opacity', '1');
  const problems = await card(page).evaluate((element, wordName) => {
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(document.documentElement);
    const button = [...document.querySelectorAll('button[popovertarget]')].find((candidate) => candidate.getAttribute('popovertarget') === element.id)!;
    const near = button.getBoundingClientRect();
    const found: string[] = [];
    if (button.textContent !== wordName) found.push(`opened "${button.textContent}"`);
    if (box.left < 8 || box.right > innerWidth - 8) found.push(`leaves the side: ${box.left} to ${box.right}`);
    if (box.top < parseFloat(style.scrollPaddingTop) - 16) found.push('lies under the header');
    if (box.bottom > innerHeight - parseFloat(style.scrollPaddingBottom) + 16) found.push('lies under the tabs');
    if (Math.min(Math.abs(box.top - near.bottom), Math.abs(near.top - box.bottom)) > 12) found.push('is far from its word');
    if (box.top < near.bottom && box.bottom > near.top) found.push('covers its word');
    if (box.width < 200 || element.scrollWidth > element.clientWidth) found.push('is too narrow');
    return found;
  }, name);
  expect(problems, name).toEqual([]);
}

test('a visitor reads the article of the sleep lesson, opens its sources and changes the language', async ({ page }) => {
  await page.goto('./#/lessons/sleep');
  await expect(article(page).getByRole('heading', { level: 3 })).toHaveCount(5);
  await article(page).getByText('An experiment with a smell').scrollIntoViewIfNeeded();
  const sources = article(page).getByRole('group').first();
  await sources.getByText(/^Sources/).click();
  await expect(sources.getByRole('link').first()).toBeVisible();

  const order = await page.locator('main article h2').allTextContents();
  expect(order.indexOf('In more detail')).toBeLessThan(order.indexOf('Simplified here'));
  expect(order.indexOf('Simplified here')).toBeLessThan(order.indexOf('Read more'));

  await page.getByRole('button', { name: 'Switch to Vietnamese' }).click();
  await expect(article(page).getByRole('heading', { level: 3, name: 'Ngày học, đêm ôn lại' })).toBeVisible();
});

// One lesson of each chapter: drawing all 25 scenes takes too long here, and unit tests check that no article is missing.
test('going from lesson to lesson shows the article of each', async ({ page }) => {
  await page.goto('./#/lessons');
  for (const { scenes } of chapters) {
    const { id } = scenes[0]!;
    const text = (await loadArticle(id))!;
    await page.evaluate((hash) => { window.location.hash = hash; }, `#/lessons/${id}`);
    await expect(article(page).getByRole('heading', { level: 3 }), id).toHaveText(text.sections.map(({ title }) => title.en));
  }
});

test('the article keeps lines readable, text large and the page inside the screen', async ({ page }) => {
  for (const language of ['en', 'vi']) {
    await page.addInitScript(([key, value]) => localStorage.setItem(key!, value!), [LANGUAGE_STORAGE_KEY, language]);
    await page.goto('./#/lessons/sleep');
    await page.reload();
    await expect(article(page).getByRole('heading', { level: 3 })).toHaveCount(5);
    const measured = await article(page).evaluate((element) => {
      const paragraph = element.querySelector('h3 ~ p')!;
      const style = getComputedStyle(paragraph);
      const lines = paragraph.getBoundingClientRect().height / parseFloat(style.lineHeight);
      return {
        perLine: paragraph.textContent.length / lines,
        size: parseFloat(style.fontSize),
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });
    // The owner wants the text as wide as the picture, so the lines are longer than the usual 75 characters.
    expect(measured.perLine).toBeLessThanOrEqual(110);
    expect(measured.size).toBeGreaterThanOrEqual(17);
    expect(measured.overflow).toBe(0);
  }
});

test('the article stands below the picture, and the list of its parts below the explanation', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones have one column.');
  await page.goto('./#/lessons/sleep');
  await expect(article(page).getByRole('heading', { level: 3 })).toHaveCount(5);
  const picture = page.locator('main article canvas').first();
  await expect(picture).toBeVisible();
  const list = page.getByRole('navigation', { name: 'In this article' });
  /** The left and right edge of something on the page. */
  const edges = async (of: Locator) => {
    const { x, width } = (await of.boundingBox())!;
    return { left: x, right: x + width };
  };
  for (const width of [960, 1280, 1920]) {
    // Low enough for the explanation to stand beside the picture.
    await page.setViewportSize({ width, height: 800 });
    await expect(async () => {
      const [above, text, parts, whole] = await Promise.all([picture, article(page).locator('h3 ~ p').first(), list, article(page)].map(edges));
      expect(text!.left, `${width}: left of the text`).toBeCloseTo(above!.left, 0);
      expect(above!.right - text!.right, `${width}: right of the text`).toBeGreaterThanOrEqual(0);
      expect(above!.right - text!.right, `${width}: right of the text`).toBeLessThanOrEqual(32);
      expect(Math.abs(parts!.left - above!.right), `${width}: left of the list`).toBeLessThanOrEqual(2);
      expect(parts!.right, `${width}: right of the list`).toBeCloseTo(whole!.right, 0);
    }).toPass({ timeout: 10_000 });
  }
});

test('the scene waits while the reader is down in the article, and goes on when they come back', async ({ page }) => {
  await page.goto('./#/lessons/sleep');
  const pause = page.getByRole('button', { name: 'Pause', exact: true });
  await expect(pause).toBeVisible();
  await article(page).getByRole('heading', { level: 3 }).last().scrollIntoViewIfNeeded();
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toHaveCount(1);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(pause).toBeVisible();
});

/** A phone held sideways and upright. */
const SIDEWAYS = { width: 844, height: 390 };
const UPRIGHT = { width: 390, height: 844 };

for (const [name, first, turned] of [
  ['held sideways', SIDEWAYS, SIDEWAYS],
  ['turned sideways', UPRIGHT, SIDEWAYS],
  ['turned upright', SIDEWAYS, UPRIGHT],
] as const) {
  test(`the scene starts, waits and goes on in the same way on a phone ${name}`, async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Only phones are turned.');
    const pause = page.getByRole('button', { name: 'Pause', exact: true });
    await page.setViewportSize(first);
    await page.goto('./#/lessons/sleep');
    await expect(pause).toBeVisible();
    await page.setViewportSize(turned);
    await article(page).getByRole('heading', { level: 3 }).last().scrollIntoViewIfNeeded();
    await expect(page.getByRole('button', { name: 'Play', exact: true })).toHaveCount(1);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(pause).toBeVisible();
  });
}

test('the list of parts scrolls to a section', async ({ page, isMobile }) => {
  test.skip(isMobile, 'There is no room for the list on phones.');
  await page.goto('./#/lessons/sleep');
  await page.getByRole('navigation', { name: 'In this article' }).getByRole('button', { name: 'What scientists are not sure about' }).click();
  await expect(page.getByRole('heading', { name: 'What scientists are not sure about' })).toBeInViewport();
  await expect(page).toHaveURL(/#\/lessons\/sleep$/);
});

test('the words the owner found difficult open right at their step, and the scene waits', async ({ page, isMobile }) => {
  test.slow();
  await openInVietnamese(page, 'touch-pain');
  const press = (name: string) => (isMobile ? word(page, name).tap() : word(page, name).click());
  const steps = [
    ['touch-pain', 'crossing', 'hành não'],
    ['touch-pain', 'many-regions', 'thuỳ đảo'],
    ['touch-pain', 'many-regions', 'vỏ não hồi đai'],
    ['touch-pain', 'dampening', 'não giữa'],
    ['hand-movement', 'command', 'cầu não'],
    ['vision', 'edges', 'vỏ não thị giác sơ cấp'],
  ] as const;
  let open = 'touch-pain';
  for (const [id, phase, name] of steps) {
    if (id !== open) await page.goto(`./#/lessons/${id}`);
    open = id;
    const scene = lessonScenes.find((candidate) => candidate.id === id)!;
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(scene.title.vi);
    await seek(page, phaseRange(scene as typeof vision, phase as 'edges').start + 0.5);
    await press(name);
    await expectCardInView(page, name);
    await expect(page.getByRole('button', { name: 'Phát', exact: true })).toBeVisible();
    const step = await page.getByRole('slider', { name: 'Thanh thời gian' }).inputValue();
    await page.waitForTimeout(400);
    expect(await page.getByRole('slider', { name: 'Thanh thời gian' }).inputValue()).toBe(step);
    await page.keyboard.press('Escape');
    await expect(card(page)).toHaveCount(0);
    await expect(word(page, name)).toBeFocused();
  }
});

test('a word opened before the picture is ready keeps the scene from starting', async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(/\.glb/, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto('./#/lessons/sleep');
  await word(page, 'brain waves').click();
  await expect(card(page)).toBeVisible();
  release();
  await expect(page.locator('[data-stage="3d"] canvas').first()).toBeVisible();
  await page.waitForTimeout(1500);
  expect(await page.getByRole('slider', { name: 'Timeline' }).inputValue()).toBe('0');
  await expect(card(page)).toBeVisible();
});

test('a word works with the keyboard alone, and its link leads to the region', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones have no keyboard.');
  await page.goto('./#/lessons/touch-pain');
  await seek(page, phaseRange(touchPain, 'many-regions').start + 0.5);
  await word(page, 'insula').focus();
  await page.keyboard.press('Enter');
  await expect(card(page)).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(word(page, 'insula')).toBeFocused();
  await page.keyboard.press('Space');
  await page.keyboard.press('Tab');
  const link = card(page).getByRole('link', { name: 'See it on the 3D brain' });
  await expect(link).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#\/region\/insula$/);
  await expect(card(page)).toHaveCount(0);
});

test('a second press or a press elsewhere closes the meaning', async ({ page, isMobile }) => {
  await page.goto('./#/lessons/sleep');
  const target = article(page).locator('button[popovertarget]').first();
  const press = () => (isMobile ? target.tap() : target.click());
  await target.scrollIntoViewIfNeeded();
  await press();
  await expect(card(page)).toBeVisible();
  await press();
  await expect(card(page)).toHaveCount(0);
  await press();
  await expect(card(page)).toBeVisible();
  const title = article(page).getByRole('heading', { level: 3 }).last();
  await title.scrollIntoViewIfNeeded();
  await (isMobile ? title.tap() : title.click());
  await expect(card(page)).toHaveCount(0);
});

for (const block of ['start', 'center', 'end'] as const) test(`meanings stay on the screen with the word at the ${block} of it, and the word is large enough to press`, async ({ page }) => {
  await openInVietnamese(page, 'sleep');
  await expect(article(page).getByRole('heading', { level: 3 })).toHaveCount(5);
  const words = article(page).locator('button[popovertarget]');
  expect(await words.count()).toBeGreaterThan(0);
  for (const target of await words.all()) {
    const name = (await target.textContent())!;
    await target.evaluate((element, position) => element.scrollIntoView({ block: position }), block);
    const area = await target.evaluate((element) => {
      const style = getComputedStyle(element, '::after');
      return { width: parseFloat(style.width), height: parseFloat(style.height) };
    });
    expect(area.height, name).toBeGreaterThanOrEqual(40);
    await target.click();
    await expectCardInView(page, name);
    await page.keyboard.press('Escape');
  }
});
