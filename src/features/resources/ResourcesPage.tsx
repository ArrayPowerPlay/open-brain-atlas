/**
 * Resources tab: links for beginners, grouped by topic and ordered from easy to deep, with three filters
 * that work together.
 */
import { useRef } from 'react';
import { ContentPage } from '../../components/ContentPage.tsx';
import { Select } from '../../components/Select.tsx';
import { RESOURCE_LEVELS, RESOURCE_TOPICS, RESOURCE_TYPES, resources } from '../../data/resources/index.ts';
import { useI18n } from '../../i18n/index.ts';
import { useVisitState } from '../../router/visits.ts';
import { groupByTopic, isFiltered, matches, NO_FILTERS, type Filters } from './filterResources.ts';
import { ResourceEntry } from './ResourceEntry.tsx';
import { ResourceSections } from './ResourceSections.tsx';
import styles from './ResourcesPage.module.css';

/** Every filter with its choices, in display order. */
const FIELDS = [
  { name: 'topic', options: RESOURCE_TOPICS },
  { name: 'type', options: RESOURCE_TYPES },
  { name: 'level', options: RESOURCE_LEVELS },
] as const;

/** Renders the resources page. */
export default function ResourcesPage() {
  const { t, pick } = useI18n();
  const [filters, setFilters] = useVisitState<Filters>('filters', NO_FILTERS);
  const filterRow = useRef<HTMLDivElement>(null);
  const shown = resources.filter((resource) => matches(resource, filters));
  const total = resources.length;

  /** Shows everything again. The button disappears, so the focus moves to the first filter. */
  function clear() {
    setFilters(NO_FILTERS);
    filterRow.current?.querySelector('select')?.focus();
  }

  return (
    <ContentPage title={t('resources.title')} intro={t('resources.intro')} sections={<ResourceSections current="reading" />}>
      <div ref={filterRow} role="group" aria-label={t('resources.filters')} className={styles.filters}>
        {FIELDS.map(({ name, options }) => (
          <Select
            key={name}
            label={t(`resources.${name}`)}
            value={filters[name]}
            onChange={(event) => setFilters({ ...filters, [name]: event.target.value })}
          >
            <option value="">{t(`resources.${name}.all`)}</option>
            {options.map(({ id, label }) => (
              <option key={id} value={id}>
                {pick(label)}
              </option>
            ))}
          </Select>
        ))}
      </div>
      <div className={styles.status}>
        <p aria-live="polite">
          {isFiltered(filters)
            ? t('resources.count.some', { count: shown.length, total })
            : t('resources.count.all', { total })}
        </p>
        {isFiltered(filters) && (
          <button type="button" className={styles.clear} onClick={clear}>
            {t('resources.clear')}
          </button>
        )}
      </div>
      {shown.length === 0 && (
        <div className={styles.none}>
          <p>{t('resources.none')}</p>
          <p>{t('resources.none.hint')}</p>
        </div>
      )}
      {groupByTopic(shown).map(({ topic, items }) => (
        <section key={topic.id} aria-labelledby={`topic-${topic.id}`} className={styles.topic}>
          <h2 id={`topic-${topic.id}`}>{pick(topic.label)}</h2>
          <ul>
            {items.map((resource) => (
              <li key={resource.id}>
                <ResourceEntry resource={resource} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </ContentPage>
  );
}
