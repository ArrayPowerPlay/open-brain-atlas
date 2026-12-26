/**
 * Information panel of one region. It stands at the right on wide screens; on phones it is a sheet at the
 * bottom that can be pulled up, or down to close it.
 */
import { useEffect, useRef, type PointerEvent } from 'react';
import { Button } from '../../../components/Button.tsx';
import { IconButton } from '../../../components/IconButton.tsx';
import { ChevronIcon, CloseIcon, LessonsIcon } from '../../../components/icons.tsx';
// Straight from the two small files: the index of the lessons would bring the texts of all of them along.
import { lessonsAbout } from '../../../data/lessons/regionLinks.ts';
import { LESSON_TITLES } from '../../../data/lessons/titles.ts';
import {
  getChildRegions,
  getRegion,
  getRegionContent,
  REGION_NAMES,
  type RegionId,
} from '../../../data/regions/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { formatRoute } from '../../../router/routes.ts';
import { isReturning, recall, useRemember, useVisitState } from '../../../router/visits.ts';
import { LearnMore } from './LearnMore.tsx';
import { RegionName } from './RegionName.tsx';
import styles from './RegionPanel.module.css';
import { usePanelTexts } from './usePanelTexts.tsx';

/** How far, in pixels, the sheet must be dragged to change its height or close. */
const DRAG_THRESHOLD = 48;
/** Name under which the place in the text is remembered when the visitor leaves the page. */
const PLACE_MEMORY = 'panel-top';

interface RegionPanelProps {
  id: RegionId;
  /** Moves keyboard focus to the title when the panel appears. */
  takeFocus: boolean;
  onClose: () => void;
  /** Called when the visitor follows a link to another region in the panel. */
  onFollowRegion: () => void;
}

/** Link to another region. */
function RegionLink({ id, onFollow }: { id: RegionId; onFollow: () => void }) {
  return (
    <a href={formatRoute({ tab: 'brain', region: id })} className={styles.regionLink} onClick={onFollow}>
      <RegionName id={id} />
    </a>
  );
}

