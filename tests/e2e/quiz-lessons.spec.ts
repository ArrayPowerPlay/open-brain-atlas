/**
 * End-to-end tests for the quiz mode "Review the lessons": a wrong answer and the way back to its lesson, progress
 * after a reload, the choice of chapter, and progress saved by the site before this mode existed.
 */
import { expect, test, type Page } from '@playwright/test';
import { lessonScenes, phaseRange, type LessonScene } from '../../src/data/lessons/index.ts';
import { allChapterQuestions, questionsForChapter, type ChapterQuestion } from '../../src/data/lessons/questions/index.ts';
import { ROUND_LENGTH } from '../../src/features/quiz/engine/round.ts';
import { fixQuizDraws, nextButton, option, prompt, result, verdict, waitForStillPage } from './support/quiz.ts';

// Opens a lesson with its 3D scene, which takes long to draw without a graphics card.
test.describe.configure({ timeout: 90_000 });

const chapterChoice = (page: Page) => page.getByRole('combobox', { name: /Chapter to review|Chương muốn ôn/ });

/** Returns the question about a lesson on screen, in either language. */
async function lessonQuestion(page: Page): Promise<ChapterQuestion> {
  const text = await prompt(page).textContent();
  const found = allChapterQuestions.find((question) => question.prompt.en === text || question.prompt.vi === text);
  if (!found) throw new Error(`Not a question about a lesson: ${text}`);
  return found;
}

/** Answers the question on screen with its number key, right or wrong, and returns it. */
async function answerLesson(page: Page, correct: boolean): Promise<ChapterQuestion> {
  const question = await lessonQuestion(page);
  const right = question.options.find(({ id }) => id === question.answer)?.text;
  const texts = await page.locator('main ol button').allTextContents();
  const place = texts.findIndex((text) => (text.slice(1) === right?.en || text.slice(1) === right?.vi) === correct);
  await page.keyboard.press(String(place + 1));
  await expect(verdict(page)).not.toBeEmpty();
  return question;
}

/** Returns the scene of a question. */
function sceneOf({ sceneId }: ChapterQuestion): LessonScene {
  const scene = lessonScenes.find(({ id }) => id === sceneId);
  if (!scene) throw new Error(`Unknown scene: ${sceneId}`);
  return scene;
}

test.beforeEach(async ({ page }) => {
  await fixQuizDraws(page);
});

