/**
 * Overview of the lessons: a nerve fibre leaves the first neuron and runs down the page, past every scene of every
 * chapter. The knots on it are the scenes. Light along the fibre runs smoothly to the last consecutively watched knot.
 */
import { useLayoutEffect, useRef } from 'react';
import { lessonScenes, openChapters, type Chapter, type ChapterId } from '../../../data/lessons/index.ts';
import { hasChapterCheck } from '../../../data/lessons/questions/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { formatRoute } from '../../../router/routes.ts';
import { chapterProgress, consecutiveWatchedCount, continueTarget, isSceneWatched, type PathwayState } from '../pathway/model.ts';
import { OnboardingPanel, PathwayFooter, ReviewPanel } from '../pathway/PathwayPanels.tsx';
import { requestResume, usePathway } from '../pathway/pathwayState.ts';
import { chapterCheckHref, sceneHref } from '../sceneHref.ts';
import { ChapterArt } from './ChapterArt.tsx';
import { Crossing, FibreEnd } from './Fibre.tsx';
import styles from './Overview.module.css';

/** Small check mark drawn inside the knot of a watched scene. */
function CheckMark() {
  return (
    <svg viewBox="0 0 12 12" width="13" height="13" fill="none" aria-hidden="true">
      <path d="M2.4 6.2L5 8.8L9.6 3.4" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

interface ChapterStopProps {
  chapter: Chapter<ChapterId>;
  number: number;
  pathway: PathwayState;
  resumeSceneId: string | null;
}

/** One stop of the journey: picture, name, description, chapter progress and the links to the scenes. */
function ChapterStop({ chapter, number, pathway, resumeSceneId }: ChapterStopProps) {
  const { t, pick } = useI18n();
  const heading = `chapter-${chapter.id}`;
  const progress = chapterProgress(chapter, pathway);
  const consecutive = consecutiveWatchedCount(chapter, pathway);
  const contentRef = useRef<HTMLDivElement>(null);

  // Measure the exact position of the last consecutively watched knot so the glowing fibre light lands dead-center on it.
  useLayoutEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    const updateLit = () => {
      if (consecutive <= 0) {
        content.style.setProperty('--fibre-lit', '0px');
        content.dataset.lit = 'none';
        return;
      }
      if (consecutive >= chapter.scenes.length) {
        content.dataset.lit = 'full';
        content.style.removeProperty('--fibre-lit');
        return;
      }
      const knot = content.querySelectorAll<HTMLElement>('[data-knot]')[consecutive - 1];
      if (!knot) return;
      const contentRect = content.getBoundingClientRect();
      const fibreTop = parseFloat(getComputedStyle(content, '::before').top) || 0;
      const knotRect = knot.getBoundingClientRect();
      const knotCenter = knotRect.top + knotRect.height / 2 - contentRect.top;
      const length = Math.max(0, knotCenter - fibreTop);
      content.style.setProperty('--fibre-lit', `${length}px`);
      content.dataset.lit = 'partial';
    };

    updateLit();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(updateLit) : null;
    observer?.observe(content);
    window.addEventListener('resize', updateLit);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateLit);
    };
  }, [consecutive, chapter.scenes.length]);

  return (
    <section aria-labelledby={heading} className={styles.chapter}>
      {number > 1 && <Crossing />}
      <div className={styles.art}>
        <ChapterArt id={chapter.id} />
      </div>
      <div ref={contentRef} className={styles.content} data-lit={consecutive === 0 ? 'none' : consecutive >= chapter.scenes.length ? 'full' : 'partial'}>
        <p className={styles.number}>
          <span>{t('lessons.chapter', { number })}</span>
          {progress.watched > 0 && (
            <span className={styles.progressText}>
              {' · '}
              {t('lessons.chapterProgress', { watched: progress.watched, total: progress.total })}
            </span>
          )}
        </p>
        <h2 id={heading}>{pick(chapter.title)}</h2>
        <p className={styles.description}>{pick(chapter.description)}</p>
        <ol className={styles.scenes}>
          {chapter.scenes.map((scene, index) => {
            const watched = isSceneWatched(pathway, scene.id);
            const isResume = !watched && resumeSceneId === scene.id;
            const statusId = watched || isResume ? `status-${scene.id}` : undefined;
            const knotClass = watched ? styles.knotWatched : isResume ? styles.knotResume : styles.knot;
            return (
              <li key={scene.id}>
                <a href={sceneHref(scene)} data-scene={scene.id} aria-describedby={statusId} data-watched={watched ? 'true' : undefined}>
                  <span className={knotClass} data-knot aria-hidden="true">
                    {watched ? <CheckMark /> : index + 1}
                  </span>
                  <span>{pick(scene.title)}</span>{' '}
                  {chapter.deeper?.includes(scene.id) && <span className={styles.deeper}>{t('lessons.deeper')}</span>}
                </a>
                {watched && (
                  <span id={statusId} className={styles.srOnly}>
                    {t('lessons.watched')}
                  </span>
                )}
                {isResume && (
                  <span id={statusId} className={styles.srOnly}>
                    {t('lessons.resumeHere')}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
        {hasChapterCheck(chapter.id) && (() => {
          const saved = pathway.checks[chapter.id];
          const label = saved
            ? t('lessons.check.entryDone', { score: saved.score, total: saved.total })
            : t('lessons.check.entry');
          return (
            <a
              href={chapterCheckHref(chapter.id)}
              className={styles.checkEntry}
              data-check={chapter.id}
              data-done={saved ? 'true' : undefined}
            >
              <span className={styles.checkNode} aria-hidden="true">
                <span className={styles.checkGlyph}>?</span>
              </span>
              <span>{label}</span>
            </a>
          );
        })()}
        {number === openChapters.length && <FibreEnd />}
      </div>
    </section>
  );
}

/** Renders the whole overview. */
export function Overview() {
  const { t } = useI18n();
  const pathway = usePathway();
  const target = continueTarget(openChapters, pathway);
  const targetScene = (target && lessonScenes.find((scene) => scene.id === target.sceneId)) ?? lessonScenes[0];
  const ctaLabel =
    target?.kind === 'resume' || target?.kind === 'next'
      ? t('lessons.continue')
      : target?.kind === 'complete'
        ? t('lessons.reviewAgain')
        : t('lessons.start');

  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <h1>{t('lessons.title')}</h1>
        <p>{t('lessons.intro')}</p>
        <a
          href={sceneHref(targetScene)}
          className={styles.start}
          onClick={() => {
            if (target?.kind === 'resume') requestResume(target.sceneId);
          }}
        >
          {ctaLabel}
        </a>
        <a href={formatRoute({ tab: 'resources', page: 'glossary' })} className={styles.dictionary}>
          {t('glossary.fromLessons')}
        </a>
        <OnboardingPanel pathway={pathway} />
      </header>
      {openChapters.map((chapter, index) => (
        <ChapterStop
          key={chapter.id}
          chapter={chapter}
          number={index + 1}
          pathway={pathway}
          resumeSceneId={target?.kind === 'resume' ? target.sceneId : null}
        />
      ))}
      <ReviewPanel />
      <PathwayFooter pathway={pathway} />
    </div>
  );
}
