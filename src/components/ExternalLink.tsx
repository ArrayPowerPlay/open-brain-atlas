/**
 * Link to another site. Opens in a new tab, so that the reader's place here is kept.
 */
import { useI18n, type Language } from '../i18n/index.ts';
import styles from './ExternalLink.module.css';
import { ExternalIcon } from './icons.tsx';

interface ExternalLinkProps {
  url: string;
  /** Original title of the page. */
  title: string;
  /** Language of the title, so that screen readers pronounce it well. */
  language?: Language;
}

/** Renders the title with a small icon, and tells screen readers that a new tab opens. */
export function ExternalLink({ url, title, language = 'en' }: ExternalLinkProps) {
  const { t } = useI18n();
  // The icon hangs on the last word, so it never wraps to a line of its own.
  const lastSpace = title.lastIndexOf(' ') + 1;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={styles.link}>
      <span lang={language}>
        {title.slice(0, lastSpace)}
        <span className={styles.end}>
          {title.slice(lastSpace)}
          <ExternalIcon />
        </span>
      </span>{' '}
      <span className="visually-hidden">{t('link.newTab')}</span>
    </a>
  );
}