test('a wrong answer is explained and leads to the step of its lesson, and back', async ({ page }) => {
  await page.goto('./#/quiz');
  await page.getByRole('link', { name: /Review the lessons/ }).click();
  await expect(page).toHaveURL(/#\/quiz\/lessons$/);
  await expect(page).toHaveTitle('Review the lessons · Open Brain Atlas');
  const question = await answerLesson(page, false);
  await expect(verdict(page)).toContainText('Not quite');
  await expect(verdict(page)).toContainText(question.explanation.en);
  await expect(nextButton(page)).toBeInViewport({ ratio: 1 });

  const scene = sceneOf(question);
  await page.getByRole('link', { name: `Review this scene: ${scene.title.en}` }).click();
  await expect(page).toHaveURL(new RegExp(`#/lessons/${scene.id}$`));
  await expect(page.getByRole('heading', { level: 1 })).toContainText(scene.title.en);
  // It starts at the step that has the answer. Read once: a scene that starts from the beginning gets there later, too.
  const { start } = phaseRange(scene, question.phaseId ?? '');
  expect(start).toBeGreaterThan(0);
  const timeline = page.getByRole('slider', { name: 'Timeline' });
  await expect(timeline).toBeVisible();
  expect(Number(await timeline.inputValue())).toBeGreaterThanOrEqual(start);
  await page.goBack();
  expect(await lessonQuestion(page)).toBe(question);
  await expect(verdict(page)).toContainText('Not quite');
});

test('a chapter is remembered with its progress after a reload, and other chapters keep theirs', async ({ page }) => {
  const sensing = questionsForChapter('sensing-moving').length;
  await page.goto('./#/quiz/lessons');
  await expect(page.getByText(/Question 1 of 10/)).toBeVisible();
  await chapterChoice(page).selectOption('sensing-moving');
  await expect(page.getByText(/Question 1 of 10/)).toBeVisible();
  const missed = await answerLesson(page, false);
  expect(missed.chapterId).toBe('sensing-moving');
  await nextButton(page).click();
  const second = await answerLesson(page, true);
  await expect(page.getByText(`1/${sensing} learned`)).toBeVisible();

  await page.reload();
  await expect(chapterChoice(page)).toHaveValue('sensing-moving');
  await expect(page.getByText(`1/${sensing} learned`)).toBeVisible();
  expect(await lessonQuestion(page)).toBe(second);

  await chapterChoice(page).selectOption('brain-cells');
  await expect(page.getByText(`0/${questionsForChapter('brain-cells').length} learned`)).toBeVisible();
  const asked: string[] = [];
  for (let turn = 0; turn < ROUND_LENGTH; turn += 1) {
    const { id, chapterId } = await answerLesson(page, true);
    expect(chapterId).toBe('brain-cells');
    asked.push(id);
    await nextButton(page).click();
  }
  expect(new Set(asked).size).toBe(ROUND_LENGTH);
  await expect(prompt(page)).toContainText('10 of 10 right');

  await chapterChoice(page).selectOption('sensing-moving');
  await expect(page.getByText(`1/${sensing} learned`)).toBeVisible();
  await page.getByRole('button', { name: 'Play another round' }).click();
  expect((await lessonQuestion(page)).chapterId).toBe('sensing-moving');
  await page.goto('./#/quiz');
  await expect(page.getByRole('link', { name: /Review the lessons/ })).toContainText(`11 of ${allChapterQuestions.length} questions learned`);
});

test('progress saved before this mode existed is still there after playing it', async ({ page }) => {
  // Exactly the text that the version with four modes wrote.
  const saved =
    '{"version":1,"decks":{"by-function":{"answered":2,"last":"amygdala-barking-dog","cards":{"medulla-breathing-asleep":{"box":2,"due":40},"amygdala-barking-dog":{"box":0,"due":5}}},"name-region":{"answered":1,"last":"pons","cards":{"pons":{"box":2,"due":40}}}}}';
  await page.addInitScript((text) => {
    if (!localStorage.getItem('oba-quiz-progress')) localStorage.setItem('oba-quiz-progress', text);
  }, saved);
  await page.goto('./#/quiz/lessons');
  await answerLesson(page, true);
  await page.reload();
  await page.goto('./#/quiz');
  await expect(page.getByRole('link', { name: /Guess by function/ })).toContainText('1 of 100 questions learned');
  await expect(page.getByRole('link', { name: /Which region is this/ })).toContainText('1 of 20 regions learned');
  await expect(page.getByRole('link', { name: /Review the lessons/ })).toContainText(`1 of ${allChapterQuestions.length} questions learned`);
  const kept = await page.evaluate(() => localStorage.getItem('oba-quiz-progress') ?? '');
  expect((JSON.parse(kept) as { decks: Record<string, unknown> }).decks).toMatchObject((JSON.parse(saved) as { decks: Record<string, unknown> }).decks);
});

test('works without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto('./#/quiz/lessons');
  await expect(option(page, 0)).toBeVisible();
});

