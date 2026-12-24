/**
 * How each verdict looks: an icon and a word, with a colour that only supports them.
 */
import type { ReactNode } from 'react';
import { CheckIcon, CloseIcon, DebatedIcon, PartlyIcon } from '../../components/icons.tsx';
import { HISTORY_VERDICTS, type HistoryVerdict } from '../../data/history/index.ts';
import { useI18n } from '../../i18n/index.ts';
import styles from './verdicts.module.css';

/** The icon of a verdict, also used in the filter. */
export const VERDICT_ICONS: Record<HistoryVerdict, ReactNode> = {
  right: <CheckIcon />,
  partly: <PartlyIcon />,
  wrong: <CloseIcon />,
  debated: <DebatedIcon />,
};

/** Renders the verdict of one event. */
export function VerdictBadge({ verdict }: { verdict: HistoryVerdict }) {
  const { pick } = useI18n();
  return (
    <span className={`${styles.badge} ${styles[verdict]}`}>
      {VERDICT_ICONS[verdict]}
      <span>{pick(HISTORY_VERDICTS.find(({ id }) => id === verdict)!.label)}</span>
    </span>
  );
}
