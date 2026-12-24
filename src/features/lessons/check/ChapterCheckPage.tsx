/**
 * Dedicated page for a chapter-end quiz (`#/lessons/check/<chapterId>`).
 * Reuses Quiz's ChoiceList, ResultMark, and RoundMarks while matching the glowing lessons aesthetic.
 * Results are saved directly into the personal pathway store on completion.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '../../../components/Button.tsx';
import { NextIcon, PreviousIcon } from '../../../components/icons.tsx';
import {
  lessonScenes,
  openChapters,
  phaseRange,
  type Chapter,
  type ChapterId,
  type LessonScene,
} from '../../../data/lessons/index.ts';
import type { ChapterQuestion } from '../../../data/lessons/questions/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { formatRoute } from '../../../router/routes.ts';
import { ChoiceList } from '../../quiz/modes/ChoiceList.tsx';
import { ResultMark } from '../../quiz/round/ResultMark.tsx';
import { RoundMarks } from '../../quiz/round/RoundMarks.tsx';
import { ChapterArt } from '../overview/ChapterArt.tsx';
import { requestSceneTime, saveChapterCheckResult } from '../pathway/pathwayState.ts';
import { sceneHref } from '../sceneHref.ts';
import {
  answerCheck,
  buildCheckResult,
  checkScore,
  createCheckSession,
  missedScenes,
  nextCheck,
  type CheckSession,
} from './engine.ts';
import styles from './ChapterCheckPage.module.css';

interface ChapterCheckPageProps {
  chapter: Chapter<ChapterId>;
  chapterNumber: number;
  questions: readonly ChapterQuestion[];
}

/** Schedules a jump straight to the matching scene step when clicking "Review this scene". */
function prepareSceneJump(scene: LessonScene | undefined, phaseId: string | undefined) {
  if (!scene || !phaseId) return;
  const hasPhase = scene.phases.some((phase) => phase.id === phaseId);
  if (!hasPhase) return;
  const { start } = phaseRange(scene, phaseId);
  requestSceneTime(scene.id, start);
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
  const [session, setSession] = useState<CheckSession>(() => createCheckSession(questions));
  const headingRef = useRef<HTMLHeadingElement>(null);
  const promptRef = useRef<HTMLHeadingElement>(null);
  const nextButtonRef = useRef<HTMLButtonElement>(null);
  const summaryTitleRef = useRef<HTMLHeadingElement>(null);
  const savedForSessionRef = useRef(false);
  const previousIndexRef = useRef(session.index);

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
      regionId: 'frontal-lobe' as const,
      id: currentQuestion.id,
    };
  }, [currentQuestion]);

  const onAnswer = useCallback((optionId: string) => {
    setSession((current) => answerCheck(current, optionId));
  }, []);

  const onNext = useCallback(() => {
    setSession((current) => {
      const updated = nextCheck(current);
      if (updated.finished && !savedForSessionRef.current) {
        savedForSessionRef.current = true;
        saveChapterCheckResult(chapter.id, buildCheckResult(updated));
      }
      return updated;
    });
  }, [chapter.id]);

  const onRetry = useCallback(() => {
    savedForSessionRef.current = false;
    previousIndexRef.current = 0;
    setSession(createCheckSession(questions));
  }, [questions]);

  // Focus the question heading whenever advancing to the next question.
  useEffect(() => {
    if (session.finished) {
      summaryTitleRef.current?.focus({ preventScroll: true });
      return;
    }
    if (previousIndexRef.current !== session.index) {
      previousIndexRef.current = session.index;
      window.scrollTo(0, 0);
      promptRef.current?.focus({ preventScroll: true });
    }
  }, [session.index, session.finished]);

  // Focus the "Next" button after answering so keyboard users can press Enter directly.
  useEffect(() => {
    if (session.chosen === null || session.finished) return;
    nextButtonRef.current?.focus({ preventScroll: true });
  }, [session.chosen, session.finished]);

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

          <div className={styles.feedback} data-open={session.chosen !== null}>
            {/* Always mounted so screen readers announce feedback as soon as an answer is picked. */}
            <div role="status" className={styles.verdict}>
              {session.chosen !== null && (
                <>
                  <p className={styles.result} data-correct={isCorrect}>
                    <ResultMark correct={isCorrect} />
                    <span>{t(isCorrect ? 'lessons.check.right' : 'lessons.check.wrong')}</span>
                  </p>
                  <p className={styles.explanation}>{pick(currentQuestion.explanation)}</p>
                </>
              )}
            </div>

            {session.chosen !== null && (
              <div className={styles.feedbackFooter}>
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
              </div>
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
