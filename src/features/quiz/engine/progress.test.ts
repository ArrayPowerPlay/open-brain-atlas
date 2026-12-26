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

  it('still reads what the site saved before the mode about the lessons existed', () => {
    // Written by the version with four modes, after twelve questions in each; some known cards were left out.
    const decks = [
      '"name-region":{"answered":12,"last":"hypothalamus","cards":{"parietal-lobe":{"box":1,"due":18},"corpus-callosum":{"box":0,"due":11},"hypothalamus":{"box":2,"due":51}}}',
      '"find-region":{"answered":12,"last":"hypothalamus","cards":{"parietal-lobe":{"box":1,"due":18},"corpus-callosum":{"box":0,"due":11},"hypothalamus":{"box":2,"due":51}}}',
      '"hidden-labels":{"answered":12,"last":"temporal-lobe","cards":{"hypothalamus":{"box":1,"due":18},"cerebellum":{"box":0,"due":11},"temporal-lobe":{"box":2,"due":51}}}',
      '"by-function":{"answered":12,"last":"cerebellum-tucked-under","cards":{"temporal-side-of-head":{"box":1,"due":18},"callosum-largest-bundle":{"box":0,"due":11},"cerebellum-tucked-under":{"box":2,"due":51}}}',
    ].join();
    const text = `{"version":1,"decks":{${decks}}}`;
    const progress = parseProgress(text);
    expect(Object.keys(progress)).toEqual(['name-region', 'find-region', 'hidden-labels', 'by-function']);
    expect(serializeProgress(progress)).toBe(text);
    const withLessons = { ...progress, lessons: recordAnswer(EMPTY_DECK, 'bc-signal-direction', true) };
    expect(parseProgress(serializeProgress(withLessons))).toEqual(withLessons);
  });
});
