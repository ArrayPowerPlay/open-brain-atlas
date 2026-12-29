/**
 * End-to-end tests for chapter-end quizzes in the Lessons tab:
 * entering from the overview diamond node or last-scene invitation, answering right & wrong
 * with immediate text+icon feedback and explanation, jumping to review a missed scene,
 * completing the summary, persisting across reloads, resetting progress, Vietnamese flow,
 * invalid routes redirecting to the overview, overflow checks on small screens, and the verdict with the way on in view.
 */
import { expect, test, type Page } from '@playwright/test';
import { chapters } from '../../src/data/lessons/index.ts';
import { brainCellsQuestions } from '../../src/data/lessons/questions/brain-cells.ts';
import { everydayBrainQuestions } from '../../src/data/lessons/questions/everyday-brain.ts';
import { sensingMovingQuestions } from '../../src/data/lessons/questions/sensing-moving.ts';
import type { ChapterQuestion } from '../../src/data/lessons/questions/schema.ts';
import { CHECK_LENGTH } from '../../src/features/lessons/check/engine.ts';
import { PATHWAY_KEY } from '../../src/features/lessons/pathway/pathwayState.ts';
import { fixQuizDraws, nextButton, result, waitForStillPage } from './support/quiz.ts';

/** Finds the button whose text matches the given option text in English or Vietnamese. */
async function answerCurrentQuestion(
  page: Page,
  correct: boolean,
  lang: 'en' | 'vi' = 'en',
  questions: readonly ChapterQuestion[] = brainCellsQuestions,
) {
  const promptText = (await page.locator('main h2').textContent())?.trim() ?? '';
  const question = questions.find((item) => item.prompt[lang] === promptText);
  expect(question, `Could not match prompt: ${promptText}`).toBeDefined();
  const targetOption = correct
    ? question!.options.find((option) => option.id === question!.answer)!
    : question!.options.find((option) => option.id !== question!.answer)!;
  await page.locator('main ol button').filter({ hasText: targetOption.text[lang] }).click();
  return question!;
}

