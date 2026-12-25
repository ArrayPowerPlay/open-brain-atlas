/**
 * The end of a round: score, regions to look at again, and another round.
 */
import { useEffect, useRef } from 'react';
import { Button } from '../../../components/Button.tsx';
import { NextIcon } from '../../../components/icons.tsx';
import { useI18n } from '../../../i18n/index.ts';
import { scrollToTop } from '../../../lib/scrollToTop.ts';
import { formatRoute } from '../../../router/routes.ts';
import { RegionName } from '../../brain/panel/RegionName.tsx';
import { missedRegions, ROUND_LENGTH, score, type Round } from '../engine/round.ts';
import type { QuizMode } from '../modes/types.ts';
import { startNewRound } from '../state/quizState.ts';
import { RoundMarks } from './RoundMarks.tsx';
import styles from './Summary.module.css';

/** Returns a sentence that fits the score: praise only where it is earned, and always what comes next. */
function commentOn(points: number, selfGraded: boolean) {
  const share = points / ROUND_LENGTH;
  let grade: 'perfect' | 'good' | 'half' | 'start' = 'start';
  if (share === 1) grade = 'perfect';
  else if (share >= 0.7) grade = 'good';
  else if (share >= 0.4) grade = 'half';
  return selfGraded ? (`quiz.self.summary.${grade}` as const) : (`quiz.summary.${grade}` as const);
}

/** Renders the result of a finished round from its beginning and moves the focus to it. */
export function Summary({ mode, round }: { mode: QuizMode; round: Round }) {
  const { t } = useI18n();
  const title = useRef<HTMLHeadingElement>(null);
  const points = score(round);
  const missed = missedRegions(round);

  useEffect(() => {
    // The last question may have been scrolled or still settling from a smooth scroll.
    const cancel = scrollToTop();
    title.current?.focus({ preventScroll: true });
    return cancel;
  }, []);

  return (
    <section className={styles.summary}>
      <h2 ref={title} tabIndex={-1}>
        <span className={styles.score} aria-hidden="true">
          {points}
          <small>/{ROUND_LENGTH}</small>
        </span>
        <span className="visually-hidden">
          {t(mode.selfGraded ? 'quiz.self.summary.score' : 'quiz.summary.score', { score: points, total: ROUND_LENGTH })}
        </span>
      </h2>
      <RoundMarks round={round} />
      <p className={styles.comment}>{t(commentOn(points, mode.selfGraded ?? false))}</p>
      {missed.length > 0 && (
        <div className={styles.missed}>
          <h3>{t('quiz.summary.missed')}</h3>
          <ul>
            {missed.map((id) => (
              <li key={id}>
                <a href={formatRoute({ tab: 'brain', region: id })}>
                  <RegionName id={id} />
                  <NextIcon />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className={styles.actions}>
        <Button variant="primary" onClick={() => startNewRound(mode)}>
          {t('quiz.summary.again')}
        </Button>
        <a href={formatRoute({ tab: 'quiz' })}>{t('quiz.summary.otherMode')}</a>
      </div>
    </section>
  );
}
