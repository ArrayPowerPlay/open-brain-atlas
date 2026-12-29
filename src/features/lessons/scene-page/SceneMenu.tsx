/**
 * Navigation of a scene: the ways back to the overview and to the brain region that led here, and all scenes grouped by chapter. Beside the picture where there
 * is room, otherwise in a panel behind a button that names the open scene.
 */
import { useEffect, useRef, useState } from 'react';
import { BrainIcon, ChevronIcon, ListIcon } from '../../../components/icons.tsx';
import { openChapters, type ScenePlace } from '../../../data/lessons/index.ts';
import { REGION_NAMES, type RegionId } from '../../../data/regions/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { formatRoute } from '../../../router/routes.ts';
import { sceneHref } from '../sceneHref.ts';
import styles from './SceneMenu.module.css';

interface ChapterGroupsProps {
  place: ScenePlace;
  /** Called when a scene is chosen, also when it is the open one. */
  onChoose: () => void;
}

/**
 * The chapters, one of which is unfolded. That keeps the list short however many scenes there are.
 * Give it `key={chapter.id}`, so that it unfolds the chapter of the open scene.
 */
function ChapterGroups({ place, onChoose }: ChapterGroupsProps) {
  const { t, pick } = useI18n();
  const [unfolded, setUnfolded] = useState<string | null>(place.chapter.id);
  return openChapters.map(({ id, title, scenes, deeper }, index) => (
    <div key={id} className={styles.group}>
      <button
        type="button"
        className={id === place.chapter.id ? styles.currentChapter : styles.chapter}
        aria-label={t('lessons.chapterName', { number: index + 1, chapter: pick(title) })}
        aria-expanded={id === unfolded}
        onClick={() => setUnfolded(id === unfolded ? null : id)}
      >
        <span className={styles.chapterNumber}>{index + 1}</span>
        <span className={styles.chapterTitle}>{pick(title)}</span>
        <ChevronIcon />
      </button>
      <ol hidden={id !== unfolded}>
        {scenes.map((scene, sceneIndex) => (
          <li key={scene.id}>
            <a href={sceneHref(scene)} aria-current={scene.id === place.scene.id ? 'page' : undefined} onClick={onChoose}>
              <span className={styles.number} aria-hidden="true">{sceneIndex + 1}</span>
              <span>
                {pick(scene.title)}
                {deeper?.includes(scene.id) && <small> {t('lessons.deeper')}</small>}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  ));
}

interface SceneMenuProps {
  place: ScenePlace;
  /** The region whose panel led to this scene, if one did. */
  origin?: RegionId;
}

/** Renders the navigation. The panel closes when a scene is chosen, with Escape, and with a press or the focus elsewhere. */
export function SceneMenu({ place, origin }: SceneMenuProps) {
  const { t, pick } = useI18n();
  const { scene, chapter, chapterNumber: number, position } = place;
  const total = chapter.scenes.length;
  const backToRegion = origin && t('lessons.backToRegion', { region: pick(REGION_NAMES[origin].name) });
  /** The scene for which the panel was opened. It is closed again as soon as another scene is shown. */
  const [openedFor, setOpenedFor] = useState<string | null>(null);
  const isOpen = openedFor === scene.id;
  const close = () => setOpenedFor(null);
  const nav = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    // On low screens the open scene may be further down in the panel.
    const current = panel.current?.querySelector<HTMLElement>('[aria-current]');
    if (panel.current && current) panel.current.scrollTop = current.offsetTop - panel.current.clientHeight / 2;
    /** Closes the panel after a press outside of it. */
    const onPointerDown = ({ target }: PointerEvent) => {
      if (!nav.current?.contains(target as Node)) setOpenedFor(null);
    };
    /** Closes the panel and returns to its button, so that the focus is not lost. */
    const onKeyDown = ({ key }: KeyboardEvent) => {
      if (key !== 'Escape') return;
      setOpenedFor(null);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  return (
    <nav
      ref={nav}
      aria-label={t('lessons.sceneList')}
      className={styles.menu}
      onBlur={({ relatedTarget }) => {
        if (relatedTarget && !nav.current?.contains(relatedTarget)) close();
      }}
    >
      <a href={formatRoute({ tab: 'lessons' })} className={styles.overview} title={t('lessons.allChapters')}>
        <ListIcon />
        <span>{t('lessons.allChapters')}</span>
      </a>
      {origin && (
        <a href={formatRoute({ tab: 'brain', region: origin })} className={styles.region} title={backToRegion}>
          <BrainIcon />
          <span>{backToRegion}</span>
        </a>
      )}
      <div className={styles.picker}>
        <button
          ref={button}
          type="button"
          className={styles.toggle}
          aria-expanded={isOpen}
          aria-label={t('lessons.choose', { scene: pick(scene.title), number, position, total })}
          onClick={() => setOpenedFor(isOpen ? null : scene.id)}
        >
          <span className={styles.names}>
            <small>{`${t('lessons.chapter', { number })} · ${position}/${total}`}</small>
            <span>{pick(scene.title)}</span>
          </span>
          <ChevronIcon />
        </button>
        <div ref={panel} className={isOpen ? styles.openPanel : styles.panel}>
          <ChapterGroups key={chapter.id} place={place} onChoose={close} />
        </div>
      </div>
    </nav>
  );
}