test('enters from overview, answers right and wrong, finishes, persists on reload, and resets', async ({ page }) => {
  await page.goto('./#/lessons');
  const checkEntry = page.locator('a[data-check="brain-cells"]');
  await expect(checkEntry).toBeVisible();
  await expect(checkEntry).toContainText('Check what you remember');

  // Chapters 3 and 4 have questions as well.
  await expect(page.locator('a[data-check="sensing-moving"]')).toBeVisible();
  await expect(page.locator('a[data-check="everyday-brain"]')).toBeVisible();

  await checkEntry.click();
  await expect(page).toHaveURL(/#\/lessons\/check\/brain-cells$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Chapter 1 questions' })).toBeVisible();

  // F5 reload keeps the user on the chapter check page.
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Chapter 1 questions' })).toBeVisible();

  // Answer Q1 right, Q2 wrong, Q3 right, Q4 wrong, Q5 right -> 3/5.
  const pattern = [true, false, true, false, true];
  const missedSceneIds = new Set<string>();

  for (let i = 0; i < pattern.length; i += 1) {
    const right = pattern[i]!;
    const question = await answerCurrentQuestion(page, right, 'en');
    const status = page.locator('[role="status"]');
    await expect(status).toContainText(right ? 'That’s right' : 'Not quite');
    await expect(status).toContainText(question.explanation.en);
    await expect(page.getByRole('link', { name: /Review this scene/ })).toHaveAttribute(
      'href',
      `#/lessons/${question.sceneId}`,
    );
    if (!right) missedSceneIds.add(question.sceneId);

    const nextLabel = i === pattern.length - 1 ? 'See how you did' : 'Next question';
    await page.getByRole('button', { name: nextLabel }).click();
  }

  // Summary screen shows encouraging score and missed scenes list.
  await expect(page.locator('section').first()).toContainText('3/5');
  await expect(page.getByText('Good start. The scenes below are worth watching again.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Next chapter: Connections and learning/ })).toBeVisible();

  // Saved in the personal pathway localStorage store.
  const stored = await page.evaluate((key) => localStorage.getItem(key), PATHWAY_KEY);
  expect(stored).not.toBeNull();
  const parsed = JSON.parse(stored!) as { version: number; checks: Record<string, { score: number; total: number }> };
  expect(parsed.version).toBe(2);
  expect(parsed.checks['brain-cells']?.score).toBe(3);
  expect(parsed.checks['brain-cells']?.total).toBe(5);

  // Return to overview and reload: score badge and review suggestion persist.
  await page.getByRole('link', { name: 'Back to lessons' }).click();
  await page.reload();
  await expect(page.locator('a[data-check="brain-cells"]')).toContainText('Check again · 3/5');
  // The questions of one attempt are about different lessons, so each missed one brings its own.
  const suggestions = page.getByRole('complementary', { name: 'Worth another look' });
  await expect(suggestions.getByText('You missed 1 chapter question')).toHaveCount(2);
  expect(missedSceneIds.size).toBe(2);
  for (const id of missedSceneIds) await expect(suggestions.locator(`a[href="#/lessons/${id}"]`)).toBeVisible();

  // Resetting pathway progress clears chapter check results as well.
  await page.getByRole('button', { name: 'Delete lesson progress' }).click();
  await page.getByRole('button', { name: 'Delete progress' }).click();
  await expect(page.locator('a[data-check="brain-cells"]')).toContainText('Check what you remember');
  await expect(page.getByRole('complementary', { name: 'Worth another look' })).toHaveCount(0);
});

test('another attempt asks the missed questions again, with new ones for those answered right', async ({ page }) => {
  await page.goto('./#/lessons/check/brain-cells');
  /** Plays an attempt to its end, answers as many wrong as asked, and returns the questions in order. */
  const play = async (wrong: number) => {
    const asked: string[] = [];
    for (let i = 0; i < CHECK_LENGTH; i += 1) {
      asked.push((await answerCurrentQuestion(page, i >= wrong)).id);
      await page.getByRole('button', { name: i === CHECK_LENGTH - 1 ? 'See how you did' : 'Next question' }).click();
    }
    return asked;
  };
  const first = await play(2);
  await page.getByRole('button', { name: 'Try again' }).click();
  const second = await play(1);
  expect(second).toEqual(expect.arrayContaining(first.slice(0, 2)));
  expect(second.filter((id) => first.slice(2).includes(id))).toEqual([]);

  // Days later, the question that was still missed comes back.
  await page.goto('./#/lessons');
  await page.reload();
  await page.locator('a[data-check="brain-cells"]').click();
  expect(await play(0)).toContain(second[0]);
  await expect(page.locator('section').first()).toContainText('5/5');
});

test('results saved when a chapter had only five questions are still shown', async ({ page }) => {
  // Exactly the text that the earlier version wrote.
  const saved = '{"version":2,"watched":["neuron-anatomy"],"last":null,"onboarding":{"status":"skipped"},"checks":{"brain-cells":{"score":3,"total":5,"missedQuestionIds":["bc-below-threshold","bc-na-k-order"],"missedSceneIds":["action-potential","action-potential"]}}}';
  await page.addInitScript(([key, text]) => localStorage.setItem(key!, text!), [PATHWAY_KEY, saved]);
  await page.goto('./#/lessons');
  await expect(page.locator('a[data-check="brain-cells"]')).toContainText('Check again · 3/5');
  await page.locator('a[data-check="brain-cells"]').click();
  const asked: string[] = [];
  for (let i = 0; i < CHECK_LENGTH; i += 1) {
    asked.push((await answerCurrentQuestion(page, true)).id);
    await page.getByRole('button', { name: i === CHECK_LENGTH - 1 ? 'See how you did' : 'Next question' }).click();
  }
  expect(asked).toEqual(expect.arrayContaining(['bc-below-threshold', 'bc-na-k-order']));
});

test('review link from feedback opens the matching lesson scene', async ({ page }) => {
  await page.goto('./#/lessons/check/brain-cells');
  const question = await answerCurrentQuestion(page, false, 'en');
  await page.getByRole('link', { name: /Review this scene/ }).click();
  await expect(page).toHaveURL(new RegExp(`#/lessons/${question.sceneId}$`));
});

test('last scene of a chapter shows an optional invitation without hiding Next scene', async ({ page }) => {
  await page.goto(`./#/lessons/${chapters[0]!.scenes.at(-1)!.id}`);
  const invite = page.getByRole('region', { name: 'Finished Chapter 1?' });
  await expect(invite).toBeVisible();
  await expect(invite.getByRole('link', { name: 'Try the chapter questions' })).toHaveAttribute(
    'href',
    '#/lessons/check/brain-cells',
  );
  // Next scene link stays available and unlocked.
  await expect(page.getByRole('link', { name: /Crossing a synapse/ }).first()).toBeVisible();
});

test('unknown chapter check URLs redirect back to the lessons overview', async ({ page }) => {
  for (const id of ['no-such-chapter', 'unknown-id']) {
    await page.goto(`./#/lessons/check/${id}`);
    await expect(page).toHaveURL(/#\/lessons$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Lessons' })).toBeVisible();
  }
});

for (const { id, number, questions } of [
  { id: 'sensing-moving', number: 3, questions: sensingMovingQuestions },
  { id: 'everyday-brain', number: 4, questions: everydayBrainQuestions },
]) {
  test(`${id} chapter check works in English and Vietnamese, from the first question to the summary`, async ({ page }) => {
    await page.goto(`./#/lessons/check/${id}`);
    await expect(page.getByRole('heading', { level: 1, name: `Chapter ${number} questions` })).toBeVisible();
    const status = page.locator('[role="status"]');
    const asked = new Set<string>();

    for (let i = 0; i < CHECK_LENGTH; i += 1) {
      const question = await answerCurrentQuestion(page, true, 'en', questions);
      asked.add(question.id);
      await expect(status).toContainText('That’s right');
      await expect(status).toContainText(question.explanation.en);
      await expect(page.getByRole('link', { name: /Review this scene/ })).toHaveAttribute('href', `#/lessons/${question.sceneId}`);

      // The same question, still answered, in the other language.
      await page.getByRole('button', { name: 'Switch to Vietnamese' }).click();
      await expect(page.getByRole('heading', { level: 1, name: `Câu hỏi cuối chương ${number}` })).toBeVisible();
      await expect(page.locator('main h2')).toHaveText(question.prompt.vi);
      await expect(status).toContainText('Đúng rồi');
      await expect(status).toContainText(question.explanation.vi);
      await page.getByRole('button', { name: 'Chuyển sang tiếng Anh' }).click();

      await page.getByRole('button', { name: i === CHECK_LENGTH - 1 ? 'See how you did' : 'Next question' }).click();
    }
    expect(asked.size).toBe(CHECK_LENGTH);
    await expect(page.locator('section').first()).toContainText('5/5');
  });
}

test('works cleanly in Vietnamese', async ({ page }) => {
  await page.goto('./#/lessons');
  await page.getByRole('button', { name: 'Switch to Vietnamese' }).click();
  await expect(page.locator('a[data-check="brain-cells"]')).toContainText('Thử xem bạn nhớ gì');
  await page.locator('a[data-check="brain-cells"]').click();
  await expect(page.getByRole('heading', { level: 1, name: 'Câu hỏi cuối chương 1' })).toBeVisible();

  const question = await answerCurrentQuestion(page, true, 'vi');
  await expect(page.locator('[role="status"]')).toContainText('Đúng rồi');
  await expect(page.locator('[role="status"]')).toContainText(question.explanation.vi);
  await expect(page.getByRole('link', { name: /Xem lại cảnh này/ })).toBeVisible();
});

test('has no horizontal overflow on narrow phones and landscape', async ({ page }) => {
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 320, height: 568 },
    { width: 740, height: 360 },
  ]) {
    await page.setViewportSize(viewport);
    for (const id of ['brain-cells', 'sensing-moving', 'everyday-brain']) {
      await page.goto(`./#/lessons/check/${id}`);
      await page.locator('main h2').waitFor();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `Overflow of ${id} at ${viewport.width}x${viewport.height}`).toBeLessThanOrEqual(1);
    }
  }
});

