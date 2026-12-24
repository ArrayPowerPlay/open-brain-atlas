/**
 * Quick jumps to the eras on screen, with the one being read marked. A column beside the timeline, or a bar above it.
 */
import { useEffect, useRef } from 'react';
import { useI18n } from '../../i18n/index.ts';
import styles from './EraNav.module.css';
import type { groupByEra } from './filterEvents.ts';

interface EraNavProps {
  groups: ReturnType<typeof groupByEra>;
  /** Id of the era that is being read. */
  current: string;
  onJump: (id: string) => void;
}

/** Renders the jumps. In the bar, the current era is kept in view. */
export function EraNav({ groups, current, onJump }: EraNavProps) {
  const { t, pick } = useI18n();
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const bar = list.current;
    const item = bar?.querySelector<HTMLElement>('[aria-current]');
    if (!bar || !item || bar.scrollWidth <= bar.clientWidth) return;
    bar.scrollTo({ left: item.offsetLeft - (bar.clientWidth - item.offsetWidth) / 2, behavior: 'smooth' });
  }, [current]);

  return (
    <nav aria-label={t('history.eras')} className={styles.eras}>
      <ol ref={list}>
        {groups.map(({ era, events }) => (
          <li key={era.id}>
            <button type="button" aria-current={era.id === current ? 'true' : undefined} onClick={() => onJump(era.id)}>
              {pick(era.label)} <span className={styles.count}>{events.length}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
