/**
 * End-to-end tests for the quiz, with the real questions, the real 3D brain and the browser's own storage.
 */
import { expect, test, type Page } from '@playwright/test';
import {
  answerWritten,
  confirmButton,
  fixQuizDraws,
  flipButton,
  markPlace,
  nextButton,
  openFindRegion,
  openHiddenLabels,
  option,
  PLACES,
  prompt,
  verdict,
  writtenQuestion,
} from './support/quiz.ts';
import { largestDifference } from './support/pixels.ts';
import { waitForStillScene } from './support/scene.ts';
import { REGION_NAMES } from '../../src/data/regions/names.ts';
import { FIGURES, figureOf } from '../../src/features/quiz/engine/hiddenLabels.ts';

test.describe.configure({ timeout: 90_000 });

/** Returns the label or sign of a region on the brain. */
const label = (page: Page, id: string) => page.locator(`[data-label="${id}"]`);

const optionTexts = (page: Page) => page.locator('main ol button').allTextContents();

test.beforeEach(async ({ page }) => {
  await fixQuizDraws(page);
});

test('a mode opens from the list, and back returns there', async ({ page }) => {
  await page.goto('./#/quiz');
  await page.getByRole('link', { name: /Guess by function/ }).click();
  await expect(page).toHaveURL(/#\/quiz\/by-function$/);
  await expect(page).toHaveTitle('Guess by function · Open Brain Atlas');
  await expect(option(page, 3)).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Brain quiz');
  await page.goto('./#/quiz/left-brain');
  await expect(page).toHaveURL(/#\/quiz$/);
});

test('a missed question comes back in the same round, and the result lists its region', async ({ page }) => {
  await page.goto('./#/quiz/by-function');
  const missed = await answerWritten(page, false);
  await expect(verdict(page)).toContainText('Not quite');
  await expect(verdict(page)).toContainText(missed.explanation.en);
  await nextButton(page).click();
  for (let turn = 1; turn < 10; turn += 1) {
    if (turn === 4) expect(await writtenQuestion(page)).toBe(missed);
    await answerWritten(page, true);
    await expect(verdict(page)).toContainText('That’s right');
    await expect(nextButton(page)).toBeInViewport();
    await nextButton(page).click();
  }
  await expect(prompt(page)).toContainText('9 of 10 right');
  const review = page.getByRole('main').getByRole('listitem').getByRole('link');
  await expect(review).toHaveCount(1);
  await review.click();
  await expect(page).toHaveURL(new RegExp(`#/region/${missed.regionId}$`));
  await page.goBack();
  await expect(prompt(page)).toContainText('9 of 10 right');

  await page.getByRole('button', { name: 'Play another round' }).click();
  await expect(page.getByText('Question 1 of 10')).toBeVisible();
});

test('progress and the open question survive a reload and a visit to the region', async ({ page }) => {
  await page.goto('./#/quiz/by-function');
  await answerWritten(page, true);
  await nextButton(page).click();
  const question = await answerWritten(page, false);
  await page.getByRole('link', { name: /^Explore/ }).click();
  await expect(page).toHaveURL(new RegExp(`#/region/${question.regionId}$`));
  await page.goBack();
  expect(await writtenQuestion(page)).toBe(question);
  await page.reload();
  expect(await writtenQuestion(page)).toBe(question);
  await expect(verdict(page)).toContainText('Not quite');

  await page.goto('./#/quiz');
  const mode = page.getByRole('link', { name: /Guess by function/ });
  await expect(mode).toContainText('1 of 100 questions learned');
  await expect(mode).toContainText('2 of 10 answered');
  await page.getByRole('button', { name: 'Delete my progress' }).click();
  await page.getByRole('button', { name: 'Delete progress' }).click();
  await page.reload();
  await expect(mode).toContainText('100 questions');
});

test('changing the language keeps the question and the order of its answers', async ({ page }) => {
  await page.goto('./#/quiz/by-function');
  const question = await writtenQuestion(page);
  const english = await optionTexts(page);
  await page.getByRole('button', { name: 'Switch to Vietnamese' }).click();
  await expect(prompt(page)).toHaveText(question.prompt.vi);
  const translated = english.map((text) => {
    const found = question.options.find((candidate) => candidate.text.en === text.slice(1));
    return text.slice(0, 1) + (found?.text.vi ?? '?');
  });
  expect(await optionTexts(page)).toEqual(translated);
});

test('name the region: wrong, then the same draw answered right with the keyboard', async ({ page }) => {
  await page.goto('./#/quiz/name-region');
  await waitForStillScene(page);
  const names = (await optionTexts(page)).map((text) => text.slice(1));
  // Nothing on the page may name the region before the answer.
  await expect(page.getByTestId('hover-label')).toBeEmpty();
  const asked = await page.locator('canvas').screenshot();
  await page.keyboard.press('1');
  const link = page.getByRole('link', { name: /^Explore/ });
  const name = ((await link.textContent()) ?? '').replace('Explore: ', '');
  const right = names.indexOf(name);
  expect(right).toBeGreaterThanOrEqual(0);
  await waitForStillScene(page);
  expect((await page.locator('canvas').screenshot()).equals(asked)).toBe(false);

  // Fresh storage and the same random numbers give the same question.
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.reload();
  await waitForStillScene(page);
  expect((await optionTexts(page)).map((text) => text.slice(1))).toEqual(names);
  const wrong = right === 0 ? 1 : 0;
  await page.keyboard.press(String(wrong + 1));
  await expect(verdict(page)).toContainText('Not quite');
  await expect(verdict(page)).toContainText(`${name}.`);
  await expect(nextButton(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Question 2 of 10')).toBeVisible();
  await expect(verdict(page)).toBeEmpty();
  await expect(prompt(page)).toBeFocused();
  expect((await optionTexts(page)).map((text) => text.slice(1))).not.toEqual(names);

  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.reload();
  await waitForStillScene(page);
  await page.keyboard.press(String(right + 1));
  await expect(verdict(page)).toContainText('That’s right');
  await link.click();
  await expect(page.getByRole('complementary').getByRole('heading', { level: 2 })).toHaveText(name);
  await page.goBack();
  await expect(verdict(page)).toContainText('That’s right');
});

test('the explanation leaves the brain in view and the answers in place', async ({ page, isMobile }) => {
  await page.goto('./#/quiz/name-region');
  await waitForStillScene(page);
  const before = await option(page, 0).boundingBox();
  await option(page, 0).click();
  await expect(nextButton(page)).toBeInViewport({ ratio: 1 });
  await waitForStillScene(page);
  await expect(page.locator('canvas')).toBeInViewport({ ratio: 0.8 });
  if (!isMobile) expect((await option(page, 0).boundingBox())?.y).toBe(before?.y);
});

test('the brain and all four answers fit on one screen, with room for a finger', async ({ page }) => {
  await page.goto('./#/quiz/name-region');
  await waitForStillScene(page);
  await expect(page.locator('canvas')).toBeInViewport({ ratio: 1 });
  for (let index = 0; index < 4; index += 1) {
    const box = await option(page, index).boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
    await expect(option(page, index)).toBeInViewport({ ratio: 1 });
  }
});

test('find the region: mark, change the mark, confirm, and go on with a closed brain', async ({ page }) => {
  await openFindRegion(page, 'cerebellum');
  await waitForStillScene(page);
  await expect(prompt(page)).toHaveText('Find this region: Cerebellum');
  await expect(confirmButton(page)).toBeDisabled();
  await expect(confirmButton(page)).toBeInViewport({ ratio: 1 });
  await markPlace(page, PLACES.temporal);
  await expect(page.getByTestId('hover-label')).toBeEmpty();
  await expect(verdict(page)).toBeEmpty();
  await markPlace(page, PLACES.cerebellum);
  await confirmButton(page).click();
  await expect(verdict(page)).toContainText('That’s right');
  await expect(verdict(page)).toContainText('Cerebellum.');
  await expect(nextButton(page)).toBeInViewport({ ratio: 1 });
  await nextButton(page).click();
  await expect(page.getByText('Question 2 of 10')).toBeVisible();
  await expect(confirmButton(page)).toBeDisabled();
  await expect(page.getByRole('slider')).toHaveValue('0');
});

test('find the region: a wrong choice is named, and the right region opens', async ({ page }) => {
  await openFindRegion(page, 'hippocampus');
  await markPlace(page, PLACES.temporal);
  await confirmButton(page).click();
  await expect(verdict(page)).toContainText('Not quite');
  await expect(verdict(page)).toContainText('You chose: Temporal lobe.');
  await expect(verdict(page)).toContainText('Asked for: Hippocampus.');
  await page.getByRole('link', { name: 'Explore: Hippocampus' }).click();
  await expect(page).toHaveURL(/#\/region\/hippocampus$/);
});

test('find the region: both places keep a sign after a wrong choice, and the next question starts from the first side', async ({ page }) => {
  await openFindRegion(page, 'cerebellum');
  await waitForStillScene(page);
  await markPlace(page, PLACES.temporal);
  await confirmButton(page).click();
  await waitForStillScene(page);
  const canvas = await page.locator('canvas').boundingBox();
  const pins = [];
  for (const id of ['temporal-lobe', 'cerebellum']) {
    await expect(label(page, id)).toHaveAttribute('data-placed', 'true');
    await expect(label(page, id)).toHaveAttribute('data-covered', 'false');
    const box = await label(page, id).boundingBox();
    if (!box || !canvas) throw new Error(`No sign for ${id}`);
    expect(box.y).toBeGreaterThanOrEqual(canvas.y);
    expect(box.x + box.width).toBeLessThanOrEqual(canvas.x + canvas.width);
    pins.push(box);
  }
  expect(Math.abs((pins[0]?.x ?? 0) - (pins[1]?.x ?? 0))).toBeGreaterThanOrEqual(28);

  await nextButton(page).click();
  // Away from the brain, so that nothing is hovered in either picture.
  await page.mouse.move(3, 3);
  await expect(label(page, 'cerebellum')).toHaveCount(0);
  // Longer names may take another line and move the brain on phones, so compare with the same question asked afresh.
  await waitForStillScene(page);
  const second = await page.locator('canvas').screenshot();
  await page.reload();
  await waitForStillScene(page);
  expect(await largestDifference(page, second, await page.locator('canvas').screenshot())).toBeLessThanOrEqual(3);
});

for (const [region, place] of [['insula', PLACES.insula], ['basal-ganglia', PLACES.basalGanglia]] as const) {
  test(`find the region: ${region} is reached by peeling`, async ({ page }) => {
    await openFindRegion(page, region);
    await markPlace(page, place);
    await confirmButton(page).click();
    await expect(verdict(page)).toContainText('That’s right');
  });
}

test('find the region: turning the brain marks nothing', async ({ page }) => {
  await openFindRegion(page, 'cerebellum');
  await waitForStillScene(page);
  const box = await page.locator('canvas').boundingBox();
  if (!box) throw new Error('The brain is not on the page');
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.75, box.y + box.height * 0.5, { steps: 5 });
  await page.mouse.up();
  await waitForStillScene(page);
  await expect(confirmButton(page)).toBeDisabled();
});

test('find the region: answered from the descriptions with the keyboard alone', async ({ page }) => {
  await openFindRegion(page, 'pons');
  await page.getByRole('button', { name: 'Answer without the 3D brain' }).press('Enter');
  await expect(option(page, 3)).toBeVisible();
  await page.keyboard.press('1');
  await expect(verdict(page)).toContainText('That’s right');
  await expect(nextButton(page)).toBeFocused();
});

for (const figure of FIGURES) {
  test(`hidden labels: the picture "${figure.id}" shows every label apart from the others and tells no name`, async ({ page }) => {
    const asked = figure.regions.find((id) => figureOf(id) === figure);
    if (!asked) throw new Error('This picture asks for nothing');
    await openHiddenLabels(page, asked);
    const canvas = await page.locator('canvas').boundingBox();
    /** Checks that all labels point to a visible region, lie inside the picture and do not touch. */
    const checkPlaces = async () => {
      if (!canvas) throw new Error('The brain is not on the page');
      const boxes = [];
      for (const id of figure.regions) {
        await expect(label(page, id)).toHaveAttribute('data-placed', 'true');
        await expect(label(page, id)).toHaveAttribute('data-covered', 'false');
        const box = await label(page, id).boundingBox();
        if (!box) throw new Error(`No label for ${id}`);
        expect(box.x).toBeGreaterThanOrEqual(canvas.x);
        expect(box.y).toBeGreaterThanOrEqual(canvas.y);
        expect(box.x + box.width).toBeLessThanOrEqual(canvas.x + canvas.width);
        expect(box.y + box.height).toBeLessThanOrEqual(canvas.y + canvas.height);
        for (const other of boxes) {
          const apart =
            box.x >= other.x + other.width || other.x >= box.x + box.width || box.y >= other.y + other.height || other.y >= box.y + box.height;
          expect(apart).toBe(true);
        }
        boxes.push(box);
      }
    };
    await checkPlaces();
    const text = await page.getByRole('main').innerText();
    for (const id of figure.regions) expect(text).not.toContain(REGION_NAMES[id].name.en);
    const button = await label(page, asked).getByRole('button').boundingBox();
    expect(Math.min(button?.width ?? 0, button?.height ?? 0)).toBeGreaterThanOrEqual(44);

    await flipButton(page).click();
    await page.getByRole('button', { name: 'Show all names' }).click();
    for (const id of figure.regions) await expect(label(page, id)).toHaveText(REGION_NAMES[id].name.en);
    await waitForStillScene(page);
    await checkPlaces();
  });
}

test('hidden labels: uncover on the brain, judge, go on, and keep the progress after a reload', async ({ page }) => {
  await openHiddenLabels(page, 'hippocampus');
  await label(page, 'hippocampus').getByRole('button').click();
  await expect(label(page, 'hippocampus')).toHaveText('Hippocampus');
  await expect(label(page, 'thalamus')).toHaveText('');
  await expect(nextButton(page)).toBeHidden();
  await expect(page.getByRole('button', { name: 'I knew it' })).toBeInViewport({ ratio: 1 });
  await page.getByRole('button', { name: 'I knew it' }).click();
  await expect(verdict(page)).toContainText('You remembered it');
  await expect(nextButton(page)).toBeInViewport({ ratio: 1 });
  await nextButton(page).click();
  await expect(page.getByText('Question 2 of 10')).toBeVisible();
  await waitForStillScene(page);
  await expect(page.getByTestId('markers')).toHaveText('?');
  await flipButton(page).click();
  await page.getByRole('button', { name: 'Not yet' }).click();
  await page.reload();
  await expect(verdict(page)).toContainText('Not yet');
  await page.goto('./#/quiz');
  const mode = page.getByRole('link', { name: /Hidden labels/ });
  await expect(mode).toContainText('1 of 20 regions learned');
  await expect(mode).toContainText('2 of 10 answered');
});

test('hidden labels: the uncovered name stays in view beside the way on, also after scrolling', async ({ page }) => {
  await openHiddenLabels(page, 'somatosensory-cortex');
  await flipButton(page).click();
  await page.mouse.wheel(0, 400);
  await page.getByRole('button', { name: 'I knew it' }).click();
  await expect(verdict(page)).toContainText('You remembered it');
  await expect(async () => expect(await page.evaluate(() => window.scrollY)).toBe(0)).toPass();
  await waitForStillScene(page);
  await expect(label(page, 'somatosensory-cortex')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('canvas')).toBeInViewport({ ratio: 0.95 });
  await expect(page.getByText('You remembered it')).toBeInViewport({ ratio: 1 });
  await expect(nextButton(page)).toBeInViewport({ ratio: 1 });
});

test('hidden labels: played with the keyboard alone', async ({ page }) => {
  await openHiddenLabels(page, 'pons');
  await page.getByRole('button', { name: 'Where is it, in words?' }).press('Enter');
  await expect(page.getByText(/bulging middle part of the brainstem/)).toBeVisible();
  await page.getByRole('button', { name: 'Hide the description' }).blur();
  await page.keyboard.press('Space');
  await expect(label(page, 'pons')).toHaveText('Pons');
  await expect(page.getByRole('group', { name: 'Did you know the name?' })).toBeFocused();
  await page.keyboard.press('2');
  await expect(verdict(page)).toContainText('Not yet');
  await expect(nextButton(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Question 2 of 10')).toBeVisible();
  await expect(flipButton(page)).toBeVisible();
});

test('hidden labels: labels follow the brain, fade when their region is hidden, and come back', async ({ page }) => {
  await openHiddenLabels(page, 'frontal-lobe');
  const point = page.locator('[data-line="occipital-lobe"] [data-point]');
  const before = await point.getAttribute('transform');
  const box = await page.locator('canvas').boundingBox();
  if (!box) throw new Error('The brain is not on the page');
  // About a quarter turn, to the front of the brain: the back of the head is then out of sight.
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5, { steps: 6 });
  await page.mouse.up();
  await waitForStillScene(page);
  await expect(label(page, 'occipital-lobe')).toHaveAttribute('data-covered', 'true');
  await expect(label(page, 'frontal-lobe')).toHaveAttribute('data-covered', 'false');
  expect(await point.getAttribute('transform')).not.toBe(before);
  await page.getByRole('button', { name: 'Back to the first view' }).click();
  await expect(label(page, 'occipital-lobe')).toHaveAttribute('data-covered', 'false');
});

test('without WebGL the 3D mode points to the one that works', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto('./#/quiz/name-region');
  await page.getByRole('link', { name: 'Play “Guess by function”' }).click();
  await expect(option(page, 0)).toBeVisible();
});

for (const locale of ['en-US', 'vi-VN']) {
  test.describe(`a 320px wide screen in ${locale}`, () => {
    test.use({ locale, viewport: { width: 320, height: 600 } });
    test('keeps every part of a question inside the screen', async ({ page }) => {
      await page.goto('./#/quiz/by-function');
      await answerWritten(page, false);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}
