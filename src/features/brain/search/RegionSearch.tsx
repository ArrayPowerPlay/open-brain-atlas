/**
 * Search box with suggestions, following the ARIA combobox pattern: focus stays in the box while the arrow
 * keys move through the results.
 */
import { useId, useState, type KeyboardEvent } from 'react';
import { SearchIcon } from '../../../components/icons.tsx';
import type { RegionId } from '../../../data/regions/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { RegionName } from '../panel/RegionName.tsx';
import styles from './RegionSearch.module.css';
import { searchRegions } from './searchRegions.ts';

/** Most results shown at once. */
const MAX_RESULTS = 7;

/** Renders the box. Choosing a result calls `onSelect` and empties the box. */
export function RegionSearch({ onSelect }: { onSelect: (id: RegionId) => void }) {
  const { t } = useI18n();
  const listId = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const results = searchRegions(query).slice(0, MAX_RESULTS);
  const showList = open && results.length > 0;
  const showNone = open && query.trim() !== '' && results.length === 0;

  /** Reports the chosen region and starts over. */
  const choose = (id: RegionId) => {
    setQuery('');
    setOpen(false);
    onSelect(id);
  };

  /** Up and down move through the results and wrap around, Enter chooses, Escape clears. */
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && query) {
      setQuery('');
      setOpen(false);
      // Otherwise the page would also close the panel.
      event.stopPropagation();
      return;
    }
    if (results.length === 0) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      if (!open) return;
      const next = (active + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
      setActive(next);
      // On low screens not all results fit into the list.
      document.getElementById(`${listId}-${next}`)?.scrollIntoView?.({ block: 'nearest' });
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const id = results[active];
      if (id) choose(id);
    }
  };

  return (
    <div className={styles.search}>
      <SearchIcon />
      <input
        type="text"
        role="combobox"
        aria-label={t('brain.search.label')}
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls={listId}
        aria-activedescendant={showList ? `${listId}-${active}` : undefined}
        placeholder={t('brain.search.placeholder')}
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
      />
      <ul id={listId} role="listbox" aria-label={t('brain.search.results')} className={styles.results} hidden={!showList}>
        {showList &&
          results.map((id, index) => (
            // The keyboard is handled by the box, which keeps the focus.
            // eslint-disable-next-line jsx-a11y/click-events-have-key-events
            <li
              key={id}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              onPointerMove={() => setActive(index)}
              // Pressing would take the focus from the box and close the list before the click arrives.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(id)}
            >
              <RegionName id={id} />
            </li>
          ))}
      </ul>
      {showNone && (
        <p role="status" className={styles.none}>
          {t('brain.search.none', { query: query.trim() })}
        </p>
      )}
    </div>
  );
}
