/**
 * The credit line that the licence of every picture asks for.
 */
import { ExternalLink } from '../../components/ExternalLink.tsx';
import { HISTORY_LICENSES, type HistoryImage } from '../../data/history/index.ts';
import { useI18n } from '../../i18n/index.ts';
import styles from './PictureCredit.module.css';

/** Renders title with source, author, date, licence and what was changed. */
export function PictureCredit({ credit }: { credit: HistoryImage['credit'] }) {
  const { t, pick } = useI18n();
  const license = HISTORY_LICENSES[credit.license];
  return (
    <p className={styles.credit}>
      {t('history.source')} <ExternalLink url={credit.sourceUrl} title={credit.title} />
      {` · ${credit.author} · ${pick(credit.date)} · `}
      <ExternalLink url={license.url} title={pick(license.name)} />
      {` · ${pick(credit.changes)}`}
    </p>
  );
}
