/**
 * Facts & myths tab: a filter by kind and one plain list of entries, in the order of the data.
 */
import { ContentPage } from '../../components/ContentPage.tsx';
import { FilterChips } from '../../components/FilterChips.tsx';
import { facts, type Fact } from '../../data/facts/index.ts';
import { useI18n } from '../../i18n/index.ts';
import { useVisitState } from '../../router/visits.ts';
import { FactEntry } from './FactEntry.tsx';
import styles from './FactsPage.module.css';

const FILTERS = ['all', 'myth', 'fact'] as const;
type Filter = (typeof FILTERS)[number];

/** Tells whether an entry belongs to the chosen filter. */
const matches = (fact: Fact, filter: Filter) => filter === 'all' || fact.kind === filter;

/** Renders the facts page. */
export default function FactsPage() {
  const { t } = useI18n();
  const [filter, setFilter] = useVisitState<Filter>('filter', 'all');
  return (
    <ContentPage title={t('facts.title')} intro={t('facts.intro')}>
      <div className={styles.filters}>
        <FilterChips
          legend={t('facts.filter')}
          name="facts-filter"
          options={FILTERS.map((id) => ({
            id,
            label: t(`facts.filter.${id}`),
            count: facts.filter((fact) => matches(fact, id)).length,
          }))}
          value={filter}
          onChange={setFilter}
        />
      </div>
      <ul className={styles.entries}>
        {facts
          .filter((fact) => matches(fact, filter))
          .map((fact) => (
            <li key={fact.id}>
              <FactEntry fact={fact} />
            </li>
          ))}
      </ul>
    </ContentPage>
  );
}
