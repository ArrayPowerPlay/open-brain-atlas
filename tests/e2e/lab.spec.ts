/**
 * End-to-end tests for the lab: every experiment reacts to its settings, links carry them, and it all works with the
 * keyboard, on phones and without 3D.
 */
import { expect, test, type Page } from '@playwright/test';
import { showTab } from './support/navigation.ts';
import { withoutWebGL } from './support/webgl.ts';

/** Drawing in software is slow, and an experiment needs some seconds of its own time to show a result. */
const RESULT = { timeout: 75_000 };
test.describe.configure({ timeout: 150_000 });

/** The explanation of what has just happened. */
const outcome = (page: Page) => page.locator('[data-outcome]');
/** The moment that the picture shows. */
const shownTime = (page: Page) => page.locator('[data-shown]').evaluate((stage) => Number((stage as HTMLElement).dataset.shown));

/** Opens an address of the lab and waits for the first picture. */
async function open(page: Page, address: string) {
  await page.goto(`./#/lab${address}`);
  await expect(page.locator('[data-shown]')).toBeAttached({ timeout: 45_000 });
}

test('a harder push makes the neuron fire, with the keyboard alone and without starting over', async ({ page }) => {
  await page.goto('./#/quiz');
  await (await showTab(page, 'Experiments')).click();
  await expect(page).toHaveTitle(/^Experiments/);
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'below', RESULT);
  const before = await shownTime(page);

  const strength = page.getByRole('slider', { name: 'Stimulation' });
  await strength.focus();
  await page.keyboard.press('End');
  await expect(strength).toHaveValue('100');
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'fires', RESULT);
  await expect(outcome(page)).toContainText('impulses per second');
  expect(await shownTime(page)).toBeGreaterThan(before);
  await expect(page).toHaveURL(/#\/lab\/stimulate\?strength=100&inputs=2&inhibition=0$/);

  // The first challenge asks for one input, the second for silence by inhibition.
  await page.getByRole('radio', { name: '1' }).check({ force: true });
  await expect(page.locator('[data-done="true"]')).toHaveCount(1, RESULT);
  await page.getByRole('slider', { name: 'Inhibition' }).press('End');
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'held', RESULT);
  await expect(page.locator('[data-done="true"]')).toHaveCount(2);

  // Moving a slider is not a step of its own for the back button.
  await page.goBack();
  await expect(page).toHaveURL(/#\/quiz$/);
});

test('a new setting takes back the explanation at once, as the picture no longer shows what it says', async ({ page }) => {
  await open(page, '/stimulate?strength=100&inputs=3&inhibition=0');
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'fires', RESULT);
  // Read in the same breath as the click: a moment later the old words would be just as wrong, but harder to catch.
  const said = await page.getByRole('button', { name: 'Held back' }).evaluate(async (button) => {
    (button as HTMLButtonElement).click();
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return document.querySelector('[data-outcome]')!.textContent;
  });
  expect(said).not.toContain('impulses per second');
  expect(said).toContain('You have just changed the settings');
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'held', RESULT);
});

test('the name of the inhibitory input can be read however weak the input is', async ({ page }) => {
  for (const inhibition of [0, 50]) {
    await open(page, `/stimulate?strength=30&inputs=2&inhibition=${inhibition}`);
    await expect(page.locator('[data-label="inhibitory"]')).toHaveCSS('opacity', '1', RESULT);
  }
});

test('without its myelin the signal is lost, and a patch in between lets it arrive', async ({ page }) => {
  await open(page, '/myelin?pieces=31&thickness=100');
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'same', RESULT);
  for (const piece of [2, 3, 4]) await page.getByRole('checkbox', { name: `Piece ${piece}` }).press('Space');
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'lost', RESULT);
  await page.getByRole('button', { name: 'Every other one' }).click();
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'slower', RESULT);
  await expect(page.locator('[data-done="true"]')).toHaveCount(2);
});

test('the order of the impulses decides whether the link grows or shrinks', async ({ page }) => {
  await open(page, '/teach?first=1&gap=10&repeats=20');
  await page.getByRole('button', { name: 'Train', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Training…' })).toBeDisabled();
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'stronger', RESULT);
  await page.getByRole('radio', { name: 'B first' }).check({ force: true });
  await page.getByRole('button', { name: 'Train', exact: true }).click();
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'weaker', RESULT);
  await expect(page.locator('[data-panel="tries"] circle')).toHaveCount(2);
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(page.locator('[data-panel="tries"] circle')).toHaveCount(0);
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'ready');
});

