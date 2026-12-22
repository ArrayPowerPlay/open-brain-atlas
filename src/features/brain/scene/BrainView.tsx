/**
 * The 3D brain, ready to place in any page: loads Three.js on demand, explains itself when the browser cannot
 * draw 3D or the download fails, and otherwise shows BrainCanvas.
 */
import { lazy, Suspense } from 'react';
import { ErrorBoundary } from '../../../components/ErrorBoundary.tsx';
import { Loading } from '../../../components/Loading.tsx';
import { useI18n } from '../../../i18n/index.ts';
import type { BrainCanvasProps } from './BrainCanvas.tsx';
import styles from './BrainView.module.css';
import { supportsWebGL } from './webgl.ts';

export type { BrainCanvasHandle, BrainMarker } from './BrainCanvas.tsx';

const BrainCanvas = lazy(() => import('./BrainCanvas.tsx'));

/** Renders the brain over the whole parent, which must be positioned and have a size. */
export function BrainView(props: BrainCanvasProps) {
  const { t } = useI18n();
  if (!supportsWebGL()) {
    return (
      <div className={styles.notice} role="note">
        <h2>{t('brain.noWebGL.title')}</h2>
        <p>{t('brain.noWebGL.text')}</p>
      </div>
    );
  }
  return (
    <ErrorBoundary>
      <Suspense fallback={<Loading message={t('brain.loading')} />}>
        <BrainCanvas {...props} />
      </Suspense>
    </ErrorBoundary>
  );
}
