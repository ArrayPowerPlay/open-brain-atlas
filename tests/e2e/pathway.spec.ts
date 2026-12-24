/**
 * End-to-end tests for the personal pathway in the Lessons tab:
 * button font inheritance, compact collapsible onboarding (no pre-selection), watched scenes,
 * exact axon progress light alignment, resume target, Next/Previous focus & speed preservation,
 * region-first quiz review suggestions, local-only persistence, safe reset, and bad/blocked storage.
 */
import { expect, test, type Page } from '@playwright/test';
import { lessonScenes, openChapters, phaseRange } from '../../src/data/lessons/index.ts';
import { PATHWAY_VERSION } from '../../src/features/lessons/pathway/model.ts';
import { PATHWAY_KEY } from '../../src/features/lessons/pathway/pathwayState.ts';
import { PROGRESS_KEY } from '../../src/features/quiz/state/quizState.ts';
import { chooseTheme } from './support/theme.ts';

const timeline = (page: Page) => page.getByRole('slider', { name: /^(Timeline|Thanh thời gian)$/ });
const speed = (page: Page) => page.getByRole('slider', { name: /^(Speed|Tốc độ)$/ });

/** Seeds quiz progress with hippocampus and amygdala, which both have a linked lesson. */
async function seedQuizMistakes(page: Page) {
  await page.addInitScript(
    ({ key }) => {
      const data = {
        version: 1,
        decks: {
          'name-region': {
            answered: 2,
            last: 'hippocampus',
            cards: {
              hippocampus: { box: 0, due: 4 },
              amygdala: { box: 0, due: 5 },
            },
          },
        },
      };
      localStorage.setItem(key, JSON.stringify(data));
    },
    { key: PROGRESS_KEY },
  );
}

test('every button in the Lessons tab inherits the body font family', async ({ page }) => {
  await seedQuizMistakes(page);
  await page.goto('./#/lessons');
  await page.evaluate(() => document.fonts.ready);

  const checkFonts = async () =>
    page.evaluate(() => {
      const bodyFont = getComputedStyle(document.body).fontFamily;
      return [...document.querySelectorAll<HTMLButtonElement>('main button')]
        .filter((button) => button.checkVisibility())
        .map((button) => ({
          text: button.textContent.trim(),
          font: getComputedStyle(button).fontFamily,
          matches: getComputedStyle(button).fontFamily === bodyFont,
        }));
    });

  for (const item of await checkFonts()) {
    expect(item.matches, `Button "${item.text}" used font ${item.font}`).toBe(true);
  }

  await page.getByRole('button', { name: 'Pick a starting point' }).click();
  for (const item of await checkFonts()) {
    expect(item.matches, `Expanded button "${item.text}" used font ${item.font}`).toBe(true);
  }
});

