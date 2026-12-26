/**
 * A text in which the difficult words can be pressed.
 */
import type { Piece } from '../../data/glossary/index.ts';
import { TermButton } from './TermButton.tsx';
import { WordGroups } from './WordGroups.tsx';

interface MarkedTextProps {
  /** Comes from a marker, see createMarker. */
  pieces: readonly Piece[];
  /** Called when a word is opened. */
  onOpen?: () => void;
}

/** Renders the text. */
export function MarkedText({ pieces, onOpen }: MarkedTextProps) {
  return (
    <WordGroups pieces={pieces} isWord={({ term }) => term !== undefined}>
      {({ text, term }) => (
        <TermButton key={term!.id} term={term!} onOpen={onOpen}>
          {text}
        </TermButton>
      )}
    </WordGroups>
  );
}
