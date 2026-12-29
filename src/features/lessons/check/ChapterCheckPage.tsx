/**
 * Dedicated page for a chapter-end quiz (`#/lessons/check/<chapterId>`).
 * Each attempt asks a few of the chapter's questions, always with the ones missed last time.
 * Reuses Quiz's ChoiceList, ResultMark, and RoundMarks while matching the glowing lessons aesthetic.
 * Results are saved directly into the personal pathway store on completion.
 */
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Button } from '../../../components/Button.tsx';
import { NextIcon, PreviousIcon } from '../../../components/icons.tsx';
import {
  lessonScenes,
  openChapters,
  type Chapter,
  type ChapterId,
  type LessonScene,
} from '../../../data/lessons/index.ts';
import type { ChapterQuestion } from '../../../data/lessons/questions/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { scrollToTop } from '../../../lib/scrollToTop.ts';
import { formatRoute } from '../../../router/routes.ts';
import { isReturning, useVisitState } from '../../../router/visits.ts';
import { ChoiceList } from '../../quiz/modes/ChoiceList.tsx';
import { ResultMark } from '../../quiz/round/ResultMark.tsx';
import { RoundMarks } from '../../quiz/round/RoundMarks.tsx';
import { scrollToVerdict } from '../../quiz/round/scrollToVerdict.ts';
import { ChapterArt } from '../overview/ChapterArt.tsx';
import { readPathway, saveChapterCheckResult } from '../pathway/pathwayState.ts';
import { sceneHref } from '../sceneHref.ts';
import { prepareSceneJump } from '../sceneJump.ts';
import {
  answerCheck,
  buildCheckResult,
  checkScore,
  createCheckSession,
  drawCheckQuestions,
  missedScenes,
  nextCheck,
  type CheckSession,
} from './engine.ts';
import styles from './ChapterCheckPage.module.css';

interface ChapterCheckPageProps {
  chapter: Chapter<ChapterId>;
  chapterNumber: number;
  /** All questions of the chapter. Each attempt asks a few of them. */
  questions: readonly ChapterQuestion[];
}

/** Returns an encouraging summary message key suited to the score without exam-style judgment. */
function summaryMessageKey(score: number, total: number) {
  const share = total > 0 ? score / total : 0;
  if (share === 1) return 'lessons.check.summary.perfect' as const;
  if (share >= 0.7) return 'lessons.check.summary.good' as const;
  if (share >= 0.4) return 'lessons.check.summary.half' as const;
  return 'lessons.check.summary.start' as const;
}

