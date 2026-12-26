/**
 * Mode "Find the region": a name is given, mark the right place on the 3D brain and confirm it.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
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
import { BrainView, type BrainCanvasHandle, type BrainMarker, type HomeView } from '../../brain/scene/BrainView.tsx';
import { HOME_DIRECTION } from '../../brain/scene/regionViews.ts';
import { answerForPick, describedRegions, findRegion } from '../engine/findRegion.ts';
import { regionOf, type Question } from '../engine/round.ts';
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

/** Returns the opening view as a new object, which makes the camera fly there. */
const createHome = (): HomeView => ({ regions: null, direction: HOME_DIRECTION });

/** Returns the region chosen by mistake, or null when the answer is right or still open. */
const mistakeOf = ({ regionId }: Question, chosen: string | null): RegionId | null =>
  chosen !== null && isRegionId(chosen) && chosen !== regionId ? chosen : null;

/** The sign of the right or the wrong region on the brain. The explanation uses the same signs beside the names. */
function OutcomePin({ outcome }: { outcome: 'right' | 'wrong' }) {
  return (
    <span className={styles.pin} data-outcome={outcome} aria-hidden="true">
      {outcome === 'right' ? <CheckIcon /> : <CloseIcon />}
    </span>
  );
}

/** Returns how much of the lower part of the scene is covered by the controls. On phones they stand below or beside it. */
function useCoveredHeight(isOpen: boolean) {
  const scene = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const [bottom, setBottom] = useState(0);
  useLayoutEffect(() => {
    /** Compares both places on the page. */
    const measure = () => {
      const bar = controls.current?.getBoundingClientRect();
      const picture = scene.current?.getBoundingClientRect();
      const isInFront = bar && picture && bar.left < picture.right;
      setBottom(isInFront ? Math.max(picture.bottom - bar.top, 0) : 0);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [isOpen]);
  return { scene, controls, inset: useMemo(() => ({ bottom }), [bottom]) };
}

/**
 * The brain with the layer slider and the button that confirms the marked region. Marking and confirming are two
 * steps, because a finger covers small regions and a tap meant to turn the brain must not cost a question.
 * After the answer the right region gets its own colour and the camera flies to it. A region chosen by mistake stays
 * marked beside it.
 */
function Stage({ question, chosen, onAnswer }: QuestionProps) {
  const { t } = useI18n();
  const canvas = useRef<BrainCanvasHandle>(null);
  const [level, setLevel] = useState(0);
  const [marked, setMarked] = useState<RegionId | null>(null);
  /** Counts the clicks on white matter since the last one on a region, so that each is announced. */
  const [tissueClicks, setTissueClicks] = useState(0);
  const [cardId, setCardId] = useState(question.cardId);
  const [home, setHome] = useState(createHome);
  const isOpen = chosen === null;
  const regionId = regionOf(question);
  const missed = mistakeOf(question, chosen);
  const { scene, controls, inset } = useCoveredHeight(isOpen);

  // The same brain serves the whole round; every question starts with it closed and seen from the first side.
  if (cardId !== question.cardId) {
    setCardId(question.cardId);
    setLevel(0);
    setMarked(null);
    setTissueClicks(0);
    setHome(createHome());
  }

  const visibleLayers = useMemo(() => LAYERS.slice(isOpen ? level : 0), [isOpen, level]);
  const lit = isOpen ? marked : regionId;
  const highlighted = useMemo(() => (lit ? [lit] : []), [lit]);
  const markers = useMemo(
    (): BrainMarker[] =>
      missed
        ? [
            { regionId: missed, pinned: true, content: <OutcomePin outcome="wrong" /> },
            { regionId, pinned: true, active: true, content: <OutcomePin outcome="right" /> },
          ]
        : [],
    [missed, regionId],
  );

  /** Peels to a level and drops a mark on a region that is no longer there. */
  const changeLevel = (next: number) => {
    setLevel(next);
    setTissueClicks(0);
    if (marked && !isShown(marked, next)) setMarked(null);
  };

  /** Marks a region instead of any other. */
  const mark = (id: RegionId) => {
    setMarked(id);
    setTissueClicks(0);
  };

  return (
    <>
      <div ref={scene} className={styles.scene}>
        <BrainView
          ref={canvas}
          label={t('quiz.mode.find-region.stage')}
          visibleLayers={visibleLayers}
          keptRegions={keptAt(isOpen ? level : 0)}
          highlighted={highlighted}
          dimOthers={!isOpen}
          focus={isOpen ? null : regionId}
          missed={missed}
          markers={markers}
          home={home}
          inset={inset}
          palette={isOpen ? 'neutral' : 'regions'}
          onRegionClick={isOpen ? mark : undefined}
          onTissueClick={isOpen ? () => setTissueClicks((count) => count + 1) : undefined}
        />
        {/* Always on the page, so that screen readers announce what appears inside. */}
        <div role="status" className={styles.tissue} style={{ bottom: inset.bottom }}>
          {isOpen && tissueClicks > 0 && <p key={tissueClicks}>{t('quiz.mode.find-region.tissue')}</p>}
        </div>
      </div>
      {isOpen && (
        <div ref={controls} className={styles.answerBar}>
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
function Prompt({ question }: { question: Question }) {
  const { t, language } = useI18n();
  return t('quiz.mode.find-region.prompt', { region: displayName(regionOf(question), language) });
}

/** A hint, and another way to answer for people who cannot point: four places in words instead of the brain. */
function Answers(props: QuestionProps) {
  const { t, pick } = useI18n();
  const { question, chosen } = props;
  const [inWords, setInWords] = useState(false);
  const intro = useRef<HTMLParagraphElement>(null);
  const described = useMemo(() => ({ ...question, options: describedRegions(question) }), [question]);

  useEffect(() => {
    if (!inWords) return;
    // On phones the descriptions take the place of the brain, right below the question at the top of the page.
    window.scrollTo(0, 0);
    // Beside the brain, the card with the question may have to scroll by itself.
    intro.current?.scrollIntoView?.({ block: 'nearest' });
    intro.current?.focus({ preventScroll: true });
  }, [inWords]);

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
            onClick={() => {
              setInWords(!inWords);
              if (inWords) window.scrollTo(0, 0);
            }}
          >
            {t(inWords ? 'quiz.mode.find-region.describe.hide' : 'quiz.mode.find-region.describe')}
          </button>
        </>
      )}
      {inWords && chosen === null && (
        <>
          <p ref={intro} tabIndex={-1} className={styles.intro}>
            {t('quiz.mode.find-region.describe.text')}
          </p>
          <ChoiceList {...props} question={described} renderOption={renderOption} />
        </>
      )}
    </div>
  );
}

/** Tells a wrong choice from the right region, each with its own mark, then says where the right one is. */
function Explanation({ question, chosen }: { question: Question; chosen: string }) {
  const { t, pick, language } = useI18n();
  const regionId = regionOf(question);
  const content = getRegionContent(regionId);
  const wrong = mistakeOf(question, chosen);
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
