/**
 * 3D brain tab, the home page. This small shell ships with the first download, so that the page has
 * its title and layout at once, while Three.js and the scene load on demand.
 */
import { lazy, Suspense } from 'react';
import { ErrorBoundary } from '../../components/ErrorBoundary.tsx';
import { Loading } from '../../components/Loading.tsx';
import { usePageTitle } from '../../components/usePageTitle.ts';
import { useI18n } from '../../i18n/index.ts';
import styles from './BrainPage.module.css';

const BrainScene = lazy(() => import('./BrainScene.tsx'));

/** Renders the 3D scene over the whole area between the navigation bars. */
export function BrainPage() {
  const { t } = useI18n();
  usePageTitle(t('nav.brain'));
  return (
    <div className={styles.stage}>
      <h1 className="visually-hidden">Open Brain Atlas</h1>
      <ErrorBoundary>
        <Suspense fallback={<Loading message={t('brain.loading')} />}>
          <BrainScene />
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}
