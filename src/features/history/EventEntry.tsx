/**
 * One event on the timeline: year, name, verdict, picture and summary, with the review folded up below.
 */
import { memo } from 'react';
import { ChevronIcon, EnlargeIcon } from '../../components/icons.tsx';
import { formatHistoryYear, type HistoryEvent } from '../../data/history/index.ts';
import { useI18n } from '../../i18n/index.ts';
import { MarkedText } from '../glossary/MarkedText.tsx';
import { markEvent } from '../glossary/pageMarks.ts';
import styles from './EventEntry.module.css';
import { EventReview } from './EventReview.tsx';
import { VerdictBadge } from './verdicts.tsx';

/** The part of a picture that its small, cropped version should show, where the upper middle is not the best one. */
const FOCUS: Readonly<Record<string, string>> = {
  'descartes-pineal': '50% 62%',
  'brodmann-map': '50% 0%',
};

interface EventEntryProps {
  event: HistoryEvent;
  isOpen: boolean;
  onToggle: (id: string, isOpening: boolean) => void;
  onEnlarge: (event: HistoryEvent) => void;
}

/** Renders one event. Its name can take the focus, for visitors who come from a link to it. */
export const EventEntry = memo(function EventEntry({ event, isOpen, onToggle, onEnlarge }: EventEntryProps) {
  const { language, t, pick } = useI18n();
  const { id, image } = event;
  const name = pick(event.name);
  const marked = markEvent(event, language);
  return (
    <article id={`event-${id}`} aria-labelledby={`event-${id}-name`} className={styles.event}>
      <header className={styles.head}>
        <p className={styles.year}>{formatHistoryYear(event, language)}</p>
        <h3 id={`event-${id}-name`} tabIndex={-1}>
          {name}
        </h3>
        <VerdictBadge verdict={event.verdict} />
      </header>
      {image.kind === 'picture' && (
        <button
          type="button"
          className={styles.picture}
          aria-label={t('history.enlarge', { name })}
          onClick={() => onEnlarge(event)}
        >
          <img
            src={`${import.meta.env.BASE_URL}${image.src}`}
            alt={pick(image.alt)}
            width={image.width}
            height={image.height}
            loading="lazy"
            decoding="async"
            style={{ objectPosition: FOCUS[id] }}
          />
          <span className={styles.enlarge}>
            <EnlargeIcon />
          </span>
        </button>
      )}
      <div className={styles.body}>
        <p>
          <MarkedText pieces={marked.summary} />
        </p>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={isOpen}
          aria-controls={`event-${id}-review`}
          onClick={() => onToggle(id, !isOpen)}
        >
          {t('history.toggle')}
          <ChevronIcon />
        </button>
      </div>
      <div id={`event-${id}-review`} className={isOpen ? styles.openFold : styles.fold}>
        <div>
          <EventReview event={event} marked={marked} />
        </div>
      </div>
    </article>
  );
});
