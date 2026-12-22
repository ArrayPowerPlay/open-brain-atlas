/**
 * Facts & myths tab: a filter by kind and one plain list of entries, in the order of the data.
 */
import { useState } from 'react';
import { ContentPage } from '../../components/ContentPage.tsx';
import { facts, type Fact } from '../../data/facts/index.ts';
import { useI18n } from '../../i18n/index.ts';
import { FactEntry } from './FactEntry.tsx';
import styles from './FactsPage.module.css';

const FILTERS = ['all', 'myth', 'fact'] as const;
type Filter = (typeof FILTERS)[number];

/** Tells whether an entry belongs to the chosen filter. */
const matches = (fact: Fact, filter: Filter) => filter === 'all' || fact.kind === filter;

/** Renders the facts page. */
export default function FactsPage() {
  const { t } = useI18n();
  const [filter, setFilter] = useState<Filter>('all');
  return (
    <ContentPage title={t('facts.title')} intro={t('facts.intro')}>
      <fieldset className={styles.filters}>
        <legend className="visually-hidden">{t('facts.filter')}</legend>
        {FILTERS.map((id) => (
          <label key={id}>
            <input
              type="radio"
              name="facts-filter"
              className="visually-hidden"
              checked={filter === id}
              onChange={() => setFilter(id)}
            />
            <span>{t(`facts.filter.${id}`)}</span>{' '}
            <span className={styles.count}>{facts.filter((fact) => matches(fact, id)).length}</span>
          </label>
        ))}
      </fieldset>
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
