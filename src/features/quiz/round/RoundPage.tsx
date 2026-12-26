/**
 * One quiz mode in play: the round's progress, the open question, what comes after an answer, and the result.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { Button } from '../../../components/Button.tsx';
import { NextIcon, PreviousIcon } from '../../../components/icons.tsx';
import { usePageTitle } from '../../../components/usePageTitle.ts';
import { REGION_NAMES } from '../../../data/regions/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { scrollToTop } from '../../../lib/scrollToTop.ts';
import { formatRoute } from '../../../router/routes.ts';
import { isReturning } from '../../../router/visits.ts';
import { supportsWebGL } from '../../brain/scene/webgl.ts';
import { isLastQuestion, regionOf, roundLength, score, type Question, type Round } from '../engine/round.ts';
import type { QuizMode } from '../modes/types.ts';
import { answerQuestion, ensureRound, goOn, useRound } from '../state/quizState.ts';
import { ResultMark } from './ResultMark.tsx';
import { RoundMarks } from './RoundMarks.tsx';
import styles from './RoundPage.module.css';
import { ABOVE_QUESTION, scrollToVerdict } from './scrollToVerdict.ts';
import { Summary } from './Summary.tsx';

/** Link back to the list of modes, followed by the name of this one. */
function Heading({ mode }: { mode: QuizMode }) {
  const { t } = useI18n();
  return (
    <header className={styles.heading}>
      <a href={formatRoute({ tab: 'quiz' })} aria-label={t('quiz.back')} title={t('quiz.back')}>
        <PreviousIcon />
      </a>
      <h1>{t(`quiz.mode.${mode.id}.title`)}</h1>
    </header>
  );
}

/** Explains that a mode needs 3D graphics and offers the one that does not. */
function No3D({ mode }: { mode: QuizMode }) {
  const { t } = useI18n();
  return (
    <div className={styles.page}>
      <Heading mode={mode} />
      <div role="note" className={styles.no3D}>
        <h2>{t('quiz.no3D.title')}</h2>
        <p>{t('quiz.no3D.text')}</p>
        <a href={formatRoute({ tab: 'quiz', mode: 'by-function' })}>
          {t('quiz.no3D.link', { mode: t('quiz.mode.by-function.title') })}
          <NextIcon />
        </a>
      </div>
    </div>
  );
}

/** Link to the page of the region that the question was about. */
function RegionLink({ question }: { question: Question }) {
  const { t, language } = useI18n();
  const region = regionOf(question);
  return (
    <a href={formatRoute({ tab: 'brain', region })}>
      {t('quiz.openRegion', { region: REGION_NAMES[region].name[language] })}
      <NextIcon />
    </a>
  );
}

interface FeedbackProps {
  mode: QuizMode;
  round: Round;
  /** The question above, to scroll to. */
  prompt: RefObject<HTMLElement | null>;
  onNext: () => void;
}

