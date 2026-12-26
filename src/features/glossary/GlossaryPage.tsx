/**
 * The brain dictionary: every difficult word of the site on one page, to search and to browse by group. It is a part of the
 * resources tab, and every word has an address of its own.
 */
import { useEffect, useRef, useState } from 'react';
import { ContentPage } from '../../components/ContentPage.tsx';
import { SearchIcon } from '../../components/icons.tsx';
import { Select } from '../../components/Select.tsx';
import { GLOSSARY_GROUPS, TERMS, type GlossaryGroupId } from '../../data/glossary/index.ts';
import { useI18n } from '../../i18n/index.ts';
import { bringIntoView } from '../../lib/bringIntoView.ts';
import { formatRoute } from '../../router/routes.ts';
import { leaveUnknownAddress } from '../../router/unknownAddress.ts';
import { useRoute } from '../../router/useRoute.ts';
import { useVisitState } from '../../router/visits.ts';
import { RegionName } from '../brain/panel/RegionName.tsx';
import { searchRegions } from '../brain/search/searchRegions.ts';
import { ResourceSections } from '../resources/ResourceSections.tsx';
import { findTerms, groupTerms } from './dictionary.ts';
import { GlossaryEntry } from './GlossaryEntry.tsx';
import styles from './GlossaryPage.module.css';

/** Most regions offered when the dictionary has no word for a search. */
const MAX_REGIONS = 3;

/** Says that no word fits, and leads to the 3D brain if the visitor has typed the name of a region. */
function NothingFound({ query, inGroup }: { query: string; inGroup: boolean }) {
  const { t } = useI18n();
  const regions = inGroup ? [] : searchRegions(query).slice(0, MAX_REGIONS);
  return (
    <div className={styles.none}>
      <p>{t(inGroup ? 'glossary.none.group' : 'glossary.none', { query })}</p>
      {regions.length === 0 ? (
        <p>{t('glossary.none.hint')}</p>
      ) : (
        <>
          <p>{t('glossary.none.region')}</p>
          <ul>
            {regions.map((region) => (
              <li key={region}>
                <a href={formatRoute({ tab: 'brain', region })}>
                  <RegionName id={region} />
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/** Renders the page. The word in the address is brought into view and marked; an unknown one is taken out of the address. */
export default function GlossaryPage() {
  const { t, pick, language } = useI18n();
  const route = useRoute();
  const requested = route.tab === 'resources' ? route.term : undefined;
  const current = TERMS.find(({ id }) => id === requested);
  const [query, setQuery] = useVisitState('query', '');
  const [group, setGroup] = useVisitState<GlossaryGroupId | ''>('group', '');
  const [seen, setSeen] = useState<string>();
  const box = useRef<HTMLInputElement>(null);

  const shown = findTerms(query).filter((term) => !group || term.group === group);
  const isFiltered = query.trim() !== '' || group !== '';

  // The address changed: a word that the search hides must come back, while rendering, so that it is there to scroll to.
  if (requested !== seen) {
    setSeen(requested);
    if (current && !shown.includes(current)) {
      setQuery('');
      setGroup('');
    }
  }

  useEffect(() => {
    if (requested && !current) leaveUnknownAddress({ tab: 'resources', page: 'glossary' });
  }, [requested, current]);

  useEffect(() => {
    if (current) return bringIntoView(`term-${current.id}`);
  }, [current]);

  /** Shows everything again. The button disappears, so the focus moves to the search box. */
  function clear() {
    setQuery('');
    setGroup('');
    box.current?.focus();
  }

  return (
    <ContentPage title={t('glossary.title')} intro={t('glossary.intro')} sections={<ResourceSections current="glossary" />}>
      <div role="search" aria-label={t('glossary.filters')} className={styles.filters}>
        <label className={styles.search}>
          <span>{t('glossary.search')}</span>
          <span className={styles.box}>
            <SearchIcon />
            <input
              ref={box}
              type="search"
              placeholder={t('glossary.search.placeholder')}
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </span>
        </label>
        <Select label={t('glossary.group')} value={group} onChange={(event) => setGroup(event.target.value as GlossaryGroupId | '')}>
          <option value="">{t('glossary.group.all')}</option>
          {GLOSSARY_GROUPS.map(({ id, label }) => (
            <option key={id} value={id}>
              {pick(label)}
            </option>
          ))}
        </Select>
      </div>
      <div className={styles.status}>
        <p aria-live="polite">
          {isFiltered ? t('glossary.count.some', { count: shown.length, total: TERMS.length }) : t('glossary.count.all', { total: TERMS.length })}
        </p>
        {isFiltered && (
          <button type="button" className={styles.clear} onClick={clear}>
            {t('glossary.clear')}
          </button>
        )}
      </div>
      {shown.length === 0 && <NothingFound query={query.trim()} inGroup={group !== ''} />}
      {groupTerms(shown, language, query).map(({ group: { id, label }, terms }) => (
        <section key={id} aria-labelledby={`group-${id}`} className={styles.group}>
          <h2 id={`group-${id}`}>{pick(label)}</h2>
          <ul>
            {terms.map((term) => (
              <li key={term.id}>
                <GlossaryEntry term={term} isCurrent={term === current} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </ContentPage>
  );
}
