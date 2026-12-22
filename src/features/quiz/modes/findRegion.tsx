/**
 * Mode "Find the region": a name is given, mark the right place on the 3D brain and confirm it.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '../../../components/Button.tsx';
import { CheckIcon, CloseIcon, PointedBrainIcon } from '../../../components/icons.tsx';
import {
  displayName,
  getRegion,
  getRegionContent,
  isRegionId,
  LAYERS,
  type RegionId,
} from '../../../data/regions/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { LayerSlider } from '../../brain/controls/LayerSlider.tsx';
import { ViewControls } from '../../brain/controls/ViewControls.tsx';
import { BrainView, type BrainCanvasHandle } from '../../brain/scene/BrainView.tsx';
import { answerForPick, describedRegions, findRegion } from '../engine/findRegion.ts';
import type { Question } from '../engine/round.ts';
import { ChoiceList } from './ChoiceList.tsx';
import styles from './modes.module.css';
import type { QuestionProps, QuizMode } from './types.ts';

/**
 * Cortex that the lobes hide from every side. It is peeled one step later than the lobes, on top of the white
 * matter; otherwise it would disappear together with them and could never be clicked.
 */
const HIDDEN_CORTEX: readonly RegionId[] = ['insula', 'cingulate-cortex'];
const NOTHING: readonly RegionId[] = [];

/** Returns the regions of peeled layers that are still shown at a level of the slider. */
const keptAt = (level: number) => (level === 1 ? HIDDEN_CORTEX : NOTHING);

/** Tells whether a region can be seen at a level of the slider. */
const isShown = (id: RegionId, level: number) =>
  LAYERS.indexOf(getRegion(id).layer) >= level || keptAt(level).includes(id);

/**
 * The brain with the layer slider and the button that confirms the marked region. Marking and confirming are two
 * steps, because a finger covers small regions and a tap meant to turn the brain must not cost a question.
 * After the answer the right region gets its own colour and the camera flies to it.
 */
function Stage({ question, chosen, onAnswer }: QuestionProps) {
  const { t } = useI18n();
  const canvas = useRef<BrainCanvasHandle>(null);
  const [level, setLevel] = useState(0);
  const [marked, setMarked] = useState<RegionId | null>(null);
  const [cardId, setCardId] = useState(question.cardId);
  const isOpen = chosen === null;

  // The same brain serves the whole round; every question starts with it closed.
  if (cardId !== question.cardId) {
    setCardId(question.cardId);
    setLevel(0);
    setMarked(null);
  }
  useEffect(() => canvas.current?.resetView(), [cardId]);

  const visibleLayers = useMemo(() => LAYERS.slice(isOpen ? level : 0), [isOpen, level]);
  const lit = isOpen ? marked : question.regionId;
  const highlighted = useMemo(() => (lit ? [lit] : []), [lit]);

  /** Peels to a level and drops a mark on a region that is no longer there. */
  const changeLevel = (next: number) => {
    setLevel(next);
    if (marked && !isShown(marked, next)) setMarked(null);
  };

  return (
    <>
      <div className={styles.scene}>
        <BrainView
          ref={canvas}
          label={t('quiz.mode.find-region.stage')}
          visibleLayers={visibleLayers}
          keptRegions={keptAt(isOpen ? level : 0)}
          highlighted={highlighted}
          dimOthers={!isOpen}
          focus={isOpen ? null : question.regionId}
          palette={isOpen ? 'neutral' : 'regions'}
          onRegionClick={isOpen ? setMarked : undefined}
        />
      </div>
      {isOpen && (
        <div className={styles.answerBar}>
          <LayerSlider level={level} onChange={changeLevel} />
          <Button
            variant="primary"
            disabled={!marked}
            onClick={() => marked && onAnswer(answerForPick(question, marked))}
          >
            {t(marked ? 'quiz.mode.find-region.choose' : 'quiz.mode.find-region.mark')}
          </Button>
          <span role="status" className="visually-hidden">
            {marked && t('quiz.mode.find-region.marked')}
          </span>
        </div>
      )}
      <div className={styles.viewControls}>
        <ViewControls canvas={canvas} />
      </div>
    </>
  );
}

/** Asks for the region by its name. */
function Prompt({ question: { regionId } }: { question: Question }) {
  const { t, language } = useI18n();
  return t('quiz.mode.find-region.prompt', { region: displayName(regionId, language) });
}

/** A hint, and another way to answer for people who cannot point: four places in words instead of the brain. */
function Answers(props: QuestionProps) {
  const { t, pick } = useI18n();
  const { question, chosen } = props;
  const [inWords, setInWords] = useState(false);
  const described = useMemo(() => ({ ...question, options: describedRegions(question) }), [question]);

  /** Returns the written place of a region. */
  const renderOption = (id: string) => {
    const content = isRegionId(id) && getRegionContent(id);
    return content && <span className={styles.description}>{pick(content.location)}</span>;
  };

  return (
    <div className={styles.findAnswers}>
      {chosen === null && (
        <>
          <p className={styles.hint}>{t('quiz.mode.find-region.hint')}</p>
          <button
            type="button"
            className={styles.toggle}
            aria-expanded={inWords}
            onClick={() => setInWords(!inWords)}
          >
            {t(inWords ? 'quiz.mode.find-region.describe.hide' : 'quiz.mode.find-region.describe')}
          </button>
        </>
      )}
      {inWords && chosen === null && (
        <>
          <p>{t('quiz.mode.find-region.describe.text')}</p>
          <ChoiceList {...props} question={described} renderOption={renderOption} />
        </>
      )}
    </div>
  );
}

/** Tells a wrong choice from the right region, each with its own mark, then says where the right one is. */
function Explanation({ question: { regionId }, chosen }: { question: Question; chosen: string }) {
  const { t, pick, language } = useI18n();
  const content = getRegionContent(regionId);
  const wrong = isRegionId(chosen) && chosen !== regionId ? chosen : null;
  const isWhole = wrong !== null && getRegion(regionId).parent === wrong;
  return (
    <>
      {wrong && (
        <ul className={styles.compare}>
          <li data-outcome="wrong">
            <CloseIcon />
            <span>
              {t(isWhole ? 'quiz.mode.find-region.pickedWhole' : 'quiz.mode.find-region.picked', {
                region: displayName(wrong, language),
              })}
            </span>
          </li>
          <li data-outcome="right">
            <CheckIcon />
            <span>{t('quiz.mode.find-region.answer', { region: displayName(regionId, language) })}</span>
          </li>
        </ul>
      )}
      <p>
        {!wrong && <strong>{displayName(regionId, language)}. </strong>}
        {content && pick(content.location)}
      </p>
      {content && <p>{pick(content.summary)}</p>}
    </>
  );
}

export const findRegionMode: QuizMode = {
  id: 'find-region',
  source: findRegion,
  Icon: PointedBrainIcon,
  answersOnStage: true,
  Stage,
  Prompt,
  Answers,
  Explanation,
};
