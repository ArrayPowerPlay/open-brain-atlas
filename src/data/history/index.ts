/**
 * Entry point of the History timeline data, with the small helpers the page needs.
 */
import type { Language } from '../../i18n/index.ts';
import { ancientToEighteenth } from './events/ancient-to-1799.ts';
import { nineteenthToWar } from './events/1800-to-1949.ts';
import { modern } from './events/1950-to-today.ts';
import { HISTORY_ERAS, type HistoryEvent } from './schema.ts';

export * from './schema.ts';

/** Every event, from the oldest to the newest. */
export const historyEvents: readonly HistoryEvent[] = [...ancientToEighteenth, ...nineteenthToWar, ...modern];

/** Returns the event with this id, or undefined, because ids can come from the address bar. */
export function getHistoryEvent(id: string): HistoryEvent | undefined {
  return historyEvents.find((event) => event.id === id);
}

/** Returns the era an event falls in: the last one that had started by then. */
export function getHistoryEra({ year }: Pick<HistoryEvent, 'year'>): (typeof HISTORY_ERAS)[number] {
  return HISTORY_ERAS.findLast((era) => era.from <= year) ?? HISTORY_ERAS[0];
}

/** Returns the year to show: the event's own wording, or "1848", "400 BCE", "400 TCN". */
export function formatHistoryYear({ year, yearLabel }: Pick<HistoryEvent, 'year' | 'yearLabel'>, language: Language): string {
  if (yearLabel) return yearLabel[language];
  return year < 0 ? `${-year} ${language === 'vi' ? 'TCN' : 'BCE'}` : String(year);
}
