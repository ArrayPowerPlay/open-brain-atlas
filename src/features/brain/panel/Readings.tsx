/**
 * The end of the information panel: the reading list and the sources of a region. Their data is large, so it is downloaded
 * after the texts.
 */
import { ExternalLink } from '../../../components/ExternalLink.tsx';
import type { RegionContent } from '../../../data/regions/index.ts';
import { getResource, RESOURCE_LEVELS, RESOURCE_TYPES } from '../../../data/resources/index.ts';
import { resolveSource } from '../../../data/sources.ts';
import { useI18n } from '../../../i18n/index.ts';
import styles from './RegionPanel.module.css';

/** Renders one entry of the reading list with its summary. */
function Reading({ id }: { id: string }) {
  const { pick } = useI18n();
  const { url, title, language, publisher, type, level, summary } = getResource(id);
  const typeLabel = RESOURCE_TYPES.find((option) => option.id === type)?.label;
  const levelLabel = RESOURCE_LEVELS.find((option) => option.id === level)?.label;
  return (
    <li>
      <ExternalLink url={url} title={title} language={language} />
      <p className={styles.meta}>
        {[publisher, typeLabel && pick(typeLabel), levelLabel && pick(levelLabel)].filter(Boolean).join(' · ')}
      </p>
      <p>{pick(summary)}</p>
    </li>
  );
}

/** Renders both lists. */
export default function Readings({ content }: { content: RegionContent }) {
  const { t } = useI18n();
  return (
    <>
      {content.furtherReading.length > 0 && (
        <section>
          <h3>{t('brain.panel.furtherReading')}</h3>
          <ul className={styles.readings}>
            {content.furtherReading.map((id) => (
              <Reading key={id} id={id} />
            ))}
          </ul>
        </section>
      )}
      <section>
        <h3>{t('brain.panel.sources')}</h3>
        <ul className={styles.sources}>
          {content.sources.map(resolveSource).map(({ title, publisher, url }) => (
            <li key={url}>
              <ExternalLink url={url} title={title} />{' '}
              <span className={styles.meta}>{publisher}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