/** Expects the verdict and the button that leads on to be in view together, and the header to cut through neither. */
async function expectVerdictInView(page: Page, place: string) {
  await waitForStillPage(page);
  await expect(wayOn(page), place).toBeInViewport({ ratio: 1 });
  const edge = (await page.getByRole('banner').boundingBox())!;
  const [line, button] = [(await result(page).boundingBox())!, (await wayOn(page).boundingBox())!];
  expect(line.y, place).toBeGreaterThanOrEqual(edge.y + edge.height);
  expect(line.y + line.height, place).toBeLessThanOrEqual(button.y);
  // Not below the tab bar either.
  expect(await wayOn(page).evaluate((element) => {
    const { left, top, width, height } = element.getBoundingClientRect();
    return element.contains(document.elementFromPoint(left + width / 2, top + height - 4));
  }), place).toBe(true);
}

/** The button that leaves an answered question of a chapter. */
const wayOn = (page: Page) => nextButton(page).or(page.getByRole('button', { name: /^(See how you did|Xem tổng kết)$/ }));

for (const locale of ['en-US', 'vi-VN']) {
  for (const [width, height] of [[390, 844], [390, 664], [740, 360]] as const) {
    test.describe(`answers at ${width}×${height} in ${locale}`, () => {
      test.use({ locale, viewport: { width, height } });

      test('bring the verdict and the way on into view, and each question starts at the top', async ({ page, isMobile }) => {
        test.skip(!isMobile, 'The size is set here, so one project is enough');
        await fixQuizDraws(page);
        test.setTimeout(90_000);
        for (const { id } of chapters) {
          await page.goto(`./#/lessons/check/${id}`);
          await expect(page.locator('main ol button').first()).toBeVisible();
          for (let number = 1; number <= 5; number += 1) {
            // Wrong answers count as well: any place is fine, and every question has at least three.
            await page.keyboard.press(String((number % 3) + 1));
            await expectVerdictInView(page, `${id}, question ${number}`);
            await expect(wayOn(page)).toBeFocused();
            await page.keyboard.press('Enter');
            await expect(wayOn(page)).toHaveCount(0);
            await waitForStillPage(page);
            expect(await page.evaluate(() => window.scrollY), `after question ${number} of ${id}`).toBe(0);
          }
        }
      });

      test('do so as well when they come before the new question is drawn', async ({ page, isMobile }) => {
        test.skip(!isMobile, 'The size is set here, so one project is enough');
        await fixQuizDraws(page);
        await page.goto('./#/lessons/check/everyday-brain');
        await expect(page.locator('main ol button').first()).toBeVisible();
        await page.keyboard.press('1');
        await expect(wayOn(page)).toBeVisible();
        for (let number = 2; number <= 5; number += 1) {
          await waitForStillPage(page);
          await wayOn(page).evaluate(async (button: HTMLElement) => {
            const question = document.querySelector('main h2')?.textContent;
            button.click();
            for (let step = 0; step < 100 && document.querySelector('main h2')?.textContent === question; step += 1) await Promise.resolve();
            window.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true }));
          });
          await expect(wayOn(page)).toBeVisible();
          await expectVerdictInView(page, `question ${number}`);
        }
      });
    });
  }
}
