/**
 * Where the difficult words stand in the texts of the regions, so that a text already breaks its lines like it will once the
 * dictionary has arrived and the words are buttons. The numbers come from the dictionary: after a change of a text or of the
 * dictionary, `npx vitest run src/features/brain/panel -u` writes them again.
 */
import type { RegionContent, RegionId } from '../../../data/regions/index.ts';
import type { Language } from '../../../i18n/index.ts';
import places from './wordPlaces.json';

/** The texts of a region in one language, by their place in the panel. */
export type PanelTexts<T> = { summary: T; location: T; functions: readonly T[]; basics: readonly T[]; note?: T };

/** A stretch of text. `isWord` marks a difficult word. */
export interface Stretch {
  text: string;
  isWord: boolean;
}

/** Turns each text of a region into something else. They are numbered in the order in which the panel shows them. */
export function mapTexts<T, U>({ summary, location, functions, basics, note }: PanelTexts<T>, turn: (text: T, number: number) => U): PanelTexts<U> {
  const firstBasics = 2 + functions.length;
  return {
    summary: turn(summary, 0),
    location: turn(location, 1),
    functions: functions.map((text, index) => turn(text, 2 + index)),
    basics: basics.map((text, index) => turn(text, firstBasics + index)),
    note: note === undefined ? undefined : turn(note, firstBasics + basics.length),
  };
}

/** Picks the texts of a region in one language. */
export const panelTexts = ({ summary, location, functions, basics, note }: RegionContent, language: Language): PanelTexts<string> => ({
  summary: summary[language],
  location: location[language],
  functions: functions[language],
  basics: basics[language],
  note: note?.[language],
});

/** Start and end of each word, one after the other, for each text that has any. The key is the number of the text, see `mapTexts`. */
type WordPlaces = Partial<Record<RegionId, Record<Language, Record<string, readonly number[]>>>>;

/** Cuts a text at its difficult words. */
export function cutAtWords(id: RegionId, language: Language, textNumber: number, text: string): Stretch[] {
  const cuts = (places as WordPlaces)[id]?.[language][textNumber] ?? [];
  const ends = [0, ...cuts, text.length];
  return ends
    .slice(1)
    .map((end, index) => ({ text: text.slice(ends[index], end), isWord: index % 2 === 1 }))
    .filter((stretch) => stretch.text !== '');
}
