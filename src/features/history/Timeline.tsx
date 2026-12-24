/**
 * The timeline: a nerve fibre that runs from era to era. Each era is one nerve cell that passes the signal on to the
 * next; the knots on its axon are the events.
 */
import { useRef } from 'react';
import type { HistoryEvent } from '../../data/history/index.ts';
import { useI18n } from '../../i18n/index.ts';
import { FibreEnd } from '../lessons/overview/Fibre.tsx';
import { EraCell } from './EraCell.tsx';
import { EventEntry } from './EventEntry.tsx';
import { FibrePiece } from './FibrePiece.tsx';
import type { groupByEra } from './filterEvents.ts';
import styles from './Timeline.module.css';
import { useSignal } from './useSignal.ts';

interface TimelineProps {
  groups: ReturnType<typeof groupByEra>;
  /** Ids of the events whose review is open. */
  open: ReadonlySet<string>;
  onToggle: (id: string, isOpening: boolean) => void;
  onEnlarge: (event: HistoryEvent) => void;
  /** Told the id of the era that is being read. */
  onEra: (id: string) => void;
}

/** Renders the eras with their events. `groups` must stay the same object while the same events are shown. */
export function Timeline({ groups, open, onToggle, onEnlarge, onEra }: TimelineProps) {
  const { pick } = useI18n();
  const timeline = useRef<HTMLDivElement>(null);
  const signal = useRef<HTMLSpanElement>(null);
  useSignal(timeline, signal, groups, onEra);

  return (
    <div ref={timeline} className={styles.timeline}>
      {groups.map(({ era, events }, eraIndex) => (
        <section key={era.id} data-era={era.id} aria-labelledby={`era-${era.id}`} className={styles.era}>
          <div className={styles.head}>
            <FibrePiece bend={0} hasKnot={false} />
            <EraCell era={era.id} />
            <h2 id={`era-${era.id}`} tabIndex={-1}>
              {pick(era.label)}
            </h2>
          </div>
          <ol>
            {events.map((event, index) => {
              const isLast = index === events.length - 1;
              return (
                <li key={event.id}>
                  <FibrePiece bend={index % 2 === 0 ? 1 : -1} hasEnd={isLast && eraIndex < groups.length - 1} />
                  <EventEntry event={event} isOpen={open.has(event.id)} onToggle={onToggle} onEnlarge={onEnlarge} />
                </li>
              );
            })}
          </ol>
        </section>
      ))}
      <FibreEnd />
      <span ref={signal} aria-hidden="true" className={styles.signal} />
    </div>
  );
}