test('first visit shows a compact one-line prompt, expands with nothing pre-selected, and skips cleanly', async ({ page }) => {
  await page.goto('./#/lessons');
  const onboarding = page.getByRole('complementary', { name: 'Not sure where to start?' });
  await expect(onboarding).toBeVisible();
  // Collapsed by default: no radio inputs in the DOM yet.
  await expect(onboarding.getByRole('radio')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(openChapters.map(({ title }) => title.en));

  await onboarding.getByRole('button', { name: 'Pick a starting point' }).click();
  // Nothing is pre-selected, and submit stays disabled until both answers are chosen.
  for (const radio of await onboarding.getByRole('radio').all()) {
    await expect(radio).not.toBeChecked();
  }
  await expect(onboarding.getByRole('button', { name: 'Suggest a starting point' })).toBeDisabled();

  await onboarding.getByRole('button', { name: 'Skip' }).click();
  await expect(onboarding).toBeHidden();
  await page.reload();
  await expect(page.getByRole('complementary', { name: 'Not sure where to start?' })).toBeHidden();
});

test('answering onboarding shows a single compact line and keeps all scenes open', async ({ page }) => {
  await page.goto('./#/lessons');
  const onboarding = page.getByRole('complementary', { name: 'Not sure where to start?' });
  await onboarding.getByRole('button', { name: 'Pick a starting point' }).click();
  await onboarding.getByText('Know the basics').click();
  await onboarding.getByText('How neurons connect & learn').click();
  await onboarding.getByRole('button', { name: 'Suggest a starting point' }).click();

  await expect(onboarding).toContainText('You could start with: Crossing a synapse');
  await expect(onboarding).not.toContainText('still being written');
  await expect(onboarding.getByRole('link')).toHaveAttribute('href', '#/lessons/synapse');
  await expect(onboarding.getByRole('button', { name: 'Change my answers' })).toBeVisible();
  await expect(page.locator('main ol a')).toHaveCount(lessonScenes.length);
});

test('marks a scene watched only at the last step and stops the fibre light dead-center on the last consecutive knot', async ({ page }) => {
  const firstTwo = openChapters[0]!.scenes.slice(0, 2);
  const scene = firstTwo[0]!;
  await page.goto(`./#/lessons/${scene.id}`);
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.goto('./#/lessons');
  await expect(page.locator(`a[data-scene="${scene.id}"]`)).not.toHaveAttribute('data-watched', 'true');
  await expect(page.getByRole('link', { name: 'Continue learning' })).toHaveAttribute('href', `#/lessons/${scene.id}`);

  // Watch the first two scenes to the last step.
  for (const item of firstTwo) {
    await page.goto(`./#/lessons/${item.id}`);
    await page.getByRole('button', { name: 'Pause', exact: true }).click();
    const lastPhaseStart = phaseRange(item, item.phases.at(-1)!.id).start;
    await timeline(page).fill(String(lastPhaseStart + 0.5));
  }

  await page.goto('./#/lessons');
  await expect(page.getByText(`2/${openChapters[0]!.scenes.length} watched`)).toBeVisible();

  // The light grows to the knot of the second scene, which is found by its scene, and ends in its middle with full opacity.
  const light = () => page.evaluate((id) => {
    const content = document.querySelector<HTMLElement>('main section:first-of-type [data-lit="partial"]')!;
    const after = getComputedStyle(content, '::after');
    const knot = content.querySelector(`a[data-scene="${id}"] > :first-child`)!.getBoundingClientRect();
    const end = content.getBoundingClientRect().top + parseFloat(after.top) + parseFloat(after.height);
    return { off: Math.abs(end - (knot.top + knot.height / 2)), opacity: Number(after.opacity) };
  }, firstTwo[1]!.id);
  await expect.poll(async () => (await light()).off).toBeLessThan(2);
  expect((await light()).opacity).toBe(1);

  await page.reload();
  await expect(page.getByText(`2/${openChapters[0]!.scenes.length} watched`)).toBeVisible();
});

test('Continue learning resumes an unfinished scene, and Next/Previous keep focus and speed', async ({ page }) => {
  const [first, second] = openChapters[0]!.scenes;
  await page.goto(`./#/lessons/${second!.id}`);
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  const midTime = phaseRange(second!, second!.phases[1]!.id).start + 1;
  await timeline(page).fill(String(midTime));
  await page.getByRole('link', { name: 'All chapters' }).click();

  await page.getByRole('link', { name: 'Continue learning' }).click();
  await expect(page).toHaveURL(new RegExp(`#/lessons/${second!.id}$`));
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  expect(Number(await timeline(page).inputValue())).toBeGreaterThanOrEqual(midTime - 0.5);

  // Move to previous scene: speed stays, focus lands on the new scene title.
  await speed(page).fill('0.4');
  await page.getByRole('link', { name: /^Previous/ }).click();
  await expect(page).toHaveURL(new RegExp(`#/lessons/${first!.id}$`));
  await expect(page.getByRole('heading', { level: 1, name: first!.title.en })).toBeFocused();
  await expect(speed(page)).toHaveValue('0.4');
});

test('suggests missed brain regions after the chapters and only links genuinely related lessons', async ({ page }) => {
  await seedQuizMistakes(page);
  await page.goto('./#/lessons');

  const review = page.getByRole('complementary', { name: 'Worth another look' });
  await expect(review).toBeVisible();
  // Placed below the last chapter so the top stays airy.
  const positions = await page.evaluate(() => {
    const sections = [...document.querySelectorAll('main section')];
    const lastChapter = sections.at(-1)!.getBoundingClientRect();
    const reviewBox = document.querySelector('[aria-label="Worth another look"]')!.getBoundingClientRect();
    return { lastChapterBottom: lastChapter.bottom, reviewTop: reviewBox.top };
  });
  expect(positions.reviewTop).toBeGreaterThanOrEqual(positions.lastChapterBottom);

  // Hippocampus links to 3D brain AND its genuinely related lesson (LTP/LTD).
  await expect(review.getByRole('link', { name: 'Hippocampus' })).toHaveAttribute('href', '#/region/hippocampus');
  await expect(review.getByRole('link', { name: /Related lesson: Stronger or weaker synapses/ })).toHaveAttribute('href', '#/lessons/ltp-ltd');
  // So does the amygdala. Lessons that do not discuss these regions are not offered.
  await expect(review.getByRole('link', { name: 'Amygdala' })).toHaveAttribute('href', '#/region/amygdala');
  await expect(review.getByRole('link', { name: /Related lesson: When something scares you/ })).toHaveAttribute('href', '#/lessons/fear-response');
  await expect(review.getByRole('link', { name: /Excite or inhibit/ })).toHaveCount(0);

  // Switch to Vietnamese and verify translations.
  await page.getByRole('button', { name: 'Switch to Vietnamese' }).click();
  const reviewVi = page.getByRole('complementary', { name: 'Nên xem lại' });
  await expect(reviewVi).toContainText('Hồi hải mã (Hippocampus)');
  await expect(reviewVi).toContainText('Bạn từng trả lời sai 1 câu về vùng này');
});

test('deleting lesson progress asks first and leaves quiz progress untouched', async ({ page }) => {
  await seedQuizMistakes(page);
  await page.addInitScript(
    ({ key, version }) => {
      localStorage.setItem(
        key,
        JSON.stringify({ version, watched: ['neuron-anatomy'], last: { sceneId: 'neuron-anatomy', time: 10 }, onboarding: { status: 'skipped' } }),
      );
    },
    { key: PATHWAY_KEY, version: PATHWAY_VERSION },
  );

  await page.goto('./#/lessons');
  await expect(page.locator('a[data-scene="neuron-anatomy"]')).toHaveAttribute('data-watched', 'true');
  await page.getByRole('button', { name: 'Delete lesson progress' }).click();
  await expect(page.getByText('Delete your lesson progress? Your quiz progress will stay.')).toBeVisible();
  await page.getByRole('button', { name: 'Delete progress' }).click();

  await expect(page.locator('a[data-scene="neuron-anatomy"]')).not.toHaveAttribute('data-watched', 'true');
  const quizStillThere = await page.evaluate((key) => localStorage.getItem(key), PROGRESS_KEY);
  expect(quizStillThere).not.toBeNull();
  const parsedQuiz = JSON.parse(quizStillThere!) as { decks: Record<string, { cards: Record<string, { box: number }> }> };
  expect(parsedQuiz.decks['name-region']!.cards.hippocampus!.box).toBe(0);
});

test('does not use sessionStorage for pathway data', async ({ page }) => {
  const scene = openChapters[0]!.scenes[0]!;
  await page.goto(`./#/lessons/${scene.id}`);
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.goto('./#/lessons');
  const sessionKeys = await page.evaluate(() => Object.keys(sessionStorage));
  expect(sessionKeys).toEqual([]);
});

test('stays usable when saved pathway JSON is corrupted or storage is blocked', async ({ page }) => {
  await page.addInitScript(
    ({ key }) => {
      localStorage.setItem(key, '{broken-json');
    },
    { key: PATHWAY_KEY },
  );
  await page.goto('./#/lessons');
  await expect(page.getByRole('heading', { level: 1, name: 'Lessons' })).toBeVisible();
  await expect(page.locator('main ol a')).toHaveCount(lessonScenes.length);
});

test('works when localStorage throws', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('blocked');
      },
    });
  });
  await page.goto('./#/lessons');
  await expect(page.getByRole('heading', { level: 1, name: 'Lessons' })).toBeVisible();
  await page.getByRole('button', { name: 'Skip' }).click();
  await expect(page.getByRole('complementary', { name: 'Not sure where to start?' })).toBeHidden();
});

