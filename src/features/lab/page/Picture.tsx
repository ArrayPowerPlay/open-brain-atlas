/**
 * The picture of an experiment: in 3D where the browser can show it, otherwise as a flat drawing.
 */
import { Suspense, useEffect, useState, useSyncExternalStore } from 'react';
import { ErrorBoundary } from '../../../components/ErrorBoundary.tsx';
import { Loading } from '../../../components/Loading.tsx';
import { useI18n } from '../../../i18n/index.ts';
import { supportsWebGL } from '../../brain/scene/webgl.ts';
import type { Clock } from '../../lessons/clock/clock.ts';
import type { HandsOn, RunningView } from '../view.tsx';
import styles from './ExperimentPage.module.css';

/** On these screens the picture is small and uses its narrow layout. */
const COMPACT_QUERY = '(width < 44rem), (height <= 500px)';

/** Subscribes to changes of the screen size around the limits. */
function subscribe(onChange: () => void) {
  const query = window.matchMedia(COMPACT_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

/** Returns whether the screen needs the narrow layout. */
const isCompact = () => window.matchMedia(COMPACT_QUERY).matches;

interface PictureProps extends HandsOn {
  view: RunningView;
  clock: Clock;
  /** Called once the picture can be seen. Must be stable. */
  onReady: () => void;
}

/** Renders the flat drawing with a word about why it is there. */
function FlatPicture({ view, clock, compact, onReady, settings, onChange }: PictureProps & { compact: boolean }) {
  const { t } = useI18n();
  useEffect(onReady, [onReady]);
  return (
    <>
      {view.renderFlat({ clock, compact, settings, onChange })}
      <p className={styles.flatNote}>{t('lab.flat')}</p>
    </>
  );
}

/** Renders the picture. */
export function Picture({ view, clock, onReady, settings, onChange }: PictureProps) {
  const { t } = useI18n();
  const compact = useSyncExternalStore(subscribe, isCompact);
  const [failed, setFailed] = useState(false);
  const flat = failed || !supportsWebGL();
  return (
    <div className={`${styles.picture} ${flat ? styles.flat : ''}`}>
      {flat ? (
        <FlatPicture view={view} clock={clock} compact={compact} onReady={onReady} settings={settings} onChange={onChange} />
      ) : (
        <ErrorBoundary onFail={() => setFailed(true)}>
          <Suspense fallback={<div className={styles.loading}><Loading message={t('lab.loading')} /></div>}>
            {view.renderStage({ clock, compact, onReady, settings, onChange })}
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
}
