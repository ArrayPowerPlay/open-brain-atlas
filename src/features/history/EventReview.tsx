/**
 * What opens below an event: how the idea held up, where to go on this site, and what to read elsewhere.
 */
import { ExternalLink } from '../../components/ExternalLink.tsx';
import { BrainIcon, CheckIcon, CloseIcon, LessonsIcon, SparkIcon } from '../../components/icons.tsx';
import { HISTORY_LINK_KINDS, type HistoryEvent } from '../../data/history/index.ts';
import { lessonScenes } from '../../data/lessons/index.ts';
import { displayName } from '../../data/regions/index.ts';
import { useI18n } from '../../i18n/index.ts';
import { formatRoute } from '../../router/routes.ts';
import { MarkedText } from '../glossary/MarkedText.tsx';
import type { markEvent } from '../glossary/pageMarks.ts';
import styles from './EventReview.module.css';
import { PictureCredit } from './PictureCredit.tsx';

/** The parts of the review, in reading order. */
const PARTS = [
  { id: 'right', icon: <CheckIcon /> },
  { id: 'missed', icon: <CloseIcon /> },
  { id: 'today', icon: <SparkIcon /> },
] as const;

/** The regions of the 3D brain and the lessons that belong to an event. Nothing when there are none. */
function SiteLinks({ event: { regions, lessons } }: { event: HistoryEvent }) {
  const { language, t, pick } = useI18n();
  if (regions.length + lessons.length === 0) return null;
  return (
    <>
      <h4>{t('history.explore')}</h4>
      <ul className={styles.explore}>
        {regions.map((id) => (
          <li key={id}>
            <a href={formatRoute({ tab: 'brain', region: id })}>
              <BrainIcon />
              {displayName(id, language)}
            </a>
          </li>
        ))}
        {lessonScenes
          .filter(({ id }) => lessons.includes(id))
          .map(({ id, title }) => (
            <li key={id}>
              <a href={formatRoute({ tab: 'lessons', scene: id })}>
                <LessonsIcon />
                {pick(title)}
              </a>
            </li>
          ))}
      </ul>
    </>
  );
}

interface EventReviewProps {
  event: HistoryEvent;
  /** The texts of the event with their difficult words. */
  marked: ReturnType<typeof markEvent>;
}

/** Renders the whole review. */
export function EventReview({ event, marked }: EventReviewProps) {
  const { t, pick } = useI18n();
  return (
    <div className={styles.review}>
      <dl className={styles.parts}>
        {PARTS.map(({ id, icon }) => (
          <div key={id} className={styles[id]}>
            <dt>
              {icon}
              {t(`history.${id}`)}
            </dt>
            <dd>
              <MarkedText pieces={marked[id]} />
            </dd>
          </div>
        ))}
      </dl>
      <SiteLinks event={event} />
      <h4>{t('history.links')}</h4>
      <ul className={styles.links}>
        {event.links.map(({ kind, title, publisher, url, summary }) => (
          <li key={url}>
            <ExternalLink url={url} title={title} />
            <p className={styles.publisher}>
              {`${pick(HISTORY_LINK_KINDS.find(({ id }) => id === kind)!.label)} · ${publisher}`}
            </p>
            <p>{pick(summary)}</p>
          </li>
        ))}
      </ul>
      {event.image.kind === 'picture' && <PictureCredit credit={event.image.credit} />}
    </div>
  );
}
