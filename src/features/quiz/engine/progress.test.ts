/**
 * Tests for reading saved progress, whatever is found in storage.
 */
import { describe, expect, it } from 'vitest';
import { NO_PROGRESS, parseProgress, PROGRESS_VERSION, serializeProgress } from './progress.ts';
import { EMPTY_DECK, recordAnswer } from './schedule.ts';

describe('saved progress', () => {
  it('survives saving and reading', () => {
    const progress = { 'by-function': recordAnswer(recordAnswer(EMPTY_DECK, 'a', true), 'b', false) };
    expect(parseProgress(serializeProgress(progress))).toEqual(progress);
  });

  it.each([
    null,
    '',
    'not json',
    'null',
    '[]',
    '42',
    '{}',
    '{"version":0,"decks":{"by-function":{"answered":3,"last":null,"cards":{}}}}',
    `{"version":${PROGRESS_VERSION}}`,
    `{"version":${PROGRESS_VERSION},"decks":[]}`,
    `{"version":${PROGRESS_VERSION},"decks":{"by-function":7,"name-region":{"answered":"3"}}}`,
  ])('starts empty when storage holds %j', (text) => {
    expect(parseProgress(text)).toEqual(NO_PROGRESS);
  });

  it('keeps the good part when a few entries are damaged', () => {
    const text = JSON.stringify({
      version: PROGRESS_VERSION,
      decks: {
        'by-function': {
          answered: 4,
          last: 9,
          cards: { good: { box: 1, due: 6 }, high: { box: 99, due: 6 }, bad: { box: -1, due: 6 }, worse: null, text: { box: '1', due: 2 } },
        },
      },
    });
    expect(parseProgress(text)).toEqual({
      'by-function': { answered: 4, last: null, cards: { good: { box: 1, due: 6 } } },
    });
  });
});
