/**
 * A text in which the difficult words can be pressed.
 */
import type { Piece } from '../../data/glossary/index.ts';
import { TermButton } from './TermButton.tsx';
import styles from './MarkedText.module.css';

interface MarkedTextProps {
  /** Comes from a marker, see createMarker. */
  pieces: readonly Piece[];
  /** Called when a word is opened. */
  onOpen?: () => void;
}

/** Cuts the text around a word into what touches the word before it, the rest, and what touches the word after it. */
function cut(text: string, afterWord: boolean, beforeWord: boolean) {
  const after = afterWord ? /^\S*/.exec(text)![0] : '';
  const rest = text.slice(after.length);
  const before = beforeWord ? /\S*$/.exec(rest)![0] : '';
  return { after, rest: rest.slice(0, rest.length - before.length), before };
}

/**
 * Renders the text. A comma or bracket that touches a word stays on the line of that word: browsers would otherwise break
 * the line between them, because the word is a button.
 */
export function MarkedText({ pieces, onOpen }: MarkedTextProps) {
  const cuts = pieces.map(({ text, term }, index) =>
    term ? undefined : cut(text, Boolean(pieces[index - 1]?.term), Boolean(pieces[index + 1]?.term)),
  );
  return pieces.map(({ text, term }, index) =>
    term ? (
      <span key={term.id} className={styles.word}>
        {cuts[index - 1]?.before}
        <TermButton term={term} onOpen={onOpen}>
          {text}
        </TermButton>
        {cuts[index + 1]?.after}
      </span>
    ) : (
      cuts[index]?.rest
    ),
  );
}
