/**
 * The part of the information panel behind "Learn more": basics, model note, further reading and sources.
 */
import { lazy, Suspense, type ReactNode } from 'react';
import { ErrorBoundary } from '../../../components/ErrorBoundary.tsx';
import { Loading } from '../../../components/Loading.tsx';
import type { RegionContent } from '../../../data/regions/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import styles from './RegionPanel.module.css';
import type { PanelTexts } from './wordPlaces.ts';

/** Downloads the reading list and the sources. */
export const loadReadings = () => import('./Readings.tsx');
const Readings = lazy(loadReadings);

interface LearnMoreProps {
  content: RegionContent;
  texts: PanelTexts<ReactNode>;
}

/** Renders the extra content of one region. */
export function LearnMore({ content, texts }: LearnMoreProps) {
  const { t } = useI18n();
  return (
    <>
      <section>
        <h3>{t('brain.panel.basics')}</h3>
        {texts.basics.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </section>
      {texts.note && (
        <section className={styles.note}>
          <h3>{t('brain.panel.note')}</h3>
          <p>{texts.note}</p>
        </section>
      )}
      <ErrorBoundary>
        <Suspense fallback={<Loading message={t('brain.panel.loading')} />}>
          <Readings content={content} />
        </Suspense>
      </ErrorBoundary>
    </>
  );
}
