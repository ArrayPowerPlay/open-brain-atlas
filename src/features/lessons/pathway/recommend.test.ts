/**
 * Unit tests for quiz-based region review suggestions.
 */
import { describe, expect, it } from 'vitest';
import { openChapters } from '../../../data/lessons/index.ts';
import { functionQuestions } from '../../../data/quiz/index.ts';
import type { Progress } from '../../quiz/engine/progress.ts';
import { suggestReviews } from './recommend.ts';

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
    expect(suggestions[0]!.lesson?.id).toBe('ltp-ltd');
    expect(suggestions[1]!.regionId).toBe('amygdala');
    expect(suggestions[1]!.missCount).toBe(1);
    // No current open lesson text discusses the amygdala, so no lesson link is forced.
    expect(suggestions[1]!.lesson).toBeNull();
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
