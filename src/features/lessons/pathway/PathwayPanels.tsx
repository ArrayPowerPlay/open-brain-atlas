/**
 * Light, optional pathway controls for the lessons overview:
 * - a single-line first-visit prompt that opens two optional questions (no pre-selected answers),
 * - compact quiz-based review suggestions placed after the chapters, linking to the missed brain regions,
 * - a quiet privacy note and two-step delete button at the bottom.
 */
import { useState } from 'react';
import { lessonScenes, openChapters } from '../../../data/lessons/index.ts';
import { functionQuestions } from '../../../data/quiz/index.ts';
import { displayName } from '../../../data/regions/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { formatRoute } from '../../../router/routes.ts';
import { useProgress } from '../../quiz/state/quizState.ts';
import { sceneHref } from '../sceneHref.ts';
import {
  EXPERIENCE_LEVELS,
  LEARNING_GOALS,
  recommendedStart,
  type ExperienceLevel,
  type LearningGoal,
  type PathwayState,
} from './model.ts';
import { reopenOnboarding, resetPathway, saveOnboardingChoice, skipOnboardingChoice, usePathway } from './pathwayState.ts';
import { suggestChapterReviews, suggestReviews } from './recommend.ts';
import styles from './PathwayPanels.module.css';

/** Compact first-visit prompt: one line by default, expands into two optional questions on click. */
export function OnboardingPanel({ pathway }: { pathway: PathwayState }) {
  const { t, pick } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const [level, setLevel] = useState<ExperienceLevel | null>(null);
  const [goal, setGoal] = useState<LearningGoal | null>(null);

  if (pathway.onboarding.status === 'skipped') return null;

  if (pathway.onboarding.status === 'done') {
    const start = recommendedStart(openChapters, pathway);
    const scene = start ? lessonScenes.find((item) => item.id === start.sceneId) : undefined;
    if (!start || !scene) return null;
    return (
      <aside className={styles.inlineRow} aria-label={t('lessons.onboarding.title')}>
        <p className={styles.inlineText}>
          <a href={sceneHref(scene)} className={styles.inlineLink}>
            {t('lessons.onboarding.suggestion', { scene: pick(scene.title) })}
          </a>
        </p>
        <button
          type="button"
          className={styles.textButton}
          onClick={() => {
            setLevel(null);
            setGoal(null);
            setExpanded(true);
            reopenOnboarding();
          }}
        >
          {t('lessons.onboarding.change')}
        </button>
      </aside>
    );
  }

  if (!expanded) {
    return (
      <aside className={styles.inlineRow} aria-label={t('lessons.onboarding.title')}>
        <p className={styles.inlineText}>{t('lessons.onboarding.title')}</p>
        <button type="button" className={styles.textButton} aria-expanded={false} onClick={() => setExpanded(true)}>
          {t('lessons.onboarding.open')}
        </button>
        <button type="button" className={styles.textButton} onClick={skipOnboardingChoice}>
          {t('lessons.onboarding.skip')}
        </button>
      </aside>
    );
  }

  const canSubmit = level !== null && goal !== null;

  return (
    <aside className={styles.card} aria-label={t('lessons.onboarding.title')}>
      <div className={styles.cardHeader}>
        <p className={styles.cardTitle}>{t('lessons.onboarding.title')}</p>
        <button type="button" className={styles.textButton} onClick={skipOnboardingChoice}>
          {t('lessons.onboarding.skip')}
        </button>
      </div>
      <form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault();
          if (!canSubmit) return;
          saveOnboardingChoice(level, goal);
          setExpanded(false);
        }}
      >
        <fieldset className={styles.group}>
          <legend>{t('lessons.onboarding.level')}</legend>
          <div className={styles.choices}>
            {EXPERIENCE_LEVELS.map((option) => (
              <label key={option} className={level === option ? styles.choiceSelected : styles.choice}>
                <input
                  type="radio"
                  name="pathway-level"
                  value={option}
                  checked={level === option}
                  onChange={() => setLevel(option)}
                />
                <span>{t(`lessons.onboarding.level.${option}`)}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className={styles.group}>
          <legend>{t('lessons.onboarding.goal')}</legend>
          <div className={styles.choices}>
            {LEARNING_GOALS.map((option) => (
              <label key={option} className={goal === option ? styles.choiceSelected : styles.choice}>
                <input
                  type="radio"
                  name="pathway-goal"
                  value={option}
                  checked={goal === option}
                  onChange={() => setGoal(option)}
                />
                <span>{t(`lessons.onboarding.goal.${option}`)}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className={styles.actions}>
          <button type="submit" className={styles.submit} disabled={!canSubmit}>
            {t('lessons.onboarding.submit')}
          </button>
        </div>
      </form>
    </aside>
  );
}

/** Shows up to three brain regions missed in the Quiz and scenes missed in chapter checks. */
export function ReviewPanel() {
  const { t, pick, language } = useI18n();
  const quizProgress = useProgress();
  const pathway = usePathway();
  const suggestions = suggestReviews(quizProgress, openChapters, functionQuestions);
  const chapterSuggestions = suggestChapterReviews(pathway, openChapters);

  if (suggestions.length === 0 && chapterSuggestions.length === 0) return null;

  return (
    <aside className={styles.review} aria-label={t('lessons.review.title')}>
      <p className={styles.reviewHeading}>{t('lessons.review.title')}</p>
      <ul className={styles.reviewList}>
        {chapterSuggestions.map(({ scene, missCount }) => {
          const reasonKey = missCount === 1 ? 'lessons.review.checkMissOne' : 'lessons.review.checkMissMany';
          return (
            <li key={`scene-${scene.id}`} className={styles.reviewItem}>
              <a href={sceneHref(scene)} className={styles.reviewLink}>
                {pick(scene.title)}
              </a>
              <p className={styles.reviewReason}>{t(reasonKey, { count: missCount })}</p>
            </li>
          );
        })}
        {suggestions.map(({ regionId, missCount, lesson }) => {
          const reasonKey = missCount === 1 ? 'lessons.review.missOne' : 'lessons.review.missMany';
          return (
            <li key={regionId} className={styles.reviewItem}>
              <a href={formatRoute({ tab: 'brain', region: regionId })} className={styles.reviewLink}>
                {displayName(regionId, language)}
              </a>
              <p className={styles.reviewReason}>{t(reasonKey, { count: missCount })}</p>
              {lesson && (
                <a href={sceneHref(lesson)} className={styles.reviewLesson}>
                  {t('lessons.review.lessonLink', { scene: pick(lesson.title) })}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

/** Quiet bottom strip explaining local-only storage and offering a two-step delete button. */
export function PathwayFooter({ pathway }: { pathway: PathwayState }) {
  const { t } = useI18n();
  const [confirming, setConfirming] = useState(false);
  const hasProgress =
    pathway.watched.length > 0 ||
    pathway.last !== null ||
    pathway.onboarding.status !== 'unset' ||
    Object.keys(pathway.checks).length > 0;

  return (
    <aside className={styles.footer} aria-label={t('lessons.reset')}>
      <p className={styles.privacy}>{t('lessons.privacy.note')}</p>
      <div className={styles.footerActions}>
        {pathway.onboarding.status === 'skipped' && (
          <button type="button" className={styles.textButton} onClick={reopenOnboarding}>
            {t('lessons.onboarding.title')}
          </button>
        )}
        {hasProgress && !confirming && (
          <button type="button" className={styles.resetButton} onClick={() => setConfirming(true)}>
            {t('lessons.reset')}
          </button>
        )}
      </div>
      {confirming && (
        <div className={styles.confirm} role="group" aria-label={t('lessons.reset.question')}>
          <p>{t('lessons.reset.question')}</p>
          <div className={styles.confirmButtons}>
            <button
              type="button"
              className={styles.confirmDelete}
              onClick={() => {
                resetPathway();
                setConfirming(false);
              }}
            >
              {t('lessons.reset.confirm')}
            </button>
            <button type="button" className={styles.textButton} onClick={() => setConfirming(false)}>
              {t('lessons.reset.cancel')}
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
