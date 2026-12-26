/**
 * Unit tests for quiz-based region review suggestions.
 */
import { describe, expect, it } from 'vitest';
import { openChapters } from '../../../data/lessons/index.ts';
import { functionQuestions } from '../../../data/quiz/index.ts';
import type { Progress } from '../../quiz/engine/progress.ts';
import { suggestChapterReviews, suggestReviews } from './recommend.ts';
import { EMPTY_PATHWAY, recordChapterCheck } from './model.ts';

describe('suggestReviews', () => {
  it('returns no suggestions when there is no quiz progress', () => {
    expect(suggestReviews({}, openChapters, functionQuestions)).toEqual([]);
  });

  it('returns no suggestions when every answered card is already known (box >= 2)', () => {
    const progress: Progress = {
      'name-region': {
        answered: 2,
        last: 'hippocampus',
        cards: {
          hippocampus: { box: 2, due: 40 },
          amygdala: { box: 3, due: 120 },
        },
      },
    };
    expect(suggestReviews(progress, openChapters, functionQuestions)).toEqual([]);
  });

  it('suggests the missed region directly and attaches a lesson only when that lesson mentions it', () => {
    const progress: Progress = {
      'name-region': {
        answered: 3,
        last: 'hippocampus',
        cards: {
          hippocampus: { box: 0, due: 6 },
          amygdala: { box: 0, due: 5 },
        },
      },
      'find-region': {
        answered: 2,
        last: 'hippocampus',
        cards: {
          hippocampus: { box: 0, due: 5 },
        },
      },
    };
    const suggestions = suggestReviews(progress, openChapters, functionQuestions);
    expect(suggestions).toHaveLength(2);
    expect(suggestions[0]!.regionId).toBe('hippocampus');
    expect(suggestions[0]!.missCount).toBe(2);
    // Not the lesson about LTP, which is marked as harder and speaks of synapses.
    expect(suggestions[0]!.lesson?.id).toBe('memory-formation');
    expect(suggestions[1]!.regionId).toBe('amygdala');
    expect(suggestions[1]!.missCount).toBe(1);
    expect(suggestions[1]!.lesson?.id).toBe('fear-response');
  });

  it('is not confused by missed questions about the lessons, which belong to no region', () => {
    const progress: Progress = {
      lessons: { answered: 1, last: 'bc-signal-direction', cards: { 'bc-signal-direction': { box: 0, due: 4 } } },
    };
    expect(suggestReviews(progress, openChapters, functionQuestions)).toEqual([]);
  });

  it('forces no lesson on a region that no lesson discusses', () => {
    const progress: Progress = { 'name-region': { answered: 1, last: 'ventricles', cards: { ventricles: { box: 0, due: 5 } } } };
    const suggestions = suggestReviews(progress, openChapters, functionQuestions);
    expect(suggestions.map(({ regionId }) => regionId)).toEqual(['ventricles']);
    expect(suggestions[0]!.lesson).toBeNull();
  });

  it('maps by-function question ids back to their brain regions and links midbrain to dopamine', () => {
    const midbrainQuestion = functionQuestions.find((question) => question.regionId === 'midbrain')!;
    const progress: Progress = {
      'by-function': {
        answered: 1,
        last: midbrainQuestion.id,
        cards: {
          [midbrainQuestion.id]: { box: 0, due: 4 },
        },
      },
    };
    const suggestions = suggestReviews(progress, openChapters, functionQuestions);
    expect(suggestions).toHaveLength(1);
    expect(suggestions[0]!.regionId).toBe('midbrain');
    expect(suggestions[0]!.lesson?.id).toBe('dopamine-prediction-error');
  });

  it('caps suggestions at 3 regions and ignores unknown card ids safely', () => {
    const progress: Progress = {
      'name-region': {
        answered: 10,
        last: null,
        cards: {
          'not-a-region': { box: 0, due: 1 },
          hippocampus: { box: 0, due: 1 },
          'basal-ganglia': { box: 0, due: 1 },
          amygdala: { box: 0, due: 1 },
          cerebellum: { box: 0, due: 1 },
          thalamus: { box: 0, due: 1 },
        },
      },
    };
    const suggestions = suggestReviews(progress, openChapters, functionQuestions);
    expect(suggestions).toHaveLength(3);
  });
});

describe('suggestChapterReviews', () => {
  it('returns no suggestions when no chapter check has missed scenes', () => {
    expect(suggestChapterReviews(EMPTY_PATHWAY, openChapters)).toEqual([]);
    const perfect = recordChapterCheck(EMPTY_PATHWAY, 'brain-cells', {
      score: 5,
      total: 5,
      missedQuestionIds: [],
      missedSceneIds: [],
    });
    expect(suggestChapterReviews(perfect, openChapters)).toEqual([]);
  });

  it('suggests missed scenes from chapter checks with their chapter and miss count', () => {
    let pathway = recordChapterCheck(EMPTY_PATHWAY, 'brain-cells', {
      score: 3,
      total: 5,
      missedQuestionIds: ['bc-below-threshold', 'bc-na-k-order'],
      missedSceneIds: ['action-potential', 'action-potential'],
    });
    pathway = recordChapterCheck(pathway, 'connections-learning', {
      score: 4,
      total: 5,
      missedQuestionIds: ['cl-stdp-order'],
      missedSceneIds: ['hebbian-stdp'],
    });
    const suggestions = suggestChapterReviews(pathway, openChapters);
    expect(suggestions).toHaveLength(2);
    expect(suggestions[0]!.scene.id).toBe('action-potential');
    expect(suggestions[0]!.chapter.id).toBe('brain-cells');
    expect(suggestions[0]!.missCount).toBe(2);
    expect(suggestions[1]!.scene.id).toBe('hebbian-stdp');
    expect(suggestions[1]!.chapter.id).toBe('connections-learning');
    expect(suggestions[1]!.missCount).toBe(1);
  });

  it('ignores unknown scene ids safely', () => {
    const pathway = recordChapterCheck(EMPTY_PATHWAY, 'brain-cells', {
      score: 4,
      total: 5,
      missedQuestionIds: ['old-q'],
      missedSceneIds: ['deleted-scene'],
    });
    expect(suggestChapterReviews(pathway, openChapters)).toEqual([]);
  });
});
