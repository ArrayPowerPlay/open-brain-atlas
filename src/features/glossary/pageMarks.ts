/**
 * Marks the difficult words on every page except the lessons, which have lessonMarks.ts. Each word is marked where it comes
 * first within one entry: a fact, an event, the panel of a region, or an experiment. Visitors open single entries, by a link,
 * a filter or a search, so a word that was only marked further up on the page would often be out of their sight.
 *
 * Titles, buttons, links and tasks stay plain, and so does everything in the quiz, where a meaning could give the answer away.
 */
import type { Fact } from '../../data/facts/index.ts';
import { createMarker, type Piece } from '../../data/glossary/index.ts';
import type { HistoryEvent } from '../../data/history/index.ts';
import type { LabExperiment } from '../../data/lab/index.ts';
import type { RegionContent } from '../../data/regions/index.ts';
import type { Language } from '../../i18n/index.ts';
import type { Telling } from '../lab/simulation.ts';

type Pieces = readonly Piece[];

/** Marks the explanation of a fact. The sentences above it are its headline. */
export const markFact = ({ id, explanation }: Fact, language: Language): Pieces => createMarker(language, `facts/${id}`)(explanation[language]);

/** Marks the summary of an event and then its review, which opens below. */
export function markEvent({ id, summary, review }: HistoryEvent, language: Language) {
  const mark = createMarker(language, `history/${id}`);
  return { summary: mark(summary[language]), right: mark(review.right[language]), missed: mark(review.missed[language]), today: mark(review.today[language]) };
}

/** Marks the texts of a region in the order of its panel, the part behind "Learn more" last. */
export function markRegion({ id, summary, location, functions, basics, note }: RegionContent, language: Language) {
  const mark = createMarker(language, `region/${id}`);
  return {
    summary: mark(summary[language]),
    location: mark(location[language]),
    functions: functions[language].map(mark),
    basics: basics[language].map(mark),
    note: note && mark(note[language]),
  };
}

/** Marks the explanation of what has just happened in an experiment. Only one of them is on the page at a time. */
export const markOutcome = ({ id }: Pick<LabExperiment, 'id'>, text: string, language: Language): Pieces => createMarker(language, `lab/${id}`)(text);

/** Marks what an experiment leaves out. It stands far below the explanations, so it is marked on its own. */
export const markNotes = ({ id, simplified }: LabExperiment, language: Language): Pieces[] =>
  simplified.map((note) => note[language]).map(createMarker(language, `lab/${id}`));

/** Marks the text of one step of a story, without the words that the visitor has already passed. */
export function markTelling({ text, before }: Telling, language: Language): Pieces {
  if (!before) return [{ text: text[language] }];
  const mark = createMarker(language, 'lab/when');
  before.forEach((earlier) => mark(earlier[language]));
  return mark(text[language]);
}