for (const theme of ['dark', 'light'] as const) {
  test(`overview with pathway panels has no horizontal overflow in ${theme} theme`, async ({ page }) => {
    await chooseTheme(page, theme);
    await seedQuizMistakes(page);
    await page.goto('./#/lessons');
    await expect(page.getByRole('complementary', { name: 'Not sure where to start?' })).toBeVisible();
    await expect(page.getByRole('complementary', { name: 'Worth another look' })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('links of the pathway are high enough for a finger, also where a remark lies close to them', async ({ page }) => {
  await seedQuizMistakes(page);
  await page.goto('./#/lessons');
  const review = page.getByRole('complementary', { name: 'Worth another look' });
  await expect(review.getByRole('link')).toHaveCount(4);
  for (const link of await review.getByRole('link').all()) {
    await link.scrollIntoViewIfNeeded();
    /** How many pixels of height, down the middle of the link, a press really reaches. */
    const reached = await link.evaluate((element) => {
      const { left, top, width, height } = element.getBoundingClientRect();
      return Array.from({ length: Math.round(height) }, (_, y) => document.elementFromPoint(left + width / 2, top + y + 0.5)).filter((hit) => hit && element.contains(hit)).length;
    });
    expect(reached, (await link.textContent()) ?? '').toBeGreaterThanOrEqual(43);
  }
});

test('in the list of scenes a short title stands in the middle of its row, and the number of a long one beside its first line', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The list is only there all the time on a large screen');
  await page.goto('./#/lessons/synapse');
  const titles = page.getByRole('navigation', { name: 'Scenes' }).locator('ol:not([hidden]) a');
  await expect(titles.first()).toBeVisible();
  const rows = await titles.evaluateAll((links) =>
    links.map((link) => {
      /** Returns the lines of text of a part. */
      const linesOf = (part: Element) => {
        const range = document.createRange();
        range.selectNodeContents(part);
        return [...range.getClientRects()].filter(({ width }) => width > 0);
      };
      const [number, title] = [linesOf(link.children[0]!), linesOf(link.children[1]!)];
      const row = link.getBoundingClientRect();
      const middle = (box: DOMRect) => box.top + box.height / 2;
      return { lines: title.length, offCentre: Math.abs(middle(title[0]!) - middle(row)), offFirstLine: Math.abs(middle(number[0]!) - middle(title[0]!)) };
    }),
  );
  expect(rows.some(({ lines }) => lines === 1)).toBe(true);
  expect(rows.some(({ lines }) => lines > 1)).toBe(true);
  for (const { lines, offCentre, offFirstLine } of rows) {
    expect(offFirstLine).toBeLessThan(2);
    if (lines === 1) expect(offCentre).toBeLessThan(2);
  }
});
