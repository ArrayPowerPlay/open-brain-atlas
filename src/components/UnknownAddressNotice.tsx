/**
 * One sentence for visitors whose address led nowhere.
 */
import { useI18n } from '../i18n/index.ts';
import { useUnknownAddress } from '../router/unknownAddress.ts';
import styles from './UnknownAddressNotice.module.css';

interface UnknownAddressNoticeProps {
  /** Where to put the sentence, for a page that has something else at the lower edge of the screen. */
  className?: string;
}

/** Renders the sentence. The box around it is always on the page, so that screen readers announce what appears in it. */
export function UnknownAddressNotice({ className = styles.place }: UnknownAddressNoticeProps) {
  const { t } = useI18n();
  const text = useUnknownAddress();
  return (
    <div aria-live="polite" className={className}>
      {text && <p className={styles.notice}>{t(text)}</p>}
    </div>
  );
}
