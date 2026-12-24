/**
 * Tests for choosing and grouping the events of the timeline.
 */
import { describe, expect, it } from 'vitest';
import { HISTORY_ERAS, historyEvents } from '../../data/history/index.ts';
import { groupByEra, matches, NO_FILTERS } from './filterEvents.ts';

describe('filterEvents', () => {
  it('keeps everything without filters', () => {
    expect(historyEvents.filter((event) => matches(event, NO_FILTERS))).toHaveLength(historyEvents.length);
  });

  it('combines verdict and era', () => {
    const ids = historyEvents.filter((event) => matches(event, { verdict: 'wrong', era: 'nineteenth-century' })).map(({ id }) => id);
    expect(ids).toEqual(['gall-phrenology']);
    expect(historyEvents.some((event) => matches(event, { verdict: 'wrong', era: 'ancient-medieval' }))).toBe(false);
  });

  it('groups by era in time order and leaves out empty eras', () => {
    expect(groupByEra(historyEvents).map(({ era }) => era.id)).toEqual(HISTORY_ERAS.map(({ id }) => id));
    expect(groupByEra(historyEvents).flatMap(({ events }) => events)).toEqual(historyEvents);
    const wrong = groupByEra(historyEvents.filter(({ verdict }) => verdict === 'wrong'));
    expect(wrong.map(({ era }) => era.id)).toEqual(['early-modern', 'nineteenth-century', 'early-twentieth']);
    expect(groupByEra([])).toEqual([]);
  });
});
