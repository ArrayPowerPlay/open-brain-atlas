/**
 * History tab: how people came to understand the brain, as a timeline with two filters and quick jumps to an era.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ContentPage } from '../../components/ContentPage.tsx';
import { FilterChips } from '../../components/FilterChips.tsx';
import { Select } from '../../components/Select.tsx';
import { getHistoryEvent, HISTORY_ERAS, HISTORY_VERDICTS, historyEvents, type HistoryEvent } from '../../data/history/index.ts';
import { useI18n } from '../../i18n/index.ts';
import { formatRoute } from '../../router/routes.ts';
import { leaveUnknownAddress } from '../../router/unknownAddress.ts';
import { navigate, useRoute } from '../../router/useRoute.ts';
import { useVisitState } from '../../router/visits.ts';
import { EraNav } from './EraNav.tsx';
import { groupByEra, isFiltered, matches, NO_FILTERS, type Filters } from './filterEvents.ts';
import styles from './HistoryPage.module.css';
import { PictureDialog } from './PictureDialog.tsx';
import { bringIntoView } from '../../lib/bringIntoView.ts';
import { Timeline } from './Timeline.tsx';
import { VERDICT_ICONS } from './verdicts.tsx';

/** What the address asks for, and what follows from it. */
interface Place {
  /** Event in the address when it was last looked at. */
  requested: string | undefined;
  /** Event that the visitor opened here last. Its address must not move the page. */
  openedHere: string | undefined;
  /** Event that a link led to. A new object for each arrival. */
  arrival: { id: string } | undefined;
}

/**
 * Renders the page. The address names the event that was opened last, so it can be shared, and coming back from a
 * region or lesson leads to the same place. An event that a link leads to is opened and brought into view.
 */
export default function HistoryPage() {
  const { t, pick } = useI18n();
  const route = useRoute();
  const requested = route.tab === 'history' ? route.event : undefined;
  const [filters, setFilters] = useVisitState<Filters>('filters', NO_FILTERS);
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const [place, setPlace] = useState<Place>({ requested: undefined, openedHere: undefined, arrival: undefined });
  const [era, setEra] = useState<string>(HISTORY_ERAS[0].id);
  const [enlarged, setEnlarged] = useState<HistoryEvent | null>(null);
  const eraFilter = useRef<HTMLDivElement>(null);

  // The address changed: open what it names, while rendering, so that the page never shows anything else first.
  if (requested !== place.requested) {
    const event = requested ? getHistoryEvent(requested) : undefined;
    if (!event || event.id === place.openedHere) setPlace({ ...place, requested });
    else {
      setPlace({ requested, openedHere: undefined, arrival: { id: event.id } });
      setOpen(new Set([...open, event.id]));
      if (!matches(event, filters)) setFilters(NO_FILTERS);
    }
  }

  useEffect(() => {
    if (requested && !getHistoryEvent(requested)) leaveUnknownAddress({ tab: 'history' });
  }, [requested]);

  const { arrival } = place;
  useEffect(() => {
    if (arrival) return bringIntoView(`event-${arrival.id}`);
  }, [arrival]);

  /** Opens or closes an event. It never changes, so that only the event itself is rendered again. */
  const toggle = useCallback((id: string, isOpening: boolean) => {
    setOpen((before) => new Set(isOpening ? [...before, id] : [...before].filter((other) => other !== id)));
    if (isOpening) {
      setPlace((before) => ({ ...before, openedHere: id }));
      navigate({ tab: 'history', event: id }, { replace: true });
    } else if (window.location.hash === formatRoute({ tab: 'history', event: id })) {
      navigate({ tab: 'history' }, { replace: true });
    }
  }, []);

  /** Scrolls to an era. The focus moves along, so that the keyboard continues there. */
  function jump(id: string) {
    const heading = document.getElementById(`era-${id}`);
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /** Shows everything again. The button disappears, so the focus moves to the era filter. */
  function clear() {
    setFilters(NO_FILTERS);
    eraFilter.current?.querySelector('select')?.focus();
  }

  const groups = useMemo(() => groupByEra(historyEvents.filter((event) => matches(event, filters))), [filters]);
  const total = historyEvents.length;
  const count = groups.reduce((sum, { events }) => sum + events.length, 0);
  const verdicts = [{ id: 'all' as const, label: t('history.verdict.all') }, ...HISTORY_VERDICTS.map(({ id, label }) => ({ id, label: pick(label) }))];

  return (
    <ContentPage title={t('history.title')} intro={t('history.intro')}>
      <div className={styles.filters}>
        <FilterChips
          legend={t('history.verdict')}
          name="history-verdict"
          options={verdicts.map(({ id, label }) => ({
            id,
            label,
            count: historyEvents.filter((event) => matches(event, { ...filters, verdict: id })).length,
            icon: id === 'all' ? undefined : VERDICT_ICONS[id],
          }))}
          value={filters.verdict}
          onChange={(verdict) => setFilters({ ...filters, verdict })}
        />
        <div ref={eraFilter}>
          <Select
            label={t('history.era')}
            value={filters.era}
            onChange={(event) => setFilters({ ...filters, era: event.target.value as Filters['era'] })}
          >
            <option value="all">{t('history.era.all')}</option>
            {HISTORY_ERAS.map(({ id, label }) => (
              <option key={id} value={id}>
                {pick(label)}
              </option>
            ))}
          </Select>
        </div>
        <div className={styles.status}>
          <p aria-live="polite">
            {isFiltered(filters) ? t('history.count.some', { count, total }) : t('history.count.all', { total })}
          </p>
          {isFiltered(filters) && (
            <button type="button" className={styles.clear} onClick={clear}>
              {t('history.clear')}
            </button>
          )}
        </div>
      </div>
      {count === 0 ? (
        <div className={styles.none}>
          <p>{t('history.none')}</p>
          <p>{t('history.none.hint')}</p>
        </div>
      ) : (
        <div className={styles.columns}>
          <EraNav groups={groups} current={era} onJump={jump} />
          <Timeline groups={groups} open={open} onToggle={toggle} onEnlarge={setEnlarged} onEra={setEra} />
        </div>
      )}
      {enlarged?.image.kind === 'picture' && (
        <PictureDialog image={enlarged.image} name={pick(enlarged.name)} onClose={() => setEnlarged(null)} />
      )}
    </ContentPage>
  );
}
