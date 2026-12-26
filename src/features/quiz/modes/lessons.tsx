/**
 * Mode "Review the lessons": the questions at the end of the chapters, with a choice of chapter and a link back to the
 * scene that has the answer. Works without 3D graphics.
 */
import { LessonsIcon, NextIcon } from '../../../components/icons.tsx';
import { Select } from '../../../components/Select.tsx';
import { lessonScenes, openChapters, type LessonScene } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { sceneHref } from '../../lessons/sceneHref.ts';
import { prepareSceneJump } from '../../lessons/sceneJump.ts';
import { cardsIn, findLessonQuestion, isScope, lessonReview, SCOPES, type Scope } from '../engine/lessonReview.ts';
import { missedCards, type Question, type Round } from '../engine/round.ts';
import { countKnown, EMPTY_DECK } from '../engine/schedule.ts';
import { readScope, saveScope, useScope } from '../state/lessonScope.ts';
import { startNewRound, useProgress } from '../state/quizState.ts';
import { ChoiceList } from './ChoiceList.tsx';
import styles from './modes.module.css';
import type { QuestionProps, QuizMode } from './types.ts';

/** Returns the scene that a question belongs to. */
const sceneOf = (sceneId: string | undefined): LessonScene | undefined => lessonScenes.find(({ id }) => id === sceneId);

/**
 * The choice of chapter and how much of it is known. While a question is open, another choice starts a new round about
 * it. On the result page it counts for the next round, so that the result does not disappear.
 */
function Settings({ round }: { round: Round }) {
  const { t, pick } = useI18n();
  const scope = useScope();
  const deck = useProgress()[lessonsMode.id] ?? EMPTY_DECK;
  const cards = cardsIn(scope);

  /** Returns the text of a choice. */
  const nameOf = (id: Scope) => {
    const index = openChapters.findIndex((chapter) => chapter.id === id);
    const chapter = openChapters[index];
    return chapter
      ? t('lessons.chapterName', { number: index + 1, chapter: pick(chapter.title) })
      : t('quiz.mode.lessons.all');
  };

  /** Saves the choice and applies it. */
  const choose = (value: string) => {
    if (!isScope(value)) return;
    saveScope(value);
    if (!round.finished) startNewRound(lessonsMode);
  };

  return (
    <div className={styles.scope}>
      <Select label={t('quiz.mode.lessons.chapter')} hideLabel value={scope} onChange={(event) => choose(event.currentTarget.value)}>
        {SCOPES.map((id) => (
          <option key={id} value={id}>
            {nameOf(id)}
          </option>
        ))}
      </Select>
      <p>{t('quiz.mode.lessons.learned', { known: countKnown(cards, deck), total: cards.length })}</p>
    </div>
  );
}

/** The written question. */
function Prompt({ question }: { question: Question }) {
  const { pick } = useI18n();
  const written = findLessonQuestion(question.cardId);
  return written && pick(written.prompt);
}

/** The written answers, in the order drawn for this question. */
function Answers(props: QuestionProps) {
  const { pick } = useI18n();
  const written = findLessonQuestion(props.question.cardId);
  /** Returns the text of an answer. */
  const renderOption = (id: string) => {
    const option = written?.options.find((candidate) => candidate.id === id);
    return option && pick(option.text);
  };
  return <ChoiceList {...props} renderOption={renderOption} />;
}

/** The written explanation. */
function Explanation({ question }: { question: Question }) {
  const { pick } = useI18n();
  const written = findLessonQuestion(question.cardId);
  return written && <p>{pick(written.explanation)}</p>;
}

/** Link to the scene of the question, opened at the step that has the answer. */
function LearnMore({ question }: { question: Question }) {
  const { t, pick } = useI18n();
  const written = findLessonQuestion(question.cardId);
  const scene = sceneOf(written?.sceneId);
  return (
    scene && (
      <a href={sceneHref(scene)} onClick={() => prepareSceneJump(scene, written?.phaseId)}>
        <span>
          {t('lessons.check.reviewScene')}: {pick(scene.title)}
        </span>
        <NextIcon />
      </a>
    )
  );
}

/** Every scene with a missed question once. Its link opens the step of the first one. */
function Missed({ round }: { round: Round }) {
  const { pick } = useI18n();
  const questions = missedCards(round).flatMap((id) => findLessonQuestion(id) ?? []);
  const firstOfScene = new Map([...questions].reverse().map((question) => [question.sceneId, question]));
  return [...new Set(questions.map(({ sceneId }) => sceneId))].map((sceneId) => {
    const scene = sceneOf(sceneId);
    return (
      scene && (
        <li key={sceneId}>
          <a href={sceneHref(scene)} onClick={() => prepareSceneJump(scene, firstOfScene.get(sceneId)?.phaseId)}>
            {pick(scene.title)}
            <NextIcon />
          </a>
        </li>
      )
    );
  });
}

export const lessonsMode: QuizMode = {
  id: 'lessons',
  source: { ...lessonReview, chosenCards: () => cardsIn(readScope()) },
  Icon: LessonsIcon,
  Settings,
  Prompt,
  Answers,
  Explanation,
  LearnMore,
  Missed,
};