/** The verdict with its explanation, the way on, and links to learn more. */
function Feedback({ mode, round, prompt, onNext }: FeedbackProps) {
  const { t } = useI18n();
  const { question, chosen } = round;
  const { Explanation, LearnMore = RegionLink, Sources, selfGraded } = mode;
  const hasStage = mode.Stage !== undefined;
  const box = useRef<HTMLDivElement>(null);
  const verdictBox = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLParagraphElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const correct = chosen === question.answer;
  const verdict = selfGraded
    ? t(correct ? 'quiz.self.right' : 'quiz.self.wrong')
    : t(correct ? 'quiz.right' : 'quiz.wrong');

  useEffect(() => {
    if (chosen === null) return;
    // Enter then goes on, without a search for the button.
    next.current?.focus({ preventScroll: true });
    // Whoever comes back to an answered question finds the page as they left it.
    if (isReturning()) return;
    if (!box.current || !next.current || !line.current || !verdictBox.current || !prompt.current) return;
    if (!hasStage) {
      return scrollToVerdict(box.current, prompt.current, line.current, verdictBox.current, next.current);
    }
    // The verdict appears right below the picture, so the top of the page shows both.
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Beside the picture, the panel with the question may have to scroll by itself.
    const panel = box.current.parentElement;
    const hidden = line.current.getBoundingClientRect().bottom - next.current.getBoundingClientRect().top;
    panel?.scrollTo?.({ top: Math.max(panel.scrollTop + hidden + ABOVE_QUESTION, 0), behavior: 'smooth' });
  }, [chosen, hasStage, prompt]);

  useEffect(() => {
    if (chosen === null) return;
    /** Lets Enter go on even when the focus is nowhere in particular, for example after a click on the brain. */
    const handleKeyDown = (event: KeyboardEvent) => {
      const onControl = event.target instanceof Element && event.target.closest('a, button, input, select, textarea');
      if (event.key === 'Enter' && !event.repeat && !onControl) onNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [chosen, onNext]);

  return (
    <div ref={box} className={styles.feedback}>
      {/* Always on the page, so that screen readers announce what appears inside. */}
      <div ref={verdictBox} role="status" className={styles.verdict}>
        {chosen !== null && (
          <>
            <p ref={line} className={styles.result} data-correct={correct}>
              <ResultMark correct={correct} />
              {verdict}
            </p>
            {Explanation && <Explanation question={question} chosen={chosen} />}
          </>
        )}
      </div>
      {chosen !== null && (
        <>
          <div className={styles.learnMore}>
            <LearnMore question={question} />
          </div>
          {Sources && <Sources question={question} />}
          <div className={styles.actions}>
            <Button
              ref={next}
              variant="primary"
              onClick={onNext}
              onKeyDown={(event) => {
                // Holding Enter down must not skip questions.
                if (event.repeat) event.preventDefault();
              }}
            >
              {t(isLastQuestion(round) ? 'quiz.showResult' : 'quiz.next')}
              <NextIcon />
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

/** A round with a question on screen. */
function Playing({ mode, round }: { mode: QuizMode; round: Round }) {
  const { t } = useI18n();
  const { question, chosen, results } = round;
  const { Stage, Prompt, Answers, Settings } = mode;
  const prompt = useRef<HTMLHeadingElement>(null);
  const settings = useRef<HTMLDivElement>(null);
  const onAnswer = useCallback((option: string) => answerQuestion(mode, option), [mode]);

  const next = useCallback(() => goOn(mode), [mode]);
  const total = roundLength(round);
  const answered = chosen !== null;
  const number = results.length + (answered ? 0 : 1);
  const shownNumber = useRef(number);
  // Tied to the number, so the next question starts covered. Not saved: after a reload the visitor may try again.
  const [revealedNumber, setRevealedNumber] = useState<number | null>(null);
  const onReveal = useCallback(() => setRevealedNumber(number), [number]);
  const questionProps = { question, chosen, onAnswer, revealed: answered || revealedNumber === number, onReveal };

  // Shows the next question from its beginning and tells screen readers about it. An answer ends this: it can come before
  // the next frame, and the second reset of `scrollToTop` would then cancel the scroll to the verdict.
  useEffect(() => {
    if (shownNumber.current === number) return;
    shownNumber.current = number;
    // A new round started from the settings: whoever is choosing there must not lose the place.
    if (settings.current?.contains(document.activeElement)) return;
    const cancel = scrollToTop();
    prompt.current?.parentElement?.scrollTo?.(0, 0);
    prompt.current?.focus({ preventScroll: true });
    return cancel;
  }, [number, answered]);

  return (
    <div
      className={Stage ? styles.staged : styles.page}
      data-answered={answered}
      data-answers-on-stage={mode.answersOnStage}
      data-large-stage={mode.largeStage}
      data-revealed={questionProps.revealed}
    >
      <Heading mode={mode} />
      {Stage && (
        <div className={styles.stage}>
          <Stage {...questionProps} />
        </div>
      )}
      <div className={styles.panel}>
        {Settings && (
          <div ref={settings}>
            <Settings round={round} />
          </div>
        )}
        <div className={styles.progress}>
          <p>
            {t('quiz.progress', { number, total })}
            <span className="visually-hidden"> {t(mode.selfGraded ? 'quiz.self.score' : 'quiz.score', { score: score(round) })}</span>
          </p>
          <RoundMarks round={round} total={total} />
        </div>
        <h2 ref={prompt} tabIndex={-1} className={styles.prompt}>
          <Prompt question={question} />
        </h2>
        {Answers && <Answers {...questionProps} />}
        <Feedback mode={mode} round={round} prompt={prompt} onNext={next} />
      </div>
    </div>
  );
}

/** Renders a mode, continuing the round in progress or starting a new one. Give it `key={mode.id}`. */
export function RoundPage({ mode }: { mode: QuizMode }) {
  const { t } = useI18n();
  const round = useRound(mode);
  const [canPlay] = useState(() => !mode.Stage || supportsWebGL());
  usePageTitle(t(`quiz.mode.${mode.id}.title`));

  useLayoutEffect(() => {
    if (canPlay && !round) ensureRound(mode);
  }, [canPlay, mode, round]);

  if (!canPlay) return <No3D mode={mode} />;
  if (!round) return null;
  if (!round.finished) return <Playing mode={mode} round={round} />;
  return (
    <div className={styles.page}>
      <Heading mode={mode} />
      {mode.Settings && <mode.Settings round={round} />}
      <Summary mode={mode} round={round} />
    </div>
  );
}