for (const locale of ['en-US', 'vi-VN']) {
  test.describe(`a narrow screen in ${locale}`, () => {
    test.use({ locale, viewport: { width: 320, height: 640 } });

    test('every part stays inside the screen, and the choice of chapter is high enough for a finger', async ({ page }) => {
      await page.goto('./#/quiz/lessons');
      await chapterChoice(page).selectOption('connections-learning');
      expect((await chapterChoice(page).boundingBox())?.height).toBeGreaterThanOrEqual(44);
      await answerLesson(page, false);
      await waitForStillPage(page);
      await expect(nextButton(page)).toBeInViewport({ ratio: 1 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await page.goto('./#/quiz');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    });
  });
}

test.describe('a low phone', () => {
  test.use({ viewport: { width: 390, height: 664 } });

  test('an answer given before the browser draws the new question still brings its verdict into view', async ({ page }) => {
    await page.goto('./#/quiz/lessons');
    let scrolled = 0;
    for (let turn = 1; turn < ROUND_LENGTH; turn += 2) {
      await answerLesson(page, true);
      await waitForStillPage(page);
      // On a slow device the next question can wait long for its first frame. Here both inputs come in between two frames.
      await nextButton(page).evaluate(async (button: HTMLElement) => {
        const question = document.querySelector('main h2')?.textContent;
        button.click();
        for (let step = 0; step < 100 && document.querySelector('main h2')?.textContent === question; step += 1) await Promise.resolve();
        window.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true }));
      });
      await expect(verdict(page)).not.toBeEmpty();
      await waitForStillPage(page);
      const { id } = await lessonQuestion(page);
      const [line, button] = [await result(page).boundingBox(), await nextButton(page).boundingBox()];
      expect((line?.y ?? 0) + (line?.height ?? 0), id).toBeLessThanOrEqual(button?.y ?? 0);
      if (await page.evaluate(() => window.scrollY > 0)) scrolled += 1;
      if (turn + 1 < ROUND_LENGTH) await nextButton(page).click();
    }
    // Without a question that needs the scroll, this test would prove nothing.
    expect(scrolled).toBeGreaterThan(0);
  });
});

for (const locale of ['en-US', 'vi-VN']) {
  for (const height of [844, 664]) {
    test.describe(`a phone 390px wide and ${height}px high in ${locale}`, () => {
      test.use({ locale, viewport: { width: 390, height } });

      test('after an answer to any question, the verdict and the way on are in view and no line is cut', async ({ page, isMobile }) => {
        test.skip(!isMobile, 'The size is set here, so one project is enough');
        await page.goto('./#/quiz/lessons');
        const edge = (await page.getByRole('banner').boundingBox())?.height ?? 0;
        const asked = new Set<string>();
        test.setTimeout(240_000);
        // Right answers bring new questions first, so few rounds are needed to see them all, also the longest.
        const turns = allChapterQuestions.length + 2 * ROUND_LENGTH;
        for (let turn = 1; turn <= turns && asked.size < allChapterQuestions.length; turn += 1) {
          const { id } = await answerLesson(page, true);
          asked.add(id);
          await waitForStillPage(page);
          const blocks = [chapterChoice(page), page.getByText(/^(Question|Câu) \d/), prompt(page), ...(await page.locator('main ol button').all()), result(page)];
          for (const block of blocks) {
            const box = await block.boundingBox();
            if (!box) throw new Error('A part of the question is missing');
            expect(box.y >= edge || box.y + box.height <= edge, id).toBe(true);
          }
          await expect(nextButton(page)).toBeInViewport({ ratio: 1 });
          const [line, button] = [await result(page).boundingBox(), await nextButton(page).boundingBox()];
          expect(line?.y ?? 0, id).toBeGreaterThanOrEqual(edge);
          expect((line?.y ?? 0) + (line?.height ?? 0), id).toBeLessThanOrEqual(button?.y ?? 0);
          // The answers explain the verdict, so at least the last of them stays on screen as well.
          const last = await page.locator('main ol button').last().boundingBox();
          expect(last?.y ?? 0, id).toBeGreaterThanOrEqual(edge);
          await nextButton(page).click();
          const again = page.getByRole('button', { name: /^(Play another round|Chơi lượt nữa)$/ });
          if (turn % ROUND_LENGTH === 0) await again.click();
        }
        expect(asked.size).toBe(allChapterQuestions.length);
      });
    });
  }
}