/** Renders the chapter-end check flow: one question at a time, immediate feedback, then an encouraging summary. */
export function ChapterCheckPage({ chapter, chapterNumber, questions }: ChapterCheckPageProps) {
  const { t, pick } = useI18n();
  const [session, setSession] = useVisitState<CheckSession>('check', () =>
    createCheckSession(drawCheckQuestions(questions, { missed: readPathway().checks[chapter.id]?.missedQuestionIds })),
  );
  const headingRef = useRef<HTMLHeadingElement>(null);
  const promptRef = useRef<HTMLHeadingElement>(null);
  const nextButtonRef = useRef<HTMLButtonElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const verdictRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLParagraphElement>(null);
  const summaryTitleRef = useRef<HTMLHeadingElement>(null);
  const savedForSessionRef = useRef(session.finished);
  /** The question on screen, or the number of questions for the summary. */
  const place = session.finished ? session.questions.length : session.index;
  const previousPlaceRef = useRef(place);
  const answered = session.chosen !== null;

  const sceneMap = useMemo(() => new Map<string, LessonScene>(lessonScenes.map((scene) => [scene.id, scene])), []);
  const nextChapter = useMemo(() => {
    const idx = openChapters.findIndex((item) => item.id === chapter.id);
    return idx >= 0 ? openChapters[idx + 1] : undefined;
  }, [chapter.id]);

  const currentQuestion = session.questions[session.index];
  const optionLookup = useMemo(() => {
    if (!currentQuestion) return new Map<string, string>();
    return new Map(currentQuestion.options.map((option) => [option.id, pick(option.text)]));
  }, [currentQuestion, pick]);

  const choiceQuestion = useMemo(() => {
    if (!currentQuestion) return null;
    return {
      cardId: currentQuestion.id,
      options: currentQuestion.options.map((option) => option.id),
      answer: currentQuestion.answer,
    };
  }, [currentQuestion]);

  const onAnswer = useCallback((optionId: string) => {
    setSession((current) => answerCheck(current, optionId));
  }, [setSession]);

  const onNext = useCallback(() => {
    setSession((current) => {
      const updated = nextCheck(current);
      if (updated.finished && !savedForSessionRef.current) {
        savedForSessionRef.current = true;
        saveChapterCheckResult(chapter.id, buildCheckResult(updated));
      }
      return updated;
    });
  }, [chapter.id, setSession]);

  const onRetry = useCallback(() => {
    savedForSessionRef.current = false;
    const idsOf = (correct: boolean) => session.results.filter((entry) => entry.correct === correct).map(({ questionId }) => questionId);
    setSession(createCheckSession(drawCheckQuestions(questions, { missed: idsOf(false), right: idsOf(true) })));
  }, [questions, session.results, setSession]);

  // Shows the next question or the summary from its beginning. An answer ends this: it can come before the next frame, and the
  // second reset of `scrollToTop` would then cancel the scroll to the verdict.
  useEffect(() => {
    if (previousPlaceRef.current === place) return;
    previousPlaceRef.current = place;
    const cancel = scrollToTop();
    (promptRef.current ?? summaryTitleRef.current)?.focus({ preventScroll: true });
    return cancel;
  }, [place, answered]);

  // After an answer, Enter goes on without a search for the button, and the verdict comes into view.
  useEffect(() => {
    if (!answered || session.finished) return;
    nextButtonRef.current?.focus({ preventScroll: true });
    // Whoever comes back to an answered question finds the page as they left it.
    if (isReturning()) return;
    if (!feedbackRef.current || !promptRef.current || !resultRef.current || !verdictRef.current || !nextButtonRef.current) return;
    return scrollToVerdict(feedbackRef.current, promptRef.current, resultRef.current, verdictRef.current, nextButtonRef.current);
  }, [answered, session.finished]);

  const score = checkScore(session);
  const total = session.questions.length;
  const isLast = session.index + 1 >= total;
  const isCorrect = currentQuestion !== undefined && session.chosen === currentQuestion.answer;
  const currentScene = currentQuestion ? sceneMap.get(currentQuestion.sceneId) : undefined;
  const missed = missedScenes(session);

  return (
    <div className={styles.page}>
      <div className={styles.artBackdrop} aria-hidden="true">
        <ChapterArt id={chapter.id} />
      </div>

      <header className={styles.heading}>
        <a href={formatRoute({ tab: 'lessons' })} aria-label={t('lessons.check.back')} title={t('lessons.check.back')}>
          <PreviousIcon />
        </a>
        <div>
          <p className={styles.kicker}>{t('lessons.chapterName', { number: chapterNumber, chapter: pick(chapter.title) })}</p>
          <h1 ref={headingRef} tabIndex={-1}>
            {t('lessons.check.title', { number: chapterNumber })}
          </h1>
        </div>
      </header>

      {!session.finished && currentQuestion && choiceQuestion ? (
        <main className={styles.body} aria-label={t('lessons.check.title', { number: chapterNumber })}>
          <div className={styles.progress}>
            <p>{t('lessons.check.progress', { number: session.index + 1, total })}</p>
            <RoundMarks round={{ results: session.results, chosen: session.chosen, finished: false }} total={total} />
          </div>

          <h2 ref={promptRef} tabIndex={-1} className={styles.prompt}>
            {pick(currentQuestion.prompt)}
          </h2>

          <ChoiceList
            question={choiceQuestion}
            chosen={session.chosen}
            revealed={session.chosen !== null}
            onAnswer={onAnswer}
            onReveal={() => undefined}
            renderOption={(optionId) => optionLookup.get(optionId) ?? optionId}
          />

          <div ref={feedbackRef} className={styles.feedback} data-open={answered}>
            {/* Always mounted so screen readers announce feedback as soon as an answer is picked. */}
            <div ref={verdictRef} role="status" className={styles.verdict}>
              {session.chosen !== null && (
                <>
                  <p ref={resultRef} className={styles.result} data-correct={isCorrect}>
                    <ResultMark correct={isCorrect} />
                    <span>{t(isCorrect ? 'lessons.check.right' : 'lessons.check.wrong')}</span>
                  </p>
                  <p className={styles.explanation}>{pick(currentQuestion.explanation)}</p>
                </>
              )}
            </div>

            {session.chosen !== null && (
              <>
                {currentScene && (
                  <a
                    href={sceneHref(currentScene)}
                    className={styles.reviewLink}
                    onClick={() => prepareSceneJump(currentScene, currentQuestion.phaseId)}
                  >
                    <span>
                      {t('lessons.check.reviewScene')}: {pick(currentScene.title)}
                    </span>
                    <NextIcon />
                  </a>
                )}

                <div className={styles.actions}>
                  <Button ref={nextButtonRef} variant="primary" onClick={onNext}>
                    {t(isLast ? 'lessons.check.showResult' : 'lessons.check.next')}
                    <NextIcon />
                  </Button>
                </div>
              </>
            )}
          </div>
        </main>
      ) : (
        <section className={styles.summary} aria-label={t('lessons.check.summary.score', { score, total })}>
          <h2 ref={summaryTitleRef} tabIndex={-1} className={styles.summaryTitle}>
            <span className={styles.score} aria-hidden="true">
              {score}
              <small>/{total}</small>
            </span>
            <span className="visually-hidden">{t('lessons.check.summary.score', { score, total })}</span>
          </h2>

          <RoundMarks round={{ results: session.results, chosen: null, finished: true }} total={total} />
          <p className={styles.summaryComment}>{t(summaryMessageKey(score, total))}</p>

          {missed.length > 0 && (
            <div className={styles.missed}>
              <h3>{t('lessons.check.summary.review')}</h3>
              <ul>
                {missed.map(({ sceneId, phaseId }) => {
                  const scene = sceneMap.get(sceneId);
                  if (!scene) return null;
                  return (
                    <li key={sceneId}>
                      <a href={sceneHref(scene)} onClick={() => prepareSceneJump(scene, phaseId)}>
                        <span>{pick(scene.title)}</span>
                        <NextIcon />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div className={styles.summaryActions}>
            <Button variant="primary" onClick={onRetry}>
              {t('lessons.check.summary.retry')}
            </Button>
            {nextChapter ? (
              <a href={formatRoute({ tab: 'lessons', scene: nextChapter.scenes[0]?.id })} className={styles.secondaryLink}>
                {t('lessons.check.summary.nextChapter', { chapter: pick(nextChapter.title) })}
                <NextIcon />
              </a>
            ) : (
              <a href={formatRoute({ tab: 'lessons' })} className={styles.secondaryLink}>
                {t('lessons.check.summary.backLessons')}
              </a>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
