/**
 * The two pages of the resources tab: the reading list and the brain dictionary.
 */
import { useI18n } from '../../i18n/index.ts';
import { formatRoute } from '../../router/routes.ts';
import styles from './ResourceSections.module.css';

/** Renders a link to each page and marks the open one. */
export function ResourceSections({ current }: { current: 'reading' | 'glossary' }) {
  const { t } = useI18n();
  return (
    <nav aria-label={t('resources.sections')} className={styles.sections}>
      <a href={formatRoute({ tab: 'resources' })} aria-current={current === 'reading' ? 'page' : undefined}>
        {t('resources.reading')}
      </a>
      <a href={formatRoute({ tab: 'resources', page: 'glossary' })} aria-current={current === 'glossary' ? 'page' : undefined}>
        {t('glossary.title')}
      </a>
    </nav>
  );
}
