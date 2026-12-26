/**
 * Answers to choose from with the mouse, a finger or the number keys.
 */
import { useEffect, type ReactNode } from 'react';
import { CheckIcon, CloseIcon } from '../../../components/icons.tsx';
import { useI18n } from '../../../i18n/index.ts';
import styles from './ChoiceList.module.css';
import type { QuestionProps } from './types.ts';

interface ChoiceListProps extends QuestionProps {
  /** Returns the text of an option. */
  renderOption: (option: string) => ReactNode;
}

/**
 * Renders one button per option. After an answer the right option gets a tick and a wrong choice a cross, both with
 * a spoken text, and the buttons no longer react.
 */
export function ChoiceList({ question, chosen, onAnswer, renderOption }: ChoiceListProps) {
  const { t } = useI18n();
  const { options, answer } = question;

  useEffect(() => {
    if (chosen !== null) return;
    /** Chooses with 1, 2, 3… from anywhere on the page. */
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat || !/^[1-9]$/.test(event.key)) return;
      // A list of options with the focus reads the key itself.
      if (event.target instanceof HTMLSelectElement) return;
      const option = options[Number(event.key) - 1];
      if (option !== undefined) onAnswer(option);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [options, chosen, onAnswer]);

  /** Tells how an option turned out, once the question is answered. */
  const outcomeOf = (option: string) => {
    if (chosen === null) return 'open';
    if (option === answer) return 'right';
    return option === chosen ? 'wrong' : 'other';
  };

  return (
    <ol className={styles.list}>
      {options.map((option, index) => {
        const outcome = outcomeOf(option);
        return (
          <li key={option} data-outcome={outcome}>
            <button type="button" disabled={chosen !== null} onClick={() => onAnswer(option)}>
              <span className={styles.mark} aria-hidden="true">
                {outcome === 'right' && <CheckIcon />}
                {outcome === 'wrong' && <CloseIcon />}
                {(outcome === 'open' || outcome === 'other') && index + 1}
              </span>
              <span>{renderOption(option)}</span>
              {outcome === 'right' && <span className="visually-hidden">{t('quiz.option.right')}</span>}
              {outcome === 'wrong' && <span className="visually-hidden">{t('quiz.option.wrong')}</span>}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
