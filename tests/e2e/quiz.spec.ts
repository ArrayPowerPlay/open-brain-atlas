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
  openNameRegion,
  option,
  placeOnBrain,
  PLACES,
  pointAtBrain,
  prompt,
  result,
  skipToLastAnswer,
  verdict,
  waitForStillPage,
  writtenQuestion,
} from './support/quiz.ts';
import { brightnessAt, largestDifference, measureBrain, measureDrawing, readPixelStats } from './support/pixels.ts';
import { LOW_SCREENS, overlap, waitForStillScene } from './support/scene.ts';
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

for (const height of [844, 664]) {
  test.describe(`a phone 390px wide and ${height}px high`, () => {
    test.use({ viewport: { width: 390, height } });

    test('name the region: picture, verdict and the way on are seen together', async ({ page, isMobile }) => {
      test.skip(!isMobile, 'The size is set here, so one project is enough');
      await page.goto('./#/quiz/name-region');
      for (let turn = 0; turn < 2; turn += 1) {
        await waitForStillScene(page);
        await option(page, turn).click();
        await waitForStillPage(page);
        expect(await page.evaluate(() => window.scrollY)).toBe(0);
        await expect(page.locator('canvas')).toBeInViewport({ ratio: 1 });
        await expect(result(page)).toBeInViewport({ ratio: 1 });
        await expect(nextButton(page)).toBeInViewport({ ratio: 1 });
        const [line, button] = [await result(page).boundingBox(), await nextButton(page).boundingBox()];
        expect((line?.y ?? 0) + (line?.height ?? 0)).toBeLessThanOrEqual(button?.y ?? 0);
        await nextButton(page).click();
      }
    });

    test('guess by function: the header never cuts through a line after an answer', async ({ page, isMobile }) => {
      test.skip(!isMobile, 'The size is set here, so one project is enough');
      await page.goto('./#/quiz/by-function');
      await page.getByRole('button', { name: 'Switch to Vietnamese' }).click();
      const edge = (await page.getByRole('banner').boundingBox())?.height ?? 0;
      for (let turn = 0; turn < 9; turn += 1) {
        await answerWritten(page, turn % 2 === 0);
        await waitForStillPage(page);
        const blocks = [page.getByRole('heading', { level: 1 }), page.getByText(/^Câu \d/), prompt(page), ...(await page.locator('main ol button').all()), result(page)];
        for (const block of blocks) {
          const box = await block.boundingBox();
          if (!box) throw new Error('A part of the question is missing');
          expect(box.y >= edge || box.y + box.height <= edge, `question ${turn + 1}`).toBe(true);
        }
        const [line, button] = [await result(page).boundingBox(), await nextButton(page).boundingBox()];
        expect(line?.y ?? 0).toBeGreaterThanOrEqual(edge);
        expect((line?.y ?? 0) + (line?.height ?? 0)).toBeLessThanOrEqual(button?.y ?? 0);
        await expect(nextButton(page)).toBeInViewport({ ratio: 1 });
        await nextButton(page).click();
      }
    });
  });
}

for (const mode of ['name-region', 'find-region', 'hidden-labels', 'by-function']) {
  test(`the result of "${mode}" opens at its top, with the way back in view`, async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Only small screens have to scroll');
    await page.setViewportSize({ width: 390, height: 560 });
    await page.goto(`./#/quiz/${mode}`);
    await skipToLastAnswer(page, mode);
    await page.evaluate(() => window.scrollTo(0, 60));
    await expect(async () => expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(20)).toPass();
    await nextButton(page).press('Enter');
    await expect(prompt(page)).toContainText('0 of 10');
    await waitForStillPage(page);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.getByRole('link', { name: 'All quiz modes' })).toBeInViewport({ ratio: 1 });
  });
}

