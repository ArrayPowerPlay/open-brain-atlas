/**
 * Mode "Guess by function": a written question with four answers and its sources. Works without 3D graphics.
 */
import { ExternalLink } from '../../../components/ExternalLink.tsx';
import { ChoicesIcon } from '../../../components/icons.tsx';
import { resolveSource } from '../../../data/sources.ts';
import { useI18n } from '../../../i18n/index.ts';
import { byFunction, findFunctionQuestion } from '../engine/byFunction.ts';
import type { Question } from '../engine/round.ts';
import { ChoiceList } from './ChoiceList.tsx';
import styles from './modes.module.css';
import { PlainRegionName } from './PlainRegionName.tsx';
import type { QuestionProps, QuizMode } from './types.ts';

/** The written question. */
function Prompt({ question }: { question: Question }) {
  const { pick } = useI18n();
  const written = findFunctionQuestion(question.cardId);
  return written && pick(written.prompt);
}

/** The four written answers, in the order drawn for this question. */
function Answers(props: QuestionProps) {
  const { pick } = useI18n();
  const written = findFunctionQuestion(props.question.cardId);
  /** Shows a region the same way as in the other modes, and any other answer as text. */
  const renderOption = (id: string) => {
    const option = written?.options.find((candidate) => candidate.id === id);
    return option?.regionId ? <PlainRegionName id={option.regionId} /> : option && pick(option.text);
  };
  return <ChoiceList {...props} renderOption={renderOption} />;
}

/** The written explanation. */
function Explanation({ question }: { question: Question }) {
  const { pick } = useI18n();
  const written = findFunctionQuestion(question.cardId);
  return written && <p>{pick(written.explanation)}</p>;
}

/** The pages that support the answer. */
function Sources({ question }: { question: Question }) {
  const { t } = useI18n();
  const sources = findFunctionQuestion(question.cardId)?.sources.map(resolveSource) ?? [];
  return (
    <div className={styles.sources}>
      <h3>{t('quiz.sources')}</h3>
      <ul>
        {sources.map(({ title, publisher, url }) => (
          <li key={url}>
            <ExternalLink url={url} title={title} />{' '}
            <span>{publisher}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export const byFunctionMode: QuizMode = {
  id: 'by-function',
  source: byFunction,
  Icon: ChoicesIcon,
  Prompt,
  Answers,
  Explanation,
  Sources,
};
