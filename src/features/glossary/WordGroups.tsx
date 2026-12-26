/**
 * Breaks a text with difficult words into lines in the right places.
 */
import type { ReactNode } from 'react';
import styles from './WordGroups.module.css';

/** Cuts the text around a word into what touches the word before it, the rest, and what touches the word after it. */
function cut(text: string, afterWord: boolean, beforeWord: boolean) {
  const after = afterWord ? /^\S*/.exec(text)![0] : '';
  const rest = text.slice(after.length);
  const before = beforeWord ? /\S*$/.exec(rest)![0] : '';
  return { after, rest: rest.slice(0, rest.length - before.length), before };
}

interface WordGroupsProps<Piece> {
  pieces: readonly Piece[];
  isWord: (piece: Piece) => boolean;
  /** Draws a word. The text around the words needs no drawing. */
  children: (piece: Piece) => ReactNode;
}

/**
 * Renders the text. A comma or bracket that touches a word stays on the line of that word: browsers would otherwise break the
 * line between them where the word is a button. A word itself is never broken either.
 */
export function WordGroups<Piece extends { text: string }>({ pieces, isWord, children }: WordGroupsProps<Piece>) {
  const words = pieces.map(isWord);
  const cuts = pieces.map(({ text }, index) => (words[index] ? undefined : cut(text, words[index - 1] ?? false, words[index + 1] ?? false)));
  return pieces.map((piece, index) =>
    words[index] ? (
      <span key={index} className={styles.word}>
        {cuts[index - 1]?.before}
        {children(piece)}
        {cuts[index + 1]?.after}
      </span>
    ) : (
      cuts[index]?.rest
    ),
  );
}
