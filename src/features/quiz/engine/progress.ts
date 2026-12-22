/**
 * The saved form of quiz progress. Reading never fails: anything damaged, outdated or unknown is left out.
 */
import { INTERVALS, type Deck, type Memory } from './schedule.ts';

/** Raise this when the saved shape changes; older data is then ignored unless `parseProgress` converts it. */
export const PROGRESS_VERSION = 1;

/** One deck per mode id. A mode that was never played is absent. */
export type Progress = Readonly<Record<string, Deck>>;

export const NO_PROGRESS: Progress = {};

/** Tells whether a parsed value is a plain object. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Tells whether a parsed value is a whole number from 0 up. */
const isCount = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

/** Parses JSON, or returns undefined when the text is missing or broken. */
export function parseJson(text: string | null): unknown {
  try {
    return text === null ? undefined : JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** Reads the memory of one card, or returns null when it is damaged. */
function parseMemory(value: unknown): Memory | null {
  if (!isRecord(value)) return null;
  const { box, due } = value;
  return isCount(box) && box < INTERVALS.length && isCount(due) ? { box, due } : null;
}

/** Reads one deck, without its damaged cards, or returns null when it is no deck at all. */
function parseDeck(value: unknown): Deck | null {
  if (!isRecord(value) || !isCount(value.answered) || !isRecord(value.cards)) return null;
  const cards = Object.entries(value.cards).flatMap(([id, card]) => {
    const memory = parseMemory(card);
    return memory ? [[id, memory] as const] : [];
  });
  return {
    answered: value.answered,
    last: typeof value.last === 'string' ? value.last : null,
    cards: Object.fromEntries(cards),
  };
}

/** Reads saved progress. Ids that no longer exist are kept here and ignored by the schedule. */
export function parseProgress(text: string | null): Progress {
  const saved = parseJson(text);
  if (!isRecord(saved) || saved.version !== PROGRESS_VERSION || !isRecord(saved.decks)) return NO_PROGRESS;
  const decks = Object.entries(saved.decks).flatMap(([mode, value]) => {
    const deck = parseDeck(value);
    return deck ? [[mode, deck] as const] : [];
  });
  return Object.fromEntries(decks);
}

/** Returns the text to save. */
export function serializeProgress(progress: Progress): string {
  return JSON.stringify({ version: PROGRESS_VERSION, decks: progress });
}
