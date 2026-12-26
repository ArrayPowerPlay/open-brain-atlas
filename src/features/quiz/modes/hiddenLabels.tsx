/**
 * Mode "Hidden labels": several regions carry covered labels. Recall the name behind one of them, uncover it, and
 * judge the own answer, as with a flashcard.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '../../../components/Button.tsx';
import { IconButton } from '../../../components/IconButton.tsx';
import { LabelledBrainIcon, ResetViewIcon } from '../../../components/icons.tsx';
import { displayName, getRegionContent, REGION_NAMES, type RegionId } from '../../../data/regions/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { ViewControls } from '../../brain/controls/ViewControls.tsx';
import { BrainView, type BrainCanvasHandle, type BrainMarker } from '../../brain/scene/BrainView.tsx';
import { figureOf, hiddenLabels, KNEW, MISSED } from '../engine/hiddenLabels.ts';
import { regionOf } from '../engine/round.ts';
import styles from './hiddenLabels.module.css';
import modeStyles from './modes.module.css';
import type { QuestionProps, QuizMode } from './types.ts';

/** An uncovered label. In Vietnamese the English name follows on its own line, to keep the label narrow. */
function Name({ id, asked }: { id: RegionId; asked: boolean }) {
  const { language } = useI18n();
  const { name } = REGION_NAMES[id];
  return (
    <span className={styles.name} data-asked={asked}>
      {name[language]}
      {language === 'vi' && <small>{name.en}</small>}
    </span>
  );
}

/** The brain with its labels. After uncovering the name in question, the others can be uncovered as well. */
function Stage({ question, revealed, onReveal }: QuestionProps) {
  const { cardId } = question;
  const regionId = regionOf(question);
  const { t } = useI18n();
  const canvas = useRef<BrainCanvasHandle>(null);
  const [shownCard, setShownCard] = useState(cardId);
  const [showAll, setShowAll] = useState(false);
  const figure = figureOf(regionId);

  // The same brain serves the whole round; every question starts with covered labels.
  if (shownCard !== cardId) {
    setShownCard(cardId);
    setShowAll(false);
  }
  // A question about the same picture starts from the same side again.
  useEffect(() => canvas.current?.resetView(), [cardId]);

  const markers = useMemo(
    () =>
      figure.regions.map((id): BrainMarker => {
        const asked = id === regionId;
        const isOpen = revealed && (asked || showAll);
        let content = <span className={styles.cover} aria-hidden="true" />;
        if (isOpen) content = <Name id={id} asked={asked} />;
        else if (asked) {
          content = (
            <button type="button" className={styles.asked} aria-label={t('quiz.mode.hidden-labels.flipLabel')} onClick={onReveal}>
              ?
            </button>
          );
        }
        return { regionId: id, active: asked, content };
      }),
    [figure, regionId, revealed, showAll, onReveal, t],
  );

  return (
    <>
      <div className={styles.scene}>
        <BrainView
          ref={canvas}
          label={t('quiz.mode.hidden-labels.stage')}
          visibleLayers={figure.visibleLayers}
          highlighted={figure.regions}
          wholeRegions={figure.regions}
          markers={markers}
          home={figure}
        />
      </div>
      <div className={styles.bar}>
        <span className={styles.reset}>
          <IconButton label={t('brain.resetView')} onClick={() => canvas.current?.resetView()}>
            <ResetViewIcon />
          </IconButton>
        </span>
        {revealed && (
          <button type="button" className={styles.showAll} onClick={() => setShowAll(!showAll)}>
            {t(showAll ? 'quiz.mode.hidden-labels.hideOthers' : 'quiz.mode.hidden-labels.showAll')}
          </button>
        )}
      </div>
      <div className={modeStyles.viewControls}>
        <ViewControls canvas={canvas} />
      </div>
    </>
  );
}

/** The question is the same for every region. */
function Prompt() {
  const { t } = useI18n();
  return t('quiz.mode.hidden-labels.prompt');
}

/** What the picture shows, a description of the place for those who want or need one, and the button to uncover. */
function Covered({ question, onReveal }: QuestionProps) {
  const regionId = regionOf(question);
  const { t, pick } = useI18n();
  const [hinting, setHinting] = useState(false);
  const content = getRegionContent(regionId);

  useEffect(() => {
    /** Uncovers with Enter or Space, unless a control has the focus and needs the key itself. */
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || (event.key !== 'Enter' && event.key !== ' ')) return;
      if (event.target instanceof Element && event.target.closest('a, button, input, select, textarea')) return;
      // Space would scroll the page.
      event.preventDefault();
      onReveal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onReveal]);

  return (
    <>
      <p className={modeStyles.hint}>{t(`quiz.mode.hidden-labels.figure.${figureOf(regionId).id}`)}</p>
      <button type="button" className={modeStyles.toggle} aria-expanded={hinting} onClick={() => setHinting(!hinting)}>
        {t(hinting ? 'quiz.mode.hidden-labels.hint.hide' : 'quiz.mode.hidden-labels.hint')}
      </button>
      {hinting && content && <p>{pick(content.location)}</p>}
      <div className={styles.actions}>
        <Button variant="primary" onClick={onReveal}>
          {t('quiz.mode.hidden-labels.flip')}
        </Button>
      </div>
    </>
  );
}

/** The two buttons to judge the own answer. They take the focus, so that the keyboard stays at the question. */
function SelfGrade({ onAnswer }: Pick<QuestionProps, 'onAnswer'>) {
  const { t } = useI18n();
  const group = useRef<HTMLDivElement>(null);

  useEffect(() => group.current?.focus({ preventScroll: true }), []);

  useEffect(() => {
    /** Judges with 1 or 2 from anywhere on the page. */
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      if (event.key === '1') onAnswer(KNEW);
      if (event.key === '2') onAnswer(MISSED);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onAnswer]);

  return (
    <div ref={group} role="group" tabIndex={-1} aria-label={t('quiz.mode.hidden-labels.grade')} className={styles.actions}>
      <Button onClick={() => onAnswer(KNEW)}>
        <kbd aria-hidden="true">1</kbd>
        {t('quiz.mode.hidden-labels.knew')}
      </Button>
      <Button onClick={() => onAnswer(MISSED)}>
        <kbd aria-hidden="true">2</kbd>
        {t('quiz.mode.hidden-labels.missed')}
      </Button>
    </div>
  );
}

/** Before uncovering: hints and the button. After it: the name with its explanation, then the two judgements. */
function Answers(props: QuestionProps) {
  const { pick, language } = useI18n();
  const { question, chosen, revealed, onAnswer } = props;
  const regionId = regionOf(question);
  const content = getRegionContent(regionId);
  return (
    <div className={styles.answers}>
      {!revealed && <Covered key={question.cardId} {...props} />}
      {/* Always on the page, so that screen readers announce what appears inside. */}
      <div role="status" className={styles.solution}>
        {revealed && (
          <>
            <p className={styles.solutionName}>{displayName(regionId, language)}</p>
            {content && <p>{pick(content.location)}</p>}
            {content && <p>{pick(content.summary)}</p>}
          </>
        )}
      </div>
      {revealed && chosen === null && <SelfGrade onAnswer={onAnswer} />}
    </div>
  );
}

export const hiddenLabelsMode: QuizMode = {
  id: 'hidden-labels',
  source: hiddenLabels,
  Icon: LabelledBrainIcon,
  largeStage: true,
  selfGraded: true,
  Stage,
  Prompt,
  Answers,
};
