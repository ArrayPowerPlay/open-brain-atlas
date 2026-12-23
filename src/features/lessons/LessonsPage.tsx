/**
 * Neuron tab: a list of animated scenes and the scene that is open.
 */
import { useEffect, useRef, useState } from 'react';
import { ExternalLink } from '../../components/ExternalLink.tsx';
import { NextIcon, PreviousIcon } from '../../components/icons.tsx';
import { usePageTitle } from '../../components/usePageTitle.ts';
import { lessonScenes, type LessonScene } from '../../data/lessons/index.ts';
import { resolveSource } from '../../data/sources.ts';
import { useI18n } from '../../i18n/index.ts';
import { formatRoute } from '../../router/routes.ts';
import { navigate, useRoute } from '../../router/useRoute.ts';
import { MAX_SPEED } from './clock/clock.ts';
import styles from './LessonsPage.module.css';
import { ScenePlayer } from './player/ScenePlayer.tsx';
import { drawings } from './scenes/index.ts';

/** Returns the address of a scene. */
const sceneHref = (scene: LessonScene) => formatRoute({ tab: 'lessons', scene: scene.id });

/** Links to all scenes: a column beside the picture, or a row that scrolls sideways where the screen is small or low. */
function SceneList({ current }: { current: LessonScene }) {
  const { t, pick } = useI18n();
  const currentLink = useRef<HTMLAnchorElement>(null);

  // In a row the current scene may be outside the visible part of the row.
  useEffect(() => {
    const link = currentLink.current;
    const row = link?.closest('ol');
    if (link && row) row.scrollLeft = link.offsetLeft - row.offsetLeft - (row.clientWidth - link.offsetWidth) / 2;
  }, [current]);

  return (
    <nav aria-label={t('lessons.sceneList')}>
      <ol className={styles.list}>
        {lessonScenes.map((scene, index) => (
          <li key={scene.id}>
            <a
              ref={scene === current ? currentLink : undefined}
              href={sceneHref(scene)}
              aria-current={scene === current ? 'page' : undefined}
            >
              <span className={styles.number}>{index + 1}</span>
              {pick(scene.title)}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** What the scene leaves out, and where to read more. */
function SceneNotes({ scene }: { scene: LessonScene }) {
  const { t, pick } = useI18n();
  return (
    <div className={styles.notes}>
      <section>
        <h3>{t('lessons.simplified')}</h3>
        <ul>
          {scene.simplified.map((note) => (
            <li key={note.en}>{pick(note)}</li>
          ))}
        </ul>
      </section>
      <section>
        <h3>{t('lessons.sources')}</h3>
        <ul>
          {scene.sources.map(resolveSource).map(({ title, publisher, url }) => (
            <li key={url}>
              <ExternalLink url={url} title={title} />
              <span className={styles.publisher}>{publisher}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** Links to the scenes before and after this one. */
function Neighbours({ scene }: { scene: LessonScene }) {
  const { t, pick } = useI18n();
  const index = lessonScenes.findIndex(({ id }) => id === scene.id);
  const previous = lessonScenes[index - 1];
  const next = lessonScenes[index + 1];
  return (
    <div className={styles.neighbours}>
      {previous && (
        <a href={sceneHref(previous)}>
          <PreviousIcon />
          <span>
            <small>{t('lessons.previous')}</small> {pick(previous.title)}
          </span>
        </a>
      )}
      {next && (
        <a href={sceneHref(next)} className={styles.next}>
          <span>
            <small>{t('lessons.next')}</small> {pick(next.title)}
          </span>
          <NextIcon />
        </a>
      )}
    </div>
  );
}

/** Renders the page. Opening another scene scrolls up, moves focus to its title and keeps the chosen speed. */
export default function LessonsPage() {
  const { t, pick } = useI18n();
  const route = useRoute();
  const requested = route.tab === 'lessons' ? route.scene : undefined;
  const found = lessonScenes.find(({ id }) => id === requested);
  const scene = found ?? lessonScenes[0];
  const [speed, setSpeed] = useState(MAX_SPEED);
  const heading = useRef<HTMLHeadingElement>(null);
  const shownScene = useRef(scene);
  usePageTitle(requested ? pick(scene.title) : t('lessons.title'));

  useEffect(() => {
    if (requested && !found) navigate({ tab: 'lessons' }, { replace: true });
  }, [requested, found]);

  useEffect(() => {
    if (shownScene.current === scene) return;
    shownScene.current = scene;
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [scene]);

  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <h1>{t('lessons.title')}</h1>
        <p>{t('lessons.intro')}</p>
      </header>
      <SceneList current={scene} />
      <article className={styles.scene}>
        <h2 ref={heading} tabIndex={-1}>
          {pick(scene.title)}
        </h2>
        <ScenePlayer
          key={scene.id}
          scene={scene}
          drawing={drawings[scene.id]}
          initialSpeed={speed}
          onSpeedChange={setSpeed}
        />
        <SceneNotes scene={scene} />
        <Neighbours scene={scene} />
      </article>
    </div>
  );
}