test('a link carries the settings, and broken values fall back one by one', async ({ page, context, isMobile }) => {
  await open(page, '/stimulate?strength=70&inputs=9&inhibition=7');
  const [strength, inhibition] = [page.getByRole('slider', { name: 'Stimulation' }), page.getByRole('slider', { name: 'Inhibition' })];
  await expect(strength).toHaveValue('70');
  await expect(page.getByRole('radio', { name: '2' })).toBeChecked();
  await expect(inhibition).toHaveValue('0');

  await page.evaluate(() => (window.location.hash = '#/lab/stimulate?strength=85&inputs=3&inhibition=20'));
  await expect(strength).toHaveValue('85');
  await expect(inhibition).toHaveValue('20');

  if (!isMobile) await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: 'Copy link' }).click();
  if (!isMobile) {
    await expect(page.getByRole('button', { name: 'Link copied' })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/#\/lab\/stimulate\?strength=85&inputs=3&inhibition=20$/);
  }
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(strength).toHaveValue('30');

  await page.goto('./#/lab/no-such-thing');
  await expect(page).toHaveURL(/#\/lab$/);
  await expect(page.locator('[data-experiment="stimulate"]')).toBeVisible();
});

test('a link followed right after a setting has changed keeps its own address', async ({ page }) => {
  await page.clock.install({ time: 0 });
  await withoutWebGL(page);
  await page.goto('./#/lab/stimulate?strength=70&inputs=2&inhibition=0');
  const strength = page.getByRole('slider', { name: 'Stimulation' });
  await expect(strength).toHaveValue('70');
  const tab = await showTab(page, 'Experiments');

  // The address follows a setting a moment later. The clock stands still, so that the click comes before that on any machine.
  await page.clock.pauseAt(3_600_000);
  await strength.press('ArrowRight');
  await expect(strength).toHaveValue('75');
  await tab.click();
  await expect(page).toHaveURL(/#\/lab$/);
  await expect(strength).toHaveValue('30');
  await page.clock.runFor(1_000);
  await expect(page).toHaveURL(/#\/lab$/);
  await expect(strength).toHaveValue('30');

  // Without a link in between it still follows.
  await strength.press('ArrowRight');
  await page.clock.runFor(1_000);
  await expect(page).toHaveURL(/#\/lab\/stimulate\?strength=35&inputs=2&inhibition=0$/);
});

test('where the browser refuses to copy, the link can be selected', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('refused')) } }));
  await open(page, '/myelin?pieces=10&thickness=120');
  await page.getByRole('button', { name: 'Copy link' }).click();
  await expect(page.getByRole('textbox')).toHaveValue(/#\/lab\/myelin\?pieces=10&thickness=120$/);
});

