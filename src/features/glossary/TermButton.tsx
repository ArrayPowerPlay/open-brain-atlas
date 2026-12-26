/**
 * A difficult word in a text. Pressing it shows its meaning in a small card next to it.
 */
import { useEffect, useId, useRef, useState, type ReactNode, type ToggleEvent } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink } from '../../components/ExternalLink.tsx';
import type { GlossaryTerm } from '../../data/glossary/index.ts';
import { resolveSource } from '../../data/sources.ts';
import { useI18n } from '../../i18n/index.ts';
import { formatRoute } from '../../router/routes.ts';
import { placeCard } from './placeCard.ts';
import styles from './TermButton.module.css';

/** Tells whether a scrolled box, such as the panel of a region, has moved a word out of its sight. */
function isOutOfSight(word: HTMLElement, box: Element) {
  const { top, bottom } = word.getBoundingClientRect();
  const frame = box.getBoundingClientRect();
  return bottom < frame.top || top > frame.bottom;
}

/** Moves an open card to its place beside the word. It is placed on the page, not the window, so both scroll together. */
function positionCard(word: HTMLElement, card: HTMLElement) {
  card.style.maxHeight = '';
  const { scrollPaddingTop, scrollPaddingBottom } = getComputedStyle(document.documentElement);
  const { left, top, maxHeight } = placeCard({
    word: word.getBoundingClientRect(),
    card: { width: card.offsetWidth, height: card.offsetHeight },
    // The page keeps what it scrolls to clear of its bars by exactly this much, see base.css.
    view: {
      width: document.documentElement.clientWidth,
      top: parseFloat(scrollPaddingTop) || 0,
      bottom: window.innerHeight - (parseFloat(scrollPaddingBottom) || 0),
    },
  });
  card.style.left = `${left + window.scrollX}px`;
  card.style.top = `${top + window.scrollY}px`;
  card.style.maxHeight = `${maxHeight}px`;
}

interface TermButtonProps {
  term: GlossaryTerm;
  /** The word as it stands in the text. */
  children: ReactNode;
  onOpen?: () => void;
}

/**
 * Renders the word and its card. The browser's own popover closes on Escape, a press elsewhere or a second press on the word.
 * The card takes the focus when it opens, so that screen readers read it, and gives it back to the word when it closes.
 */
export function TermButton({ term, children, onOpen }: TermButtonProps) {
  const { t, pick, language } = useI18n();
  const id = useId();
  const word = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const reposition = () => {
      if (word.current && card.current) positionCard(word.current, card.current);
    };
    /** The card moves along with the page, but not with a part of it that scrolls by itself. */
    const onScroll = ({ target }: Event) => {
      if (!(target instanceof Element) || !word.current || !target.contains(word.current)) return;
      if (isOutOfSight(word.current, target)) card.current?.hidePopover();
      else reposition();
    };
    window.addEventListener('resize', reposition);
    document.addEventListener('scroll', onScroll, true);
    return () => {
      window.removeEventListener('resize', reposition);
      document.removeEventListener('scroll', onScroll, true);
    };
  }, [open]);

  useEffect(() => {
    /**
     * Closes the card with Escape. The key counts as used, or the page would close the panel around the word as well.
     * It asks the card itself: `open` follows a moment later, and on a slow device the next key comes before that.
     */
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !card.current?.matches(':popover-open')) return;
      event.preventDefault();
      card.current.hidePopover();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  /** Places a card that has just opened, or looks after the focus of one that has closed. */
  const onToggle = ({ newState }: ToggleEvent<HTMLElement>) => {
    if (!word.current || !card.current) return;
    const isOpen = newState === 'open';
    setOpen(isOpen);
    if (isOpen) {
      positionCard(word.current, card.current);
      // A quick Tab may already have reached a link in the card.
      if (!card.current.contains(document.activeElement)) card.current.focus({ preventScroll: true });
      onOpen?.();
      return;
    }
    // Somebody who pressed another control wants the focus there.
    const { activeElement } = document;
    if (!activeElement || activeElement === document.body || card.current.contains(activeElement)) {
      word.current.focus({ preventScroll: true });
    }
  };

  const name = pick(term.name);
  const english = language === 'vi' && term.name.en !== term.name.vi ? term.name.en : undefined;
  const otherNames = term.alsoCalled?.[language];
  return (
    <>
      <button
        ref={word}
        type="button"
        popoverTarget={id}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={styles.word}
      >
        {children}
      </button>
      {createPortal(
        <div
          ref={card}
          id={id}
          popover="auto"
          role="dialog"
          tabIndex={-1}
          aria-labelledby={`${id}-name`}
          aria-describedby={`${id}-meaning`}
          data-open={open}
          className={styles.card}
          onToggle={onToggle}
          onBlur={({ currentTarget, relatedTarget }) => {
            // Left with the Tab key. A press elsewhere closes the card by itself.
            if (relatedTarget && relatedTarget !== word.current && !currentTarget.contains(relatedTarget)) currentTarget.hidePopover();
          }}
        >
          <p id={`${id}-name`} className={styles.name}>
            {name}
            {english && <span lang="en"> ({english})</span>}
          </p>
          <div id={`${id}-meaning`}>
            <p>{pick(term.meaning)}</p>
            {otherNames && <p className={styles.otherNames}>{t('glossary.alsoCalled', { names: otherNames.join(', ') })}</p>}
          </div>
          <div className={styles.links}>
            {term.region && <a href={formatRoute({ tab: 'brain', region: term.region })}>{t('glossary.seeRegion')}</a>}
            <a href={formatRoute({ tab: 'resources', page: 'glossary', term: term.id })}>{t('glossary.open')}</a>
          </div>
          <div className={styles.sources}>
            <p>{t('glossary.source')}</p>
            <ul>
              {term.sources.map(resolveSource).map(({ title, url }) => (
                <li key={url}>
                  <ExternalLink url={url} title={title} />
                </li>
              ))}
            </ul>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
