/**
 * Data integrity tests for chapter-end quiz questions:
 * unique ids, valid chapters/scenes/phases, bilingual completeness, answer validity,
 * and balanced length/position characteristics.
 */
import { describe, expect, it } from 'vitest';
import { chapters, lessonScenes, openChapters } from '../chapters.ts';
import { allChapterQuestions, chapterQuestionsById, hasChapterCheck, questionsForChapter } from './index.ts';

describe('chapter quiz question data', () => {
  it('provides 5 questions for every enabled open chapter', () => {
    expect(hasChapterCheck('brain-cells')).toBe(true);
    expect(hasChapterCheck('connections-learning')).toBe(true);
    expect(hasChapterCheck('sensing-moving')).toBe(true);
    expect(hasChapterCheck('everyday-brain')).toBe(true);
    expect(hasChapterCheck('no-such-chapter')).toBe(false);

    for (const chapter of openChapters) {
      if (!hasChapterCheck(chapter.id)) continue;
      expect(questionsForChapter(chapter.id)).toHaveLength(5);
    }
  });

  it('uses unique kebab-case question ids across all chapters', () => {
    const ids = allChapterQuestions.map((question) => question.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
  });

  it('references existing chapters, scenes within that chapter, and valid phase ids', () => {
    const chapterMap = new Map(chapters.map((chapter) => [chapter.id, chapter]));
    const sceneMap = new Map<string, (typeof lessonScenes)[number]>(lessonScenes.map((scene) => [scene.id, scene]));

    for (const question of allChapterQuestions) {
      const chapter = chapterMap.get(question.chapterId);
      expect(chapter, `unknown chapter for ${question.id}`).toBeDefined();
      expect(
        chapter!.scenes.some((scene) => scene.id === question.sceneId),
        `scene ${question.sceneId} does not belong to ${question.chapterId}`,
      ).toBe(true);

      const scene = sceneMap.get(question.sceneId);
      expect(scene, `unknown scene for ${question.id}`).toBeDefined();
      if (question.phaseId !== undefined) {
        expect(
          scene!.phases.some((phase) => phase.id === question.phaseId),
          `unknown phase ${question.phaseId} in scene ${question.sceneId} for ${question.id}`,
        ).toBe(true);
      }
    }
  });

  it('has complete bilingual text, 3–4 unique options, and a valid single answer', () => {
    for (const question of allChapterQuestions) {
      expect(question.prompt.en.trim().length, `${question.id} en prompt`).toBeGreaterThan(0);
      expect(question.prompt.vi.trim().length, `${question.id} vi prompt`).toBeGreaterThan(0);
      expect(question.explanation.en.trim().length, `${question.id} en explanation`).toBeGreaterThan(0);
      expect(question.explanation.vi.trim().length, `${question.id} vi explanation`).toBeGreaterThan(0);

      expect(question.options.length).toBeGreaterThanOrEqual(3);
      expect(question.options.length).toBeLessThanOrEqual(4);

      const optionIds = question.options.map((option) => option.id);
      expect(new Set(optionIds).size, `${question.id} duplicate option ids`).toBe(optionIds.length);
      expect(optionIds, `${question.id} answer missing from options`).toContain(question.answer);

      for (const option of question.options) {
        expect(option.text.en.trim().length, `${question.id}/${option.id} en`).toBeGreaterThan(0);
        expect(option.text.vi.trim().length, `${question.id}/${option.id} vi`).toBeGreaterThan(0);
      }
    }
  });

  it('does not always place the right answer in the same position or make it longest', () => {
    for (const [chapterId, list] of Object.entries(chapterQuestionsById)) {
      if (!list || list.length === 0) continue;
      const positions = list.map((question) => question.options.findIndex((option) => option.id === question.answer));
      expect(new Set(positions).size, `${chapterId} answer positions should vary`).toBeGreaterThan(1);

      const longestCountEn = list.filter((question) => {
        const answerLength = question.options.find((option) => option.id === question.answer)!.text.en.length;
        const maxLength = Math.max(...question.options.map((option) => option.text.en.length));
        return answerLength === maxLength;
      }).length;
      expect(longestCountEn, `${chapterId} right answer should not always be longest`).toBeLessThan(list.length);
    }
  });
});
