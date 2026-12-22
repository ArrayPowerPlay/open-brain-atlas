/**
 * One link of the reading list: original title, who made it, what kind of material it is, and our summary.
 */
import { ExternalLink } from '../../components/ExternalLink.tsx';
import { InfoIcon, LevelIcon } from '../../components/icons.tsx';
import { RESOURCE_ACCESS, RESOURCE_LEVELS, RESOURCE_TYPES, type Resource } from '../../data/resources/index.ts';
import { useI18n } from '../../i18n/index.ts';
import styles from './ResourceEntry.module.css';

/** Renders one resource. The source's language is named only when it differs from the site's. */
export function ResourceEntry({ resource }: { resource: Resource }) {
  const { language, t, pick } = useI18n();
  const { url, title, authors, publisher, year, level } = resource;
  const type = RESOURCE_TYPES.find(({ id }) => id === resource.type);
  const levelName = RESOURCE_LEVELS.find(({ id }) => id === level);
  const access = RESOURCE_ACCESS.find(({ id }) => id === resource.access);
  return (
    <article className={styles.entry}>
      <h3>
        <ExternalLink url={url} title={title} language={resource.language} />
      </h3>
      <p className={styles.origin}>{[authors, publisher, year].filter(Boolean).join(' · ')}</p>
      <ul className={styles.traits}>
        <li className={styles.level}>
          <LevelIcon level={level} />
          {levelName && pick(levelName.label)}
        </li>
        <li>{type && pick(type.label)}</li>
        {resource.language !== language && <li>{t(`resources.language.${resource.language}`)}</li>}
      </ul>
      <p className={styles.summary}>{pick(resource.summary)}</p>
      {resource.access === 'abstract-only' && (
        <p className={styles.note}>
          <InfoIcon />
          {access && pick(access.label)}
        </p>
      )}
    </article>
  );
}
