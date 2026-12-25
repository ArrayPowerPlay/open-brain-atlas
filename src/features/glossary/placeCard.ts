/**
 * Works out where the explanation of a word stands: close to the word, never beyond an edge or under a bar of the site.
 */

/** Free space around the card, in pixels: to the word and to the edges of the screen. */
export const GAP = 8;
export const MARGIN = 12;

export interface PlaceInput {
  /** The word, in pixels from the top left corner of the window. */
  word: { left: number; top: number; bottom: number; width: number };
  /** Size of the card if nothing limits it. */
  card: { width: number; height: number };
  /** The part of the window that no bar covers. */
  view: { width: number; top: number; bottom: number };
}

export interface CardPlace {
  /** Pixels from the top left corner of the window. */
  left: number;
  top: number;
  /** Height available on that side. A taller card scrolls. */
  maxHeight: number;
}

/**
 * Puts the card below the word, or above it where there is more room and it does not fit below. It is centred on the word
 * and then pushed inside the edges.
 */
export function placeCard({ word, card, view }: PlaceInput): CardPlace {
  const below = view.bottom - MARGIN - (word.bottom + GAP);
  const above = word.top - GAP - (view.top + MARGIN);
  const isBelow = card.height <= below || below >= above;
  const maxHeight = Math.max(isBelow ? below : above, 0);
  const height = Math.min(card.height, maxHeight);
  const centred = word.left + word.width / 2 - card.width / 2;
  return {
    left: Math.max(MARGIN, Math.min(centred, view.width - MARGIN - card.width)),
    top: isBelow ? word.bottom + GAP : word.top - GAP - height,
    maxHeight,
  };
}
