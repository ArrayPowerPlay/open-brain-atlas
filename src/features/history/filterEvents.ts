/**
 * Choosing and grouping the events of the timeline, without any interface.
 */
import { getHistoryEra, HISTORY_ERAS, type HistoryEvent, type HistoryVerdict } from '../../data/history/index.ts';

export type EraId = (typeof HISTORY_ERAS)[number]['id'];

/** The value of each filter. */
export interface Filters {
  verdict: HistoryVerdict | 'all';
  era: EraId | 'all';
}

export const NO_FILTERS: Filters = { verdict: 'all', era: 'all' };

/** Tells whether at least one filter is set. */
export const isFiltered = ({ verdict, era }: Filters) => verdict !== 'all' || era !== 'all';

/** Tells whether an event passes both filters. */
export function matches(event: HistoryEvent, { verdict, era }: Filters): boolean {
  return (verdict === 'all' || event.verdict === verdict) && (era === 'all' || getHistoryEra(event).id === era);
}

/** Groups events by era, in time order. Leaves out empty eras. */
export function groupByEra(events: readonly HistoryEvent[]) {
  return HISTORY_ERAS.map((era) => ({ era, events: events.filter((event) => getHistoryEra(event).id === era.id) })).filter(
    (group) => group.events.length > 0,
  );
}
