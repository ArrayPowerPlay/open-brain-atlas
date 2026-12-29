/**
 * One open scene: where it stands among the others, its player, its article, its notes, and the ways to its neighbours.
 */
import { useEffect, useState } from 'react';
import { ExternalLink } from '../../../components/ExternalLink.tsx';
import { BrainIcon, NextIcon, PreviousIcon } from '../../../components/icons.tsx';
import type { LessonScene, ScenePlace } from '../../../data/lessons/index.ts';
import { hasChapterCheck } from '../../../data/lessons/questions/index.ts';
import { isRegionId, REGION_NAMES, type RegionId } from '../../../data/regions/index.ts';
import { resolveSource } from '../../../data/sources.ts';
import { useI18n } from '../../../i18n/index.ts';
import { formatRoute, parseRoute } from '../../../router/routes.ts';
import { cameFrom, recall } from '../../../router/visits.ts';
import { ArticleSection } from '../article/ArticleSection.tsx';
import { clearRequestedStart, requestedStart } from '../pathway/pathwayState.ts';
import { SCENE_MEMORY, ScenePlayer, type SceneMoment } from '../player/ScenePlayer.tsx';
import { chapterCheckHref, sceneHref } from '../sceneHref.ts';
import { drawings } from '../scenes/index.ts';
import { SceneMenu } from './SceneMenu.tsx';
import styles from './ScenePage.module.css';

/** What the scene leaves out, and where to read more. */
function SceneNotes({ scene }: { scene: LessonScene }) {
  const { t, pick } = useI18n();
  return (
    <div className={styles.notes}>
      <section>
        <h2>{t('lessons.simplified')}</h2>
        <ul>
          {scene.simplified.map((note) => (
            <li key={note.en}>{pick(note)}</li>
          ))}
        </ul>
      </section>
      <section>
        <h2>{t('lessons.sources')}</h2>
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

type Neighbours = Pick<ScenePlace, 'previous' | 'next'>;

/** Two arrows that are in sight without scrolling. Without a previous scene its place stays empty, so "next" never moves. */
function Arrows({ previous, next }: Neighbours) {
  const { t, pick } = useI18n();
  return (
    <div className={styles.arrows}>
      {previous && (
        <a href={sceneHref(previous)} aria-label={t('lessons.goPrevious', { scene: pick(previous.title) })} title={pick(previous.title)}>
          <PreviousIcon />
        </a>
      )}
      {next && (
        <a href={sceneHref(next)} aria-label={t('lessons.goNext', { scene: pick(next.title) })} title={pick(next.title)} className={styles.onwards}>
          <NextIcon />
        </a>
      )}
    </div>
  );
}

/** Links with the names of the scenes before and after this one, for whoever has read to the end. */
function NeighbourLinks({ previous, next }: Neighbours) {
  const { t, pick } = useI18n();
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

/** Returns the region whose panel led the visitor to this page, or undefined if they came another way. */
function readOrigin(): RegionId | undefined {
  const route = parseRoute(cameFrom() ?? '');
  return route?.tab === 'brain' && isRegionId(route.region) ? route.region : undefined;
}

interface RegionReturnProps {
  region: RegionId;
  /** Where it stands: right below the picture, on phones only, or at the end for whoever has read that far. */
  at: 'picture' | 'end';
}

/** The way back to the region on the 3D brain. On wider screens the menu has one as well, see SceneMenu. */
function RegionReturn({ region, at }: RegionReturnProps) {
  const { t, pick } = useI18n();
  return (
    <a href={formatRoute({ tab: 'brain', region })} className={at === 'picture' ? styles.belowPicture : styles.regionReturn}>
      <BrainIcon />
      {t('lessons.backToRegion', { region: pick(REGION_NAMES[region].name) })}
    </a>
  );
}

interface ScenePageProps {
  place: ScenePlace;
  /** Speed to start with, unless the visitor returns to the scene: then it has the speed and the moment at which they left it. */
  speed: number;
  onSpeedChange: (speed: number) => void;
}

/** Renders the scene. Its title takes the focus when the visitor comes from another page, see LessonsPage. */
export function ScenePage({ place, speed, onSpeedChange }: ScenePageProps) {
  const { t, pick } = useI18n();
  const { scene, chapter, chapterNumber, position, previous, next } = place;
  const [origin] = useState(readOrigin);
  const [left] = useState(() => recall<SceneMoment>(SCENE_MEMORY));
  const [initialTime] = useState(() => left?.time ?? requestedStart(scene.id));
  useEffect(clearRequestedStart, []);
  useEffect(() => {
    // The scenes after this one go on at its speed.
    if (left) onSpeedChange(left.speed);
  }, [left, onSpeedChange]);
  return (
    <div className={styles.page}>
      <SceneMenu place={place} origin={origin} />
      <Arrows previous={previous} next={next} />
      <article className={styles.scene}>
        <header>
          <h1 tabIndex={-1}>{pick(scene.title)}</h1>
          <p>
            {t('lessons.place', { number: chapterNumber, chapter: pick(chapter.title), position, total: chapter.scenes.length })}
          </p>
        </header>
        <ScenePlayer
          key={scene.id}
          scene={scene}
          drawing={drawings[scene.id]}
          initialSpeed={left?.speed ?? speed}
          initialTime={initialTime}
          isPaused={left?.isPaused}
          onSpeedChange={onSpeedChange}
        />
        {origin && <RegionReturn region={origin} at="picture" />}
        <ArticleSection scene={scene} />
        <SceneNotes scene={scene} />
        {position === chapter.scenes.length && hasChapterCheck(chapter.id) && (
          <section className={styles.checkInvite} aria-label={t('lessons.check.inviteTitle', { number: chapterNumber })}>
            <div>
              <h2>{t('lessons.check.inviteTitle', { number: chapterNumber })}</h2>
              <p>{t('lessons.check.inviteText')}</p>
            </div>
            <a href={chapterCheckHref(chapter.id)} className={styles.checkInviteButton}>
              {t('lessons.check.inviteButton')}
              <NextIcon />
            </a>
          </section>
        )}
        {origin && <RegionReturn region={origin} at="end" />}
        <NeighbourLinks previous={previous} next={next} />
      </article>
    </div>
  );
}
