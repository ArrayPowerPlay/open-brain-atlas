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

export type { BrainCanvasHandle, BrainMarker, HomeView } from './BrainCanvas.tsx';

const BrainCanvas = lazy(() => import('./BrainCanvas.tsx'));

interface BrainViewProps extends BrainCanvasProps {
  /** Added to the message when the model cannot be loaded: what still works on this page. */
  failureHint?: string;
  /** Called when the model cannot be loaded or drawn, so that the page can hide its controls. */
  onFail?: () => void;
}

/** Renders the brain over the whole parent, which must be positioned and have a size. */
export function BrainView({ failureHint, onFail, ...props }: BrainViewProps) {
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
    <ErrorBoundary
      onFail={onFail}
      message={
        <>
          <h2>{t('brain.loadError.title')}</h2>
          <p>
            {t('brain.loadError.text')} {failureHint}
          </p>
        </>
      }
    >
      <Suspense fallback={<Loading message={t('brain.loading')} />}>
        <BrainCanvas {...props} />
      </Suspense>
    </ErrorBoundary>
  );
}