test('the result of "by-function" opens at its top even when continuing during a smooth scroll', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Only small screens have to scroll');
  await page.setViewportSize({ width: 390, height: 560 });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 10 });
  await page.goto('./#/quiz/by-function');
  await skipToLastAnswer(page, 'by-function');
  await waitForStillPage(page);
  await nextButton(page).evaluate(async (button) => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    window.scrollTo({ top: 200, behavior: 'smooth' });
    await new Promise((resolve) => setTimeout(resolve, 20));
    (button as HTMLElement).click();
  });
  await expect(prompt(page)).toContainText('0 of 10');
  await waitForStillPage(page);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('the next question of "by-function" opens at its top even when continuing during a smooth scroll', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Only small screens have to scroll');
  await page.setViewportSize({ width: 390, height: 480 });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 10 });
  await page.goto('./#/quiz/by-function');
  await answerWritten(page, false);
  await waitForStillPage(page);
  await nextButton(page).evaluate(async (button) => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    window.scrollTo({ top: 200, behavior: 'smooth' });
    await new Promise((resolve) => setTimeout(resolve, 20));
    (button as HTMLElement).click();
  });
  await expect(page.getByText('Question 2 of 10')).toBeVisible();
  await waitForStillPage(page);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('find the region: the controls stay readable in front of an enlarged brain', async ({ page }) => {
  await openFindRegion(page, 'cerebellum');
  await waitForStillScene(page);
  const canvas = await page.locator('canvas').boundingBox();
  if (!canvas) throw new Error('The brain is not on the page');
  await page.mouse.move(canvas.x + canvas.width / 2, canvas.y + canvas.height / 3);
  for (let step = 0; step < 6; step += 1) await page.mouse.wheel(0, -400);
  await waitForStillScene(page);
  const box = await page.getByText('Peel layers:').boundingBox();
  if (!box) throw new Error('The slider has no label');
  // Text on its plain surface has few colours; the folds of a brain behind it would add many.
  const clip = { x: box.x, y: box.y - 2, width: box.width, height: 3 };
  expect((await readPixelStats(page, await page.screenshot({ clip }))).distinctColours).toBeLessThanOrEqual(2);
});

for (const [width, height] of LOW_SCREENS) {
  test.describe(`a phone held sideways, ${width} by ${height}`, () => {
    test.use({ locale: 'vi-VN', viewport: { width, height } });

    /** Checks that the brain is large and that the given controls stand beside it, all on one screen. */
    const checkSides = async (page: Page, controls: ReturnType<Page['locator']>[], smallest = 260) => {
      const brain = await measureBrain(page);
      expect(brain.width).toBeGreaterThan(smallest);
      for (const control of controls) {
        await expect(control).toBeInViewport({ ratio: 1 });
        const box = await control.boundingBox();
        if (!box) throw new Error('A control is missing');
        expect(overlap(brain, box).width).toBe(0);
        expect(box.y + box.height).toBeLessThanOrEqual(height);
      }
      expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)).toBeLessThanOrEqual(0);
    };

    test('name the region: all four answers beside the brain, then the verdict', async ({ page, isMobile }) => {
      test.skip(!isMobile, 'The size is set here, so one project is enough');
      await page.goto('./#/quiz/name-region');
      await waitForStillScene(page);
      await checkSides(page, [prompt(page), ...[0, 1, 2, 3].map((index) => option(page, index))]);
      for (let index = 0; index < 4; index += 1) expect((await option(page, index).boundingBox())?.height).toBeGreaterThanOrEqual(44);
      await option(page, 0).click();
      await waitForStillPage(page);
      await waitForStillScene(page);
      for (const part of [result(page), nextButton(page)]) await expect(part).toBeInViewport({ ratio: 1 });
    });

    test('find the region: mark on the left, confirm on the right', async ({ page, isMobile }) => {
      test.skip(!isMobile, 'The size is set here, so one project is enough');
      await openFindRegion(page, 'somatosensory-cortex');
      await waitForStillScene(page);
      await checkSides(page, [prompt(page), page.getByRole('slider'), confirmButton(page)]);
      const brain = await measureBrain(page);
      await page.mouse.click(brain.x + brain.width / 2, brain.y + brain.height / 2);
      await expect(confirmButton(page)).toBeEnabled();
      await confirmButton(page).click();
      await waitForStillPage(page);
      for (const part of [result(page), nextButton(page)]) await expect(part).toBeInViewport({ ratio: 1 });
    });

    test('hidden labels: uncover, judge and go on beside the brain', async ({ page, isMobile }) => {
      test.skip(!isMobile, 'The size is set here, so one project is enough');
      await openHiddenLabels(page, 'somatosensory-cortex');
      // The labels need room above and below.
      await checkSides(page, [prompt(page), flipButton(page)], 185);
      await expect(label(page, 'somatosensory-cortex')).toBeInViewport({ ratio: 1 });
      await flipButton(page).click();
      const knew = page.getByRole('button', { name: 'Mình nhớ đúng' });
      await expect(knew).toBeInViewport({ ratio: 1 });
      await knew.click();
      await waitForStillPage(page);
      for (const part of [result(page), nextButton(page)]) await expect(part).toBeInViewport({ ratio: 1 });
      await expect(label(page, 'somatosensory-cortex')).toBeInViewport({ ratio: 1 });
    });

    test('guess by function: the verdict and the way on are in view', async ({ page, isMobile }) => {
      test.skip(!isMobile, 'The size is set here, so one project is enough');
      await page.goto('./#/quiz/by-function');
      await expect(option(page, 3)).toBeInViewport({ ratio: 1 });
      await answerWritten(page, false);
      await waitForStillPage(page);
      for (const part of [result(page), nextButton(page)]) await expect(part).toBeInViewport({ ratio: 1 });
    });
  });
}

