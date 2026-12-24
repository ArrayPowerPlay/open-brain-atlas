/**
 * Small tasks for the visitor. The next one appears when the one before is done.
 */
import { useSyncExternalStore } from 'react';
import type { LabExperiment } from '../../../data/lab/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import type { Simulation } from '../simulation.ts';
import styles from './ExperimentPage.module.css';

/** Renders the tasks that are done, each with what it shows, and the next one. */
export function Challenges({ experiment, simulation }: { experiment: LabExperiment; simulation: Simulation }) {
  const { t, pick } = useI18n();
  const { done } = useSyncExternalStore(simulation.subscribe, simulation.getReport);
  const isDone = ({ id }: { id: string }) => done.includes(id);
  const next = experiment.challenges.find((challenge) => !isDone(challenge));
  return (
    <section className={styles.challenges}>
      <h2>{t('lab.try')}</h2>
      <ul aria-live="polite">
        {experiment.challenges.filter((challenge) => isDone(challenge) || challenge === next).map((challenge) => (
          <li key={challenge.id} data-done={isDone(challenge)}>
            <span className={styles.mark} role="img" aria-label={t(isDone(challenge) ? 'lab.done' : 'lab.todo')}>
              {isDone(challenge) ? '✓' : ''}
            </span>
            <span>{pick(isDone(challenge) ? challenge.done : challenge.text)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
