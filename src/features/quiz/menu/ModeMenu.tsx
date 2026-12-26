/**
 * The first page of the quiz: every mode with its progress, and a way to start all over.
 */
import { useEffect, useRef, useState } from 'react';
import { Button } from '../../../components/Button.tsx';
import { ContentPage } from '../../../components/ContentPage.tsx';
import { NextIcon } from '../../../components/icons.tsx';
import { useI18n } from '../../../i18n/index.ts';
import { formatRoute } from '../../../router/routes.ts';
import { roundLength } from '../engine/round.ts';
import { countKnown, EMPTY_DECK, type Deck } from '../engine/schedule.ts';
import { QUIZ_MODES } from '../modes/index.ts';
import type { QuizMode } from '../modes/types.ts';
import { clearFinishedRound, resetQuiz, useProgress, useRound } from '../state/quizState.ts';
import styles from './ModeMenu.module.css';

/** One mode as a link over its whole row. */
function ModeRow({ mode, deck }: { mode: QuizMode; deck: Deck }) {
  const { t } = useI18n();
  const { id, Icon, source } = mode;
  const round = useRound(mode);
  const total = source.cards.length;
  const known = countKnown(source.cards, deck);
  const isOpen = round !== null && !round.finished && round.results.length > 0;
  return (
    <li>
      <a href={formatRoute({ tab: 'quiz', mode: id })} className={styles.mode} onClick={() => clearFinishedRound(mode)}>
        <Icon />
        <div>
          <h2>{t(`quiz.mode.${id}.title`)}</h2>
          <p>{t(`quiz.mode.${id}.text`)}</p>
          <p className={styles.progress}>
            {deck.answered === 0 ? t(`quiz.mode.${id}.total`, { total }) : t(`quiz.mode.${id}.known`, { known, total })}
            {isOpen && ` · ${t('quiz.menu.open', { number: round.results.length, total: roundLength(round) })}`}
          </p>
          {deck.answered > 0 && (
            <span className={styles.bar} aria-hidden="true">
              <span style={{ width: `${(known / total) * 100}%` }} />
            </span>
          )}
        </div>
        <NextIcon />
      </a>
    </li>
  );
}

/** Deletes all progress after a second click that confirms it. */
function ResetProgress() {
  const { t } = useI18n();
  const [asking, setAsking] = useState(false);
  const cancel = useRef<HTMLButtonElement>(null);
  const open = useRef<HTMLButtonElement>(null);
  const wasAsking = useRef(false);

  // The button that was pressed disappears, so the focus moves to the one that takes its place.
  useEffect(() => {
    if (asking) cancel.current?.focus();
    else if (wasAsking.current) open.current?.focus();
    wasAsking.current = asking;
  }, [asking]);

  if (!asking) {
    return (
      <button ref={open} type="button" className={styles.reset} onClick={() => setAsking(true)}>
        {t('quiz.reset')}
      </button>
    );
  }
  return (
    <div role="group" aria-labelledby="quiz-reset-question" className={styles.confirm}>
      <p id="quiz-reset-question">{t('quiz.reset.question')}</p>
      <Button
        onClick={(event) => {
          // This whole part disappears with the progress; do not let the focus get lost.
          event.currentTarget.closest('main')?.focus();
          resetQuiz(QUIZ_MODES);
        }}
      >
        {t('quiz.reset.confirm')}
      </Button>
      <Button ref={cancel} onClick={() => setAsking(false)}>
        {t('quiz.reset.cancel')}
      </Button>
    </div>
  );
}

/** Renders the list of modes. */
export function ModeMenu() {
  const { t } = useI18n();
  const progress = useProgress();
  const hasProgress = Object.keys(progress).length > 0;
  return (
    <ContentPage title={t('quiz.title')} intro={t('quiz.intro')}>
      <ul className={styles.modes}>
        {QUIZ_MODES.map((mode) => (
          <ModeRow key={mode.id} mode={mode} deck={progress[mode.id] ?? EMPTY_DECK} />
        ))}
      </ul>
      {hasProgress && <ResetProgress />}
    </ContentPage>
  );
}
