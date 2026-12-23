/**
 * Overview of the lessons: a nerve fibre leaves the first neuron and runs down the page, past every scene of every
 * chapter. The knots on it are the scenes.
 */
import { lessonScenes, openChapters, type Chapter, type ChapterId } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { sceneHref } from '../sceneHref.ts';
import { ChapterArt } from './ChapterArt.tsx';
import { Crossing, FibreEnd } from './Fibre.tsx';
import styles from './Overview.module.css';

/** One stop of the journey: picture, name, description and the links to the scenes. */
function ChapterStop({ chapter, number }: { chapter: Chapter<ChapterId>; number: number }) {
  const { t, pick } = useI18n();
  const heading = `chapter-${chapter.id}`;
  return (
    <section aria-labelledby={heading} className={styles.chapter}>
      {number > 1 && <Crossing />}
      <div className={styles.art}>
        <ChapterArt id={chapter.id} />
      </div>
      <div className={styles.content}>
        <p className={styles.number}>{t('lessons.chapter', { number })}</p>
        <h2 id={heading}>{pick(chapter.title)}</h2>
        <p className={styles.description}>{pick(chapter.description)}</p>
        <ol className={styles.scenes}>
          {chapter.scenes.map((scene, index) => (
            <li key={scene.id}>
              <a href={sceneHref(scene)} data-scene={scene.id}>
                <span className={styles.knot} aria-hidden="true">
                  {index + 1}
                </span>
                <span>{pick(scene.title)}</span>{' '}
                {chapter.deeper?.includes(scene.id) && <span className={styles.deeper}>{t('lessons.deeper')}</span>}
              </a>
            </li>
          ))}
        </ol>
        {number === openChapters.length && <FibreEnd />}
      </div>
    </section>
  );
}

/** Renders the whole overview. */
export function Overview() {
  const { t } = useI18n();
  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <h1>{t('lessons.title')}</h1>
        <p>{t('lessons.intro')}</p>
        <a href={sceneHref(lessonScenes[0])} className={styles.start}>
          {t('lessons.start')}
        </a>
      </header>
      {openChapters.map((chapter, index) => (
        <ChapterStop key={chapter.id} chapter={chapter} number={index + 1} />
      ))}
    </div>
  );
}