for (const [width, height] of [[568, 320], [740, 360]] as const) {
  test.describe(`the question card on a small sideways phone, ${width} by ${height}`, () => {
    test.use({ locale: 'en-US', viewport: { width, height } });

    for (const mode of ['name-region', 'find-region', 'hidden-labels']) {
      test(`${mode}: nothing is cut at the side and the progress takes one line`, async ({ page, isMobile }) => {
        test.skip(!isMobile, 'The size is set here, so one project is enough');
        await page.goto(`./#/quiz/${mode}`);
        await expect(prompt(page)).toBeVisible();
        // The card is the closest box around the question that scrolls.
        const hidden = await prompt(page).evaluate((heading) => {
          const card = heading.parentElement;
          return card ? card.scrollWidth - card.clientWidth : Infinity;
        });
        expect(hidden).toBeLessThanOrEqual(0);
        expect((await page.getByText(/^Question 1 of 10/).boundingBox())?.height).toBeLessThan(30);
        // The marks of the round may shrink, but all ten stay visible.
        const marks = await page.locator('main [data-state]').evaluateAll((all) => all.map((mark) => mark.getBoundingClientRect()));
        expect(marks).toHaveLength(10);
        for (const mark of marks) {
          expect(mark.width).toBeGreaterThanOrEqual(8);
          expect(Math.abs(mark.width - mark.height)).toBeLessThan(1);
        }
      });
    }
  });
}

test('find the region: white matter says that it cannot be marked, and looks unlike a region', async ({ page }) => {
  await openFindRegion(page, 'insula');
  await waitForStillScene(page);
  const brightness = async ({ x, y }: { x: number; y: number }) => {
    const place = await placeOnBrain(page, x, y);
    return brightnessAt(page, place.x, place.y);
  };
  // Regions get darker when the white matter appears. That all do so alike is checked in meshLook.test.ts.
  const closed = await brightness(PLACES.cerebellum);
  await page.getByRole('slider').fill('1');
  await waitForStillScene(page);
  expect(closed - (await brightness(PLACES.cerebellum))).toBeGreaterThan(15);

  const note = page.getByText(/^This is white matter/);
  await pointAtBrain(page, PLACES.whiteMatter.x, PLACES.whiteMatter.y);
  await expect(note).toBeInViewport({ ratio: 1 });
  await expect(confirmButton(page)).toBeDisabled();
  const [text, button] = [await note.boundingBox(), await confirmButton(page).boundingBox()];
  if (!text || !button) throw new Error('The note or the button is missing');
  expect(overlap(text, button).height).toBe(0);
  await markPlace(page, PLACES.insula);
  await expect(note).toHaveCount(0);
});

