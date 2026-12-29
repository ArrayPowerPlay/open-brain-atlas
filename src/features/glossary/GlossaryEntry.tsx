/**
 * One word of the dictionary: its names, its meaning, and where to go on.
 */
import { ExternalLink } from '../../components/ExternalLink.tsx';
import { BrainIcon, ChevronIcon, LessonsIcon } from '../../components/icons.tsx';
import { termLessons, type GlossaryTerm } from '../../data/glossary/index.ts';
import { LESSON_TITLES } from '../../data/lessons/titles.ts';
import { resolveSource } from '../../data/sources.ts';
import { useI18n } from '../../i18n/index.ts';
import { formatRoute } from '../../router/routes.ts';
import styles from './GlossaryEntry.module.css';

interface GlossaryEntryProps {
  term: GlossaryTerm;
  /** Whether the address names this word. */
  isCurrent: boolean;
}

/** Renders the entry. Its name is a link to itself, so that it can be shared; the name can also take the focus. */
export function GlossaryEntry({ term, isCurrent }: GlossaryEntryProps) {
  const { t, pick, language } = useI18n();
  const { id, name, meaning, region, sources } = term;
  const address = formatRoute({ tab: 'resources', page: 'glossary', term: id });
  const lessons = termLessons(term);
  const otherNames = term.alsoCalled?.[language];
  /** Notes the word in the address before the visitor leaves by a link, so that "back" leads to it again. */
  const remember = () => window.history.replaceState(window.history.state, '', address);
  return (
    <article id={`term-${id}`} aria-labelledby={`term-${id}-name`} aria-current={isCurrent ? 'true' : undefined} className={styles.entry}>
      <h3 id={`term-${id}-name`} tabIndex={-1}>
        <a href={address}>
          {pick(name)}
          {language === 'vi' && name.en !== name.vi && (
            <>
              {' '}
              <span lang="en">({name.en})</span>
            </>
          )}
        </a>
      </h3>
      <p className={styles.meaning}>{pick(meaning)}</p>
      {otherNames && <p className={styles.otherNames}>{t('glossary.alsoCalled', { names: otherNames.join(', ') })}</p>}
      {(region || lessons.length > 0) && (
        <ul className={styles.links}>
          {region && (
            <li>
              <a href={formatRoute({ tab: 'brain', region })} onClick={remember}>
                <BrainIcon />
                {t('glossary.seeRegion')}
              </a>
            </li>
          )}
          {lessons.map((lesson) => (
            <li key={lesson}>
              <a href={formatRoute({ tab: 'lessons', scene: lesson })} onClick={remember}>
                <LessonsIcon />
                {pick(LESSON_TITLES[lesson])}
              </a>
            </li>
          ))}
        </ul>
      )}
      <details className={styles.sources}>
        <summary>
          {t('glossary.sources', { count: sources.length })}
          <ChevronIcon />
        </summary>
        <ul>
          {sources.map(resolveSource).map(({ title, publisher, url }) => (
            <li key={url}>
              <ExternalLink url={url} title={title} />
              <span>{publisher}</span>
            </li>
          ))}
        </ul>
      </details>
    </article>
  );
}
