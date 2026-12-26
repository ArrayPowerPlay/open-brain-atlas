/**
 * Mode "Which region is this?": one region lights up on the 3D brain, choose its name.
 */
import { useMemo, useRef } from 'react';
import { SpottedBrainIcon } from '../../../components/icons.tsx';
import { displayName, getRegionContent, isRegionId, LAYERS } from '../../../data/regions/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { ViewControls } from '../../brain/controls/ViewControls.tsx';
import { BrainView, type BrainCanvasHandle } from '../../brain/scene/BrainView.tsx';
import { nameRegion } from '../engine/nameRegion.ts';
import { regionOf, type Question } from '../engine/round.ts';
import { ChoiceList } from './ChoiceList.tsx';
import styles from './modes.module.css';
import { PlainRegionName } from './PlainRegionName.tsx';
import type { QuestionProps, QuizMode } from './types.ts';

/** Shows the region in question. Colours stay neutral until the answer, then the region gets its own colour. */
function Stage({ question, chosen }: QuestionProps) {
  const regionId = regionOf(question);
  const { t } = useI18n();
  const canvas = useRef<BrainCanvasHandle>(null);
  const highlighted = useMemo(() => [regionId], [regionId]);
  return (
    <>
      <BrainView
        ref={canvas}
        label={t('quiz.stage.label')}
        visibleLayers={LAYERS}
        highlighted={highlighted}
        focus={regionId}
        palette={chosen === null ? 'neutral' : 'regions'}
      />
      <div className={styles.viewControls}>
        <ViewControls canvas={canvas} />
      </div>
    </>
  );
}

/** The question is the same for every region. */
function Prompt() {
  const { t } = useI18n();
  return t('quiz.mode.name-region.prompt');
}

/** Four region names. */
function Answers(props: QuestionProps) {
  return <ChoiceList {...props} renderOption={(id) => isRegionId(id) && <PlainRegionName id={id} />} />;
}

/** Names the region and says what it does and where it is. */
function Explanation({ question }: { question: Question }) {
  const regionId = regionOf(question);
  const { pick, language } = useI18n();
  const content = getRegionContent(regionId);
  return (
    <>
      <p>
        <strong>{displayName(regionId, language)}.</strong> {content && pick(content.location)}
      </p>
      {content && <p>{pick(content.summary)}</p>}
    </>
  );
}

export const nameRegionMode: QuizMode = {
  id: 'name-region',
  source: nameRegion,
  Icon: SpottedBrainIcon,
  Stage,
  Prompt,
  Answers,
  Explanation,
};
