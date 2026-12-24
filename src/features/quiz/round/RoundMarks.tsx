/**
 * The ten questions of a round as a row of marks: right, wrong, current and still to come.
 */
import { CheckIcon, CloseIcon } from '../../../components/icons.tsx';
import { ROUND_LENGTH, type Round } from '../engine/round.ts';
import styles from './RoundMarks.module.css';

/** Renders the marks. They are decorative; show the same as text next to them. */
export function RoundMarks({
  round: { results, chosen, finished },
  total = ROUND_LENGTH,
}: {
  round: Pick<Round, 'chosen' | 'finished'> & { results: readonly { correct: boolean }[] };
  total?: number;
}) {
  const current = finished ? -1 : results.length - (chosen === null ? 0 : 1);
  return (
    <div className={styles.marks} aria-hidden="true">
      {Array.from({ length: total }, (_, index) => {
        const result = results[index];
        const state = !result ? 'open' : result.correct ? 'right' : 'wrong';
        return (
          <span key={index} data-state={state} data-current={index === current}>
            {state === 'right' && <CheckIcon />}
            {state === 'wrong' && <CloseIcon />}
          </span>
        );
      })}
    </div>
  );
}