/** Sizes of tablets, laptops and phones, upright and sideways. */
const SCREENS = [[768, 1024], [820, 1180], [1024, 768], [1440, 900], [390, 844], [844, 390]] as const;

for (const figure of FIGURES) {
  test(`hidden labels: the picture "${figure.id}" is never cut off, whatever the screen`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'The sizes are set here, so one project is enough');
    const asked = figure.regions.find((id) => figureOf(id) === figure);
    if (!asked) throw new Error('This picture asks for nothing');
    await openHiddenLabels(page, asked);
    for (const [width, height] of SCREENS) {
      const size = `${width} by ${height}`;
      await page.setViewportSize({ width, height });
      await expect(page.locator('canvas')).toBeInViewport({ ratio: 1 });
      await waitForStillScene(page);
      const canvas = await page.locator('canvas').boundingBox();
      if (!canvas) throw new Error('The brain is not on the page');
      const boxes = [await measureDrawing(page)];
      const back = page.getByRole('link', { name: 'All quiz modes' }).locator('..');
      const heading = await back.boundingBox();
      if (!heading) throw new Error('The name of the mode is missing');
      for (const id of figure.regions) {
        const box = await label(page, id).boundingBox();
        if (!box) throw new Error(`No label for ${id}`);
        expect(overlap(box, heading).width * overlap(box, heading).height, `${id}, ${size}`).toBe(0);
        boxes.push(box);
      }
      for (const box of boxes) {
        expect(box.x, size).toBeGreaterThan(canvas.x + 2);
        expect(box.y, size).toBeGreaterThan(canvas.y + 2);
        expect(box.x + box.width, size).toBeLessThan(canvas.x + canvas.width - 2);
        expect(box.y + box.height, size).toBeLessThan(canvas.y + canvas.height - 2);
      }
    }
  });
}

for (const [width, height] of [[320, 568], [360, 640], [390, 664]] as const) {
  for (const locale of ['en-US', 'vi-VN']) {
    test.describe(`a small phone, ${width} by ${height}, in ${locale}`, () => {
      test.use({ locale, viewport: { width, height } });

      test('the main button is whole without scrolling', async ({ page, isMobile }) => {
        test.skip(!isMobile, 'The size is set here, so one project is enough');
        const tabs = await page.goto('./#/quiz').then(() => page.getByRole('navigation').boundingBox());
        if (!tabs) throw new Error('There are no tabs');
        /** Checks that a button ends above the tabs and that nothing lies over it. */
        const checkButton = async (button: ReturnType<Page['locator']>) => {
          expect(await page.evaluate(() => window.scrollY)).toBe(0);
          const box = await button.boundingBox();
          if (!box) throw new Error('The button is missing');
          expect(box.y + box.height).toBeLessThanOrEqual(tabs.y);
          expect(box.height).toBeGreaterThanOrEqual(44);
          // Its own question must not lie behind it either.
          const question = await prompt(page).boundingBox();
          expect((question?.y ?? 0) + (question?.height ?? 0)).toBeLessThanOrEqual(box.y);
        };
        // The longest name takes the most room.
        await openFindRegion(page, 'somatosensory-cortex');
        await waitForStillScene(page);
        await checkButton(confirmButton(page));
        await page.evaluate(() => sessionStorage.clear());
        await page.goto('./#/quiz/hidden-labels');
        await waitForStillScene(page);
        await checkButton(flipButton(page));
      });
    });
  }
}

