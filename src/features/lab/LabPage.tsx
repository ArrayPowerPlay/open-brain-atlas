/**
 * Lab tab: a row to choose an experiment, and the experiment in the address.
 */
import { useEffect, useRef } from 'react';
import { usePageTitle } from '../../components/usePageTitle.ts';
import { experiments, getExperiment } from '../../data/lab/index.ts';
import { useI18n } from '../../i18n/index.ts';
import { formatRoute } from '../../router/routes.ts';
import { leaveUnknownAddress } from '../../router/unknownAddress.ts';
import { useRoute } from '../../router/useRoute.ts';
import { startAtTop } from '../../router/visits.ts';
import styles from './LabPage.module.css';
import { ExperimentPage } from './page/ExperimentPage.tsx';

/** Renders the page. Without an experiment in the address, the first one is open. An unknown one is replaced by that. */
export default function LabPage() {
  const { t, pick, language } = useI18n();
  const route = useRoute();
  const requested = route.tab === 'lab' ? route.experiment : undefined;
  const found = getExperiment(requested);
  const experiment = found ?? experiments[0];
  const { id } = experiment;
  const page = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLElement>(null);
  const previous = useRef(id);
  usePageTitle(requested && found ? pick(experiment.title) : t('lab.title'));

  useEffect(() => {
    if (requested && !found) leaveUnknownAddress({ tab: 'lab' });
  }, [requested, found]);

  // On phones the row may be wider than the screen. Only the row itself is moved, never the page.
  useEffect(() => {
    const chosen = row.current?.querySelector<HTMLElement>('[aria-current]');
    if (row.current && chosen) row.current.scrollLeft = chosen.offsetLeft - (row.current.clientWidth - chosen.offsetWidth) / 2;
  }, [id, language]);

  useEffect(() => {
    if (previous.current === id) return;
    previous.current = id;
    startAtTop();
    page.current?.querySelector('h1')?.focus({ preventScroll: true });
  }, [id]);

  return (
    <div ref={page} className={styles.page}>
      <nav ref={row} className={styles.choices} aria-label={t('lab.choose')}>
        {experiments.map((item) => (
          <a key={item.id} href={formatRoute({ tab: 'lab', experiment: item.id })} aria-current={item.id === id ? 'page' : undefined}>
            {pick(item.title)}
          </a>
        ))}
      </nav>
      <ExperimentPage key={id} experiment={experiment} query={route.tab === 'lab' ? route.settings : undefined} />
    </div>
  );
}