/** Links to the lessons that talk about a region. Renders nothing when there are none. */
function RegionLessons({ id }: { id: RegionId }) {
  const { t, pick } = useI18n();
  const lessons = lessonsAbout(id);
  if (lessons.length === 0) return null;
  return (
    <section aria-labelledby="region-lessons">
      <h3 id="region-lessons">{t('brain.panel.lessons')}</h3>
      <ul className={styles.lessons}>
        {lessons.map((lesson) => (
          <li key={lesson}>
            <a href={formatRoute({ tab: 'lessons', scene: lesson })}>
              <LessonsIcon />
              <span>{pick(LESSON_TITLES[lesson])}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Renders the panel. Give it `key={id}`, so that a new region starts at the top with "Learn more" closed.
 * A region without written content shows its name and a short notice.
 */
export function RegionPanel({ id, takeFocus, onClose, onFollowRegion }: RegionPanelProps) {
  const { t, language } = useI18n();
  const { layer, parent } = getRegion(id);
  const { name, color } = REGION_NAMES[id];
  const children = getChildRegions(id);
  const content = getRegionContent(id);
  const texts = usePanelTexts(content);
  const title = useRef<HTMLHeadingElement>(null);
  const sheet = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const dragStart = useRef<number | null>(null);
  // The browser also reports a click at the end of a drag; it must not undo what the drag did.
  const ignoreClick = useRef(false);
  const [expanded, setExpanded] = useVisitState('panel-expanded', false);
  const [showMore, setShowMore] = useVisitState('panel-more', false);
  useRemember(PLACE_MEMORY, () => body.current?.scrollTop ?? 0);

  useEffect(() => {
    if (takeFocus) title.current?.focus({ preventScroll: true });
  }, [takeFocus]);

  // Back at the place where the visitor was reading, once the text is long enough. After that nothing above it changes.
  useEffect(() => {
    const top = recall<number>(PLACE_MEMORY);
    if (!top) return;
    let frame = 0;
    const goThere = () => {
      if (!body.current || !isReturning()) return;
      body.current.scrollTop = top;
      if (body.current.scrollTop < top - 1) frame = requestAnimationFrame(goThere);
    };
    goThere();
    return () => cancelAnimationFrame(frame);
  }, []);

  /** Puts the sheet back under the control of the style sheet. */
  const release = () => {
    dragStart.current = null;
    sheet.current?.style.removeProperty('--drag');
    sheet.current?.style.removeProperty('transition');
  };

  /** Lets the sheet follow the finger, without the delay of the height animation. */
  const drag = (event: PointerEvent) => {
    if (dragStart.current === null) return;
    sheet.current?.style.setProperty('transition', 'none');
    sheet.current?.style.setProperty('--drag', `${event.clientY - dragStart.current}px`);
  };

  /** Ends a drag: up expands, down collapses or closes. A short one is left to the click handler. */
  const endDrag = (event: PointerEvent) => {
    if (dragStart.current === null) return;
    const distance = event.clientY - dragStart.current;
    release();
    ignoreClick.current = Math.abs(distance) > DRAG_THRESHOLD;
    if (distance < -DRAG_THRESHOLD) setExpanded(true);
    else if (distance > DRAG_THRESHOLD && expanded) setExpanded(false);
    else if (distance > DRAG_THRESHOLD) onClose();
  };

  return (
    <aside ref={sheet} className={styles.panel} aria-labelledby="region-title" data-expanded={expanded}>
      <button
        type="button"
        className={styles.handle}
        aria-expanded={expanded}
        aria-label={t(expanded ? 'brain.panel.collapse' : 'brain.panel.expand')}
        onClick={() => {
          if (!ignoreClick.current) setExpanded(!expanded);
          ignoreClick.current = false;
        }}
        onPointerDown={(event) => {
          ignoreClick.current = false;
          dragStart.current = event.clientY;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={drag}
        onPointerUp={endDrag}
        onPointerCancel={release}
      />
      <header className={styles.header}>
        <span className={styles.swatch} style={{ background: `var(${color})` }} aria-hidden="true" />
        <div>
          <h2 id="region-title" ref={title} tabIndex={-1}>
            {name[language]}
            {language === 'vi' && (
              <>
                {' '}
                <span className={styles.english}>({name.en})</span>
              </>
            )}
          </h2>
          <p className={styles.meta}>{t(`brain.layer.${layer}`)}</p>
        </div>
        <IconButton label={t('brain.panel.close')} onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </header>

      {/* Links react to the keyboard by themselves; this only listens to the ones in the cards of difficult words. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
      <div
        ref={body}
        className={styles.body}
        onClick={({ target }) => {
          if ((target as Element).closest('[popover] a[href^="#/region/"]')) onFollowRegion();
        }}
      >
        {parent && (
          <p className={styles.partOf}>
            {t('brain.panel.partOf')} <RegionLink id={parent} onFollow={onFollowRegion} />
          </p>
        )}
        {texts ? (
          <>
            <p className={styles.summary}>{texts.summary}</p>
            <section>
              <h3>{t('brain.panel.location')}</h3>
              <p>{texts.location}</p>
            </section>
            <section>
              <h3>{t('brain.panel.functions')}</h3>
              <ul className={styles.functions}>
                {texts.functions.map((point, index) => (
                  <li key={index}>{point}</li>
                ))}
              </ul>
            </section>
          </>
        ) : (
          <p className={styles.unwritten}>{t('brain.panel.unwritten')}</p>
        )}
        <RegionLessons id={id} />
        {children.length > 0 && (
          <section>
            <h3>{t('brain.panel.contains')}</h3>
            <ul className={styles.children}>
              {children.map((child) => (
                <li key={child.id}>
                  <RegionLink id={child.id} onFollow={onFollowRegion} />
                </li>
              ))}
            </ul>
          </section>
        )}
        {content && texts && (
          <>
            <div className={styles.more} data-open={showMore}>
              <Button
                variant={showMore ? 'secondary' : 'primary'}
                aria-expanded={showMore}
                onClick={() => {
                  setShowMore(!showMore);
                  // On phones the longer text needs the whole sheet.
                  if (!showMore) setExpanded(true);
                }}
              >
                {t(showMore ? 'brain.panel.learnLess' : 'brain.panel.learnMore')}
                <ChevronIcon />
              </Button>
            </div>
            {showMore && <LearnMore content={content} texts={texts} />}
          </>
        )}
      </div>
    </aside>
  );
}
