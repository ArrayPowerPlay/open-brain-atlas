/**
 * End-to-end tests for the back and forward buttons: they lead to the place where the visitor was reading, with everything
 * around it as it was. Links still open a page at its top.
 */
import { expect, test, type Page } from '@playwright/test';

// Lessons open with their 3D scene, which takes long to draw without a graphics card.
test.describe.configure({ timeout: 90_000 });

const scrolled = (page: Page) => page.evaluate(() => window.scrollY);
const timeline = (page: Page) => page.getByRole('slider', { name: 'Timeline' });
const speed = (page: Page) => page.getByRole('slider', { name: 'Speed' });
const article = (page: Page, locale = 'en-US') => page.getByRole('region', { name: locale === 'vi-VN' ? 'Tìm hiểu kỹ hơn' : 'In more detail' });
/** The difficult words of the article. */
const words = (page: Page) => article(page).locator('button[popovertarget]');

/** Expects the page to come to rest at a place. The place is measured in whole pixels, give or take one. */
async function expectPlace(page: Page, place: number) {
  await expect.poll(() => scrolled(page).then((now) => Math.abs(now - place))).toBeLessThanOrEqual(1);
  // It must also stay there, whatever still arrives.
  await page.waitForTimeout(500);
  expect(Math.abs((await scrolled(page)) - place)).toBeLessThanOrEqual(1);
}

/** Scrolls to a word in the middle of the article, opens the dictionary from its card, and returns the place of the page. */
async function lookUpWord(page: Page) {
  const word = words(page).nth(Math.floor((await words(page).count()) / 2));
  await word.evaluate((element) => element.scrollIntoView({ block: 'center' }));
  await word.click();
  const place = await scrolled(page);
  expect(place).toBeGreaterThan(600);
  await page.locator('[popover]:popover-open').getByRole('link', { name: 'Open in the brain dictionary' }).click();
  await expect(page).toHaveURL(/#\/glossary\//);
  await expect(page.getByRole('heading', { level: 1, name: 'Brain dictionary' })).toBeVisible();
  return place;
}

for (const lesson of ['synapse', 'sleep']) {
  test(`after a word was looked up, back leads to the same line, step and speed: ${lesson}`, async ({ page }) => {
    await page.goto(`./#/lessons/${lesson}`);
    await expect(words(page).first()).toBeVisible();
    await speed(page).fill('1.5');
    await page.getByRole('button', { name: 'Pause', exact: true }).click();
    await timeline(page).fill('20');
    const step = await timeline(page).inputValue();
    const place = await lookUpWord(page);

    await page.goBack();
    await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
    await expectPlace(page, place);
    await expect(speed(page)).toHaveValue('1.5');
    await expect(timeline(page)).toHaveValue(step);
    // It was paused, so it still is.
    await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeAttached();

    await page.goForward();
    await expect(page.locator('article[aria-current="true"]').getByRole('heading')).toBeInViewport({ ratio: 1 });
  });
}

/** Leaves the site from the middle of an article, and makes its text arrive late from now on. Returns the place and the way to let it in. */
async function leaveSite(page: Page) {
  await page.goto('./#/lessons/sleep');
  await expect(words(page).first()).toBeVisible();
  await words(page).last().evaluate((element) => element.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(400);
  const place = await scrolled(page);
  let letIn = () => {};
  const arrival = new Promise<void>((resolve) => { letIn = resolve; });
  await page.route(/\/assets\/sleep-[^/]*\.js$/, async (route) => {
    await arrival;
    await route.continue();
  });
  await page.goto('about:blank');
  await page.goBack();
  await expect(page.getByText('Loading the article')).toBeAttached();
  return { place, letIn };
}

test('back from another site waits for a slow article and then shows the same place', async ({ page }) => {
  const { place, letIn } = await leaveSite(page);
  letIn();
  await expect(words(page).first()).toBeAttached();
  await expectPlace(page, place);
});

test('whoever scrolls while the article is on its way is not pulled along', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones have no wheel; the way through the code is the same');
  const { letIn } = await leaveSite(page);
  await page.mouse.move(400, 400);
  await page.mouse.wheel(0, -300);
  await page.waitForTimeout(400);
  const chosen = await scrolled(page);
  letIn();
  await expect(words(page).first()).toBeAttached();
  await expectPlace(page, chosen);
});

test('a reload stays at the same place, and back still works after it', async ({ page }) => {
  await page.goto('./#/facts');
  await expect(page.getByRole('article').first()).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 700));
  await page.evaluate(() => (window.location.hash = '#/resources'));
  await expect(page.getByRole('heading', { level: 1, name: 'Resources' })).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 500));
  await page.waitForTimeout(400);
  await page.reload();
  await expectPlace(page, 500);
  await page.goBack();
  await expect(page.getByRole('article').first()).toBeAttached();
  await expectPlace(page, 700);
});

