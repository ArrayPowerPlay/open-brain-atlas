/**
 * The picture of a scene. It is the only part of the page that is drawn again on every frame.
 */
import { useId, useSyncExternalStore } from 'react';
import type { LessonScene } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import type { Clock } from '../clock/clock.ts';
import { useClockValue } from '../clock/useClockValue.ts';
import type { SceneDrawing } from '../scenes/types.ts';
import styles from './Stage.module.css';

/**
 * On these screens the picture uses its compact layout, whose words are larger compared with the whole. Besides phones
 * that includes medium-sized low windows and phones held sideways, where the explanation stands beside the picture
 * (see ScenePlayer.module.css).
 */
const COMPACT_QUERY = '(width < 56rem), (width < 72rem) and (height < 54rem), (height <= 500px)';

/** Subscribes to changes of the screen size around the limits. */
function subscribe(onChange: () => void) {
  const query = window.matchMedia(COMPACT_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

/** Returns whether the screen needs the compact layout. */
const isCompact = () => window.matchMedia(COMPACT_QUERY).matches;

/** Draws the scene at the clock's current time. */
function Picture({ clock, drawing }: { clock: Clock; drawing: SceneDrawing }) {
  const compact = useSyncExternalStore(subscribe, isCompact);
  const time = useClockValue(clock, (current) => current.getTime());
  const { width, height } = compact ? drawing.compactSize : drawing.wideSize;
  return (
    <svg className={styles.picture} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <drawing.Scene time={time} compact={compact} />
    </svg>
  );
}

interface StageProps {
  clock: Clock;
  scene: LessonScene;
  drawing: SceneDrawing;
}

/**
 * Renders the picture as one large button that plays or pauses, like most video players. Being a real
 * button, it reacts to a click, a tap, Space and Enter by itself.
 */
export function Stage({ clock, scene, drawing }: StageProps) {
  const { t, pick } = useI18n();
  const playing = useClockValue(clock, (current) => current.isPlaying());
  const description = useId();
  const name = { scene: pick(scene.title) };
  return (
    <>
      <button
        type="button"
        className={styles.stage}
        aria-label={playing ? t('lessons.stage.pause', name) : t('lessons.stage.play', name)}
        aria-describedby={description}
        onClick={() => (playing ? clock.pause() : clock.play())}
      >
        <Picture clock={clock} drawing={drawing} />
      </button>
      <p id={description} className="visually-hidden">
        {pick(scene.description)}
      </p>
    </>
  );
}