for (const [width, height] of [[390, 844], [768, 1024], [844, 390], [1440, 900]] as const) {
  test(`find the region: the descriptions open where they can be read, ${width} by ${height}`, async ({ page, isMobile }) => {
    test.skip(isMobile !== width < 800, 'Small sizes belong to phones');
    await page.setViewportSize({ width, height });
    await openFindRegion(page, 'pons');
    await waitForStillScene(page);
    await page.getByRole('button', { name: 'Answer without the 3D brain' }).click();
    await waitForStillPage(page);
    await expect(page.getByText('Which description fits?')).toBeFocused();
    await expect(page.getByText('Which description fits?')).toBeInViewport({ ratio: 1 });
    await expect(option(page, 0)).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    const tabs = await page.getByRole('navigation').boundingBox();
    if (width < 800) {
      await expect(prompt(page)).toBeInViewport({ ratio: 1 });
      const box = await option(page, 1).boundingBox();
      expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(tabs?.y ?? 0);
    }
    await page.getByRole('button', { name: 'Hide the descriptions' }).click();
    await expect(confirmButton(page)).toBeInViewport({ ratio: 1 });
    await waitForStillScene(page);
    await markPlace(page, PLACES.cerebellum);
  });
}

test.describe('a small laptop, 1024 by 768', () => {
  test.use({ viewport: { width: 1024, height: 768 } });
  for (const region of ['occipital-lobe', 'hippocampus', 'somatosensory-cortex']) {
    test(`name the region: nothing shows below the button that leads on, ${region}`, async ({ page, isMobile }) => {
      test.skip(isMobile, 'The size is set here, so one project is enough');
      await openNameRegion(page, region, ['insula', 'pons', 'basal-ganglia']);
      await option(page, 0).click();
      await waitForStillPage(page);
      const button = await nextButton(page).boundingBox();
      const card = await prompt(page).locator('..').boundingBox();
      if (!button || !card) throw new Error('The card or its button is missing');
      // Whatever lies at the lower edge of the card belongs to the row of the button.
      const isFooter = await nextButton(page).evaluate(
        (element, [x, y]) => element.parentElement?.contains(document.elementFromPoint(x, y)) ?? false,
        [button.x + 20, card.y + card.height - 4] as const,
      );
      expect(isFooter).toBe(true);
      // The verdict and the name of the region with its place are read without scrolling.
      const place = await verdict(page).locator('p').nth(1).boundingBox();
      expect((place?.y ?? 0) + (place?.height ?? Infinity)).toBeLessThanOrEqual(button.y);
    });
  }
});

test('disabled primary button keeps readable contrast', async ({ page, isMobile }) => {
  test.skip(isMobile, 'One project is enough for contrast');
  await page.goto('./#/quiz/find-region');
  const button = confirmButton(page);
  await expect(button).toBeDisabled();
  const ratio = await button.evaluate((el) => {
    const parse = (color: string): [number, number, number] => {
      const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (!match) return [0, 0, 0];
      return [Number(match[1]), Number(match[2]), Number(match[3])];
    };
    const blend = (fg: [number, number, number], bg: [number, number, number], alpha: number): [number, number, number] => [
      fg[0] * alpha + bg[0] * (1 - alpha),
      fg[1] * alpha + bg[1] * (1 - alpha),
      fg[2] * alpha + bg[2] * (1 - alpha),
    ];
    const lum = (rgb: [number, number, number]) => {
      const [r, g, b] = rgb.map((v) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      }) as [number, number, number];
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const style = getComputedStyle(el);
    const opacity = Number(style.opacity);
    const pageBg = parse(getComputedStyle(document.body).backgroundColor);
    const btnBg = parse(style.backgroundColor);
    const btnFg = parse(style.color);
    const bg = blend(btnBg, pageBg, opacity);
    const fgRaw = blend(btnFg, btnBg, opacity);
    const fg = blend(fgRaw, pageBg, opacity);
    const l1 = lum(bg);
    const l2 = lum(fg);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  });
  expect(ratio).toBeGreaterThanOrEqual(4.5);
});
