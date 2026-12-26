/**
 * "In more detail": the article below the player, for lessons that have one.
 */
import { Suspense, use, useId, useMemo, useRef } from 'react';
import { ErrorBoundary } from '../../../components/ErrorBoundary.tsx';
import { ExternalLink } from '../../../components/ExternalLink.tsx';
import { ChevronIcon } from '../../../components/icons.tsx';
import { Loading } from '../../../components/Loading.tsx';
import { countWords, loadArticle, type LessonArticle } from '../../../data/lessons/articles/index.ts';
import type { LessonScene } from '../../../data/lessons/index.ts';
import { resolveSource, type SourceRef } from '../../../data/sources.ts';
import { useI18n } from '../../../i18n/index.ts';
import { useVisitState } from '../../../router/visits.ts';
import { MarkedText } from '../../glossary/MarkedText.tsx';
import { markArticle, type MarkedBlock } from '../lessonMarks.ts';
import styles from './ArticleSection.module.css';

/** Words (English) or syllables (Vietnamese) that a calm reader takes in per minute. Only for a rough estimate. */
const READING_PACE = { en: 200, vi: 240 };

/** Renders a paragraph, a list or a box. */
function Block({ block }: { block: MarkedBlock }) {
  const titleId = useId();
  if (block.kind === 'paragraph') {
    return (
      <p>
        <MarkedText pieces={block.text} />
      </p>
    );
  }
  if (block.kind === 'box') {
    return (
      <aside className={styles.box} aria-labelledby={titleId}>
        <p id={titleId} className={styles.boxTitle}>
          {block.title}
        </p>
        <p>
          <MarkedText pieces={block.text} />
        </p>
      </aside>
    );
  }
  return (
    <ul className={styles.list}>
      {block.items.map(({ lead, text }, index) => (
        <li key={index}>
          {lead && <strong>{lead}</strong>}
          <p>
            <MarkedText pieces={text} />
          </p>
        </li>
      ))}
    </ul>
  );
}

/** The sources of one section, folded so that they do not interrupt the reading. */
function Sources({ section, sources }: { section: string; sources: readonly SourceRef[] }) {
  const { t } = useI18n();
  const [isOpen, setOpen] = useVisitState(`sources-${section}`, false);
  return (
    <details className={styles.sources} open={isOpen} onToggle={({ currentTarget }) => setOpen(currentTarget.open)}>
      <summary>
        {t('lessons.article.sources', { count: sources.length })}
        <ChevronIcon />
      </summary>
      <ul>
        {sources.map(resolveSource).map(({ title, publisher, url }) => (
          <li key={url}>
            <ExternalLink url={url} title={title} />
            <span>{publisher}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}

/** Renders the sections, and beside them a list of their titles where the screen is wide enough for it. */
function Article({ scene, loading }: { scene: LessonScene; loading: Promise<LessonArticle> }) {
  const article = use(loading);
  const { t, pick, language } = useI18n();
  const blocks = useMemo(() => markArticle(scene, article, language), [scene, article, language]);
  const minutes = useMemo(() => Math.ceil(countWords(article)[language] / READING_PACE[language]), [article, language]);
  const text = useRef<HTMLDivElement>(null);

  /** Scrolls to a section and moves the focus along. A normal "#" link would be read as a route. */
  const goTo = (id: string) => {
    const heading = text.current?.querySelector<HTMLElement>(`[data-section="${id}"]`);
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className={styles.columns}>
      <div ref={text} className={styles.text}>
        <p className={styles.minutes}>{t('lessons.article.minutes', { minutes })}</p>
        {article.sections.map(({ id, title, sources }, index) => (
          <section key={id}>
            <h3 tabIndex={-1} data-section={id}>
              {pick(title)}
            </h3>
            {blocks[index]!.map((block, position) => (
              <Block key={position} block={block} />
            ))}
            <Sources section={id} sources={sources} />
          </section>
        ))}
      </div>
      <nav aria-label={t('lessons.article.contents')} className={styles.contents}>
        <p>{t('lessons.article.contents')}</p>
        <ol>
          {article.sections.map(({ id, title }) => (
            <li key={id}>
              <button type="button" onClick={() => goTo(id)}>
                {pick(title)}
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}

/** Renders the article of a scene, or nothing if there is none. Its place is kept free while the text is downloaded. */
export function ArticleSection({ scene }: { scene: LessonScene }) {
  const { t } = useI18n();
  const titleId = useId();
  const loading = loadArticle(scene.id);
  if (!loading) return null;
  return (
    <section aria-labelledby={titleId} className={styles.article}>
      <h2 id={titleId}>{t('lessons.article.title')}</h2>
      <ErrorBoundary>
        <Suspense
          fallback={
            <div className={styles.placeholder}>
              <Loading message={t('lessons.article.loading')} />
            </div>
          }
        >
          <Article scene={scene} loading={loading} />
        </Suspense>
      </ErrorBoundary>
    </section>
  );
}