test('the row of experiments leads from one to the next and back', async ({ page }) => {
  await open(page, '');
  const row = page.getByRole('navigation', { name: 'Choose an experiment' });
  await row.getByRole('link', { name: 'Teach two neurons' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Teach two neurons');
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await expect(row.getByRole('link', { name: 'Teach two neurons' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('link', { name: /^See the lesson/ })).toHaveAttribute('href', '#/lessons/hebbian-stdp');
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Stimulate a neuron');
});

for (const locale of ['en-US', 'vi-VN']) {
  test.describe(`on a phone in ${locale}`, () => {
    test.use({ locale });
    test('picture and settings are in sight together, and nothing runs over the edge', async ({ page, isMobile }) => {
      test.skip(!isMobile, 'Wide screens have them side by side');
      for (const id of ['stimulate', 'myelin', 'teach', 'network', 'when']) {
        await open(page, `/${id}`);
        await expect(page.locator(`[data-experiment="${id}"]`)).toBeVisible();
        const bar = (await page.getByRole('navigation', { name: /^(Main|Menu chính)$/ }).boundingBox())!.y;
        const inputs = page.locator('input[type="range"], fieldset label, select');
        for (const input of await inputs.all()) {
          const box = (await input.boundingBox())!;
          expect(box.y + box.height).toBeLessThanOrEqual(bar);
        }
        expect((await page.locator('[data-shown]').boundingBox())!.height).toBeGreaterThan(260);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
      }
    });
  });
}

test('without 3D a flat drawing runs the same experiment, and Three.js is never fetched', async ({ page }) => {
  const scripts: string[] = [];
  page.on('request', (request) => scripts.push(request.url()));
  await withoutWebGL(page);
  await page.goto('./#/lab/teach?first=1&gap=10&repeats=10');
  await expect(page.getByText('This browser can’t show 3D here')).toBeVisible();
  await page.getByRole('button', { name: 'Train', exact: true }).click();
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'stronger', RESULT);
  expect(scripts.filter((url) => /three|Stage/i.test(url))).toEqual([]);
});

test('a situation is told step by step, and can be changed, compared and followed without starting over', async ({ page }) => {
  await open(page, '/when');
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'fear/1');
  await expect(outcome(page)).toContainText('A dark shape in the corner');
  await expect(page.locator('[data-stage="3d"]')).toContainText('The whole brain is always active');

  // By hand through the steps, also while the picture stands still.
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.getByRole('button', { name: 'Next step' }).click();
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'fear/2');
  await expect(page.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Previous step' }).click();
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'fear/1');

  const before = await shownTime(page);
  await page.getByRole('radio', { name: 'sleep' }).check({ force: true });
  await expect(outcome(page)).toContainText('Quieting the wake-up system');
  for (const step of [2, 3, 4]) {
    await page.getByRole('button', { name: 'Next step' }).click();
    await expect(outcome(page)).toHaveAttribute('data-outcome', `sleep/${step}`);
  }
  await expect(page.locator('[data-done="true"]')).toHaveCount(1);
  expect(await shownTime(page)).toBeGreaterThanOrEqual(before);

  const show = page.getByRole('combobox', { name: 'Show' });
  await show.selectOption({ label: 'Compare: when you are afraid' });
  await expect(outcome(page)).toContainText('Mentioned only when you sleep');
  await page.getByRole('button', { name: 'Previous step' }).click();
  await expect(outcome(page)).toContainText(/In both: \d parts/);
  await expect(page.locator('[data-done="true"]')).toHaveCount(2);

  await show.selectOption({ label: 'Follow: thalamus' });
  await expect(outcome(page)).toContainText('Thalamus, when you are afraid');
  await expect(page.locator('[data-done="true"]')).toHaveCount(3);
  await expect(page).toHaveURL(/#\/lab\/when\?what=2&lens=15&pace=100$/);

  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'fear/1');
  await expect(page.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
  await expect(show).toHaveValue('0');
});

test('the story goes on by itself, and faster if the pace is higher', async ({ page }) => {
  await open(page, '/when?what=1&lens=0&pace=200');
  await expect(page.getByRole('radio', { name: 'read', exact: true })).toBeChecked();
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'read/2', RESULT);
  // Nine seconds of the story in four and a half of the clock.
  expect(await shownTime(page)).toBeLessThan(8);
});

test('without 3D the situations are drawn on the outlines of the brain', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  await withoutWebGL(page);
  await page.goto('./#/lab/when?what=3&lens=0&pace=100');
  await expect(page.getByRole('img', { name: /^A see-through brain/ })).toBeVisible();
  await page.getByRole('button', { name: 'Next step' }).click();
  await expect(outcome(page)).toHaveAttribute('data-outcome', 'remember/2');
  await expect(page.locator('[data-names="hippocampus"]')).toBeVisible(RESULT);
  expect(requests.filter((url) => /three|Stage|\.glb/i.test(url))).toEqual([]);
});

test.describe('a phone held sideways, 740 by 360', () => {
  test.use({ viewport: { width: 740, height: 360 } });
  test('shows the whole picture at once, and keeps it there while the settings scroll past', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'The size is set here, so one project is enough');
    for (const id of ['stimulate', 'myelin', 'teach', 'network', 'when']) {
      await open(page, `/${id}`);
      await expect(page.locator(`[data-experiment="${id}"]`)).toBeVisible();
      await expect(page.locator('[data-shown]')).toBeInViewport({ ratio: 0.99 });
      await page.locator('input, select').last().scrollIntoViewIfNeeded();
      await expect(page.locator('[data-shown]')).toBeInViewport({ ratio: 0.99 });
    }
  });
});