test('links open a page at its top with the focus on it, also a page that was read before', async ({ page }) => {
  await page.goto('./#/facts');
  await expect(page.getByRole('article').first()).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 700));
  await page.evaluate(() => (window.location.hash = '#/resources'));
  await expect(page.getByRole('heading', { level: 1, name: 'Resources' })).toBeVisible();
  await expectPlace(page, 0);
  await expect(page.getByRole('main')).toBeFocused();
  await page.evaluate(() => window.scrollTo(0, 500));
  await page.evaluate(() => (window.location.hash = '#/facts'));
  await expect(page.getByRole('article').first()).toBeVisible();
  await expectPlace(page, 0);
});

test('facts keep their filter and the open explanation', async ({ page }) => {
  await page.goto('./#/facts');
  await page.getByRole('radio', { name: /^Myths/ }).check({ force: true });
  const count = await page.getByRole('article').count();
  const fact = page.getByRole('article').filter({ has: page.locator('details button[popovertarget]') }).last();
  await fact.locator('summary').click();
  await fact.locator('button[popovertarget]').first().evaluate((element) => element.scrollIntoView({ block: 'center' }));
  await fact.locator('button[popovertarget]').first().click();
  const place = await scrolled(page);
  await page.locator('[popover]:popover-open').getByRole('link', { name: 'Open in the brain dictionary' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Brain dictionary' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('article')).toHaveCount(count);
  await expect(fact.locator('details')).toHaveAttribute('open', '');
  await expectPlace(page, place);
});

test('the panel of a region is open at the same place', async ({ page }) => {
  await page.goto('./#/region/hippocampus');
  const panel = page.getByRole('complementary', { name: 'Hippocampus' });
  await panel.getByRole('button', { name: 'Learn more' }).click();
  await expect(panel.getByRole('heading', { name: 'Sources' })).toBeAttached();
  const word = panel.locator('button[popovertarget]').last();
  // Only the text of the panel, as a wheel or a finger would. `scrollIntoView` also moves boxes that visitors cannot scroll.
  await word.evaluate((element) => {
    const text = element.closest('aside')!.lastElementChild!;
    text.scrollTop += element.getBoundingClientRect().top - text.getBoundingClientRect().top - 150;
  });
  await page.waitForTimeout(400);
  await word.click();
  const y = (await word.boundingBox())!.y;
  await page.locator('[popover]:popover-open').getByRole('link', { name: 'Open in the brain dictionary' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Brain dictionary' })).toBeVisible();
  await page.goBack();
  await expect(panel.getByRole('button', { name: 'Show less' }).last()).toBeAttached();
  await expect.poll(async () => Math.abs((await word.boundingBox())!.y - y)).toBeLessThanOrEqual(1);
});

test('a chapter question that was left for its lesson is still answered', async ({ page }) => {
  await page.goto('./#/lessons/check/brain-cells');
  await page.locator('main ol button').first().click();
  await page.getByRole('button', { name: 'Next question' }).click();
  await page.locator('main ol button').first().click();
  const question = await page.locator('main h2').textContent();
  const verdict = await page.locator('main [role="status"]').textContent();
  await page.getByRole('link', { name: /Review this scene/ }).click();
  await expect(timeline(page)).toBeVisible();
  await page.goBack();
  await expect(page.locator('main h2')).toHaveText(question!);
  await expect(page.locator('main [role="status"]')).toHaveText(verdict!);
});

/** Filters the myths on the page of facts and scrolls down, then opens the resources afresh, so that the facts must load again. */
async function leaveMyths(page: Page) {
  await page.goto('./#/facts');
  await page.getByRole('radio', { name: /^Myths/ }).check({ force: true });
  await page.evaluate(() => window.scrollTo(0, 700));
  await page.evaluate(() => (window.location.hash = '#/resources'));
  await expect(page.getByRole('heading', { level: 1, name: 'Resources' })).toBeVisible();
  let letIn = () => {};
  const arrival = new Promise<void>((resolve) => { letIn = resolve; });
  await page.route(/\/assets\/FactsPage-[^/]*\.js$/, async (route) => {
    await arrival;
    await route.continue();
  });
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Resources' })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/#\/facts$/);
  // The page has not arrived, and stands still for longer than it takes to save its place.
  await page.waitForTimeout(500);
  await expect(page.getByRole('article')).toHaveCount(0);
  return letIn;
}

const waysOut = {
  'by going forward': async (page: Page) => { await page.goForward(); },
  'with a key, as Alt and an arrow do': async (page: Page) => {
    await page.keyboard.press('Alt');
    await page.goForward();
  },
  'to another site': async (page: Page) => { await page.goto('about:blank'); },
};

for (const [name, leave] of Object.entries(waysOut)) {
  test(`a page that was left again before it had loaded is still remembered: ${name}`, async ({ page }) => {
    const letIn = await leaveMyths(page);
    await leave(page);
    await expect(page).not.toHaveURL(/#\/facts$/);
    letIn();
    await page.goBack();
    await expect(page.getByRole('article').first()).toBeAttached();
    await expect(page.getByRole('radio', { name: /^Myths/ })).toBeChecked();
    await expectPlace(page, 700);
  });
}

test('what the visitor changes after coming back replaces what was remembered', async ({ page }) => {
  const letIn = await leaveMyths(page);
  letIn();
  await expect(page.getByRole('radio', { name: /^Myths/ })).toBeChecked();
  const first = page.getByRole('article').first();
  const title = await first.getByRole('heading').textContent();
  await first.locator('summary').click();
  await page.evaluate(() => window.scrollTo(0, 650));
  // Long enough to be saved while the explanation is open.
  await page.waitForTimeout(400);
  await first.locator('summary').click();
  await page.getByRole('radio', { name: /^All/ }).check({ force: true });
  await page.evaluate(() => window.scrollTo(0, 400));
  await page.evaluate(() => (window.location.hash = '#/resources'));
  await expect(page.getByRole('heading', { level: 1, name: 'Resources' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('radio', { name: /^All/ })).toBeChecked();
  const same = page.getByRole('article').filter({ has: page.getByRole('heading', { name: title!, exact: true }) });
  await expect(same.locator('details')).not.toHaveAttribute('open');
  await expectPlace(page, 400);
});

for (const [locale, name, lesson] of [
  ['en-US', 'Back to the 3D brain: Hippocampus', 'How a memory forms'],
  ['vi-VN', 'Về não 3D: Hồi hải mã', 'Một ký ức hình thành'],
] as const) {
  test.describe(`a lesson opened from a region, ${locale}`, () => {
    test.use({ locale });

    test('leads back to that region from its top and its end, also after a word was looked up and after a reload', async ({ page, isMobile }) => {
      await page.goto('./#/region/hippocampus');
      await page.getByRole('complementary').locator('a[href="#/lessons/memory-formation"]').click();
      await expect(page.getByRole('heading', { level: 1, name: lesson })).toBeAttached();
      const back = page.getByRole('link', { name, exact: true });
      await expect(back).toHaveCount(2);
      // On a phone it stands right below the picture and its explanation.
      if (!isMobile) await expect(back.first()).toBeInViewport({ ratio: 1 });
      const box = (await back.first().boundingBox())!;
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(43.9);
      expect(box.y).toBeLessThan((await article(page, locale).boundingBox())!.y);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

      await page.evaluate(() => (window.location.hash = '#/glossary/hippocampus'));
      await expect(page.locator('#term-hippocampus')).toBeVisible();
      await page.goBack();
      await expect(back).toHaveCount(2);
      await page.waitForTimeout(400);
      await page.reload();
      await expect(back).toHaveCount(2);

      await back.last().click();
      await expect(page).toHaveURL(/#\/region\/hippocampus$/);
      await expect(page.getByRole('complementary')).toBeVisible();
    });
  });
}

test('only the lesson that was opened from a region leads back to it', async ({ page }) => {
  const back = page.getByRole('link', { name: /^Back to the 3D brain/ });
  await page.goto('./#/region/hippocampus');
  await page.getByRole('complementary').locator('a[href="#/lessons/memory-formation"]').click();
  await expect(back).toHaveCount(2);
  await page.getByRole('link', { name: /^Go to the next scene/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'How a memory forms' })).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
  await expect(back).toHaveCount(0);
  await page.goto('./#/lessons');
  await page.locator('a[data-scene="memory-formation"]').click();
  await expect(page.getByRole('heading', { level: 1, name: 'How a memory forms' })).toBeAttached();
  await expect(back).toHaveCount(0);
});
