/**
 * One entry of the facts page. The short answer is always visible; the explanation and sources open below it.
 */
import type { ReactNode } from 'react';
import { ExternalLink } from '../../components/ExternalLink.tsx';
import { CheckIcon, ChevronIcon, CloseIcon, FactsIcon } from '../../components/icons.tsx';
import { getFactSources, type Fact } from '../../data/facts/index.ts';
import { useI18n } from '../../i18n/index.ts';
import { useVisitState } from '../../router/visits.ts';
import { MarkedText } from '../glossary/MarkedText.tsx';
import { markFact } from '../glossary/pageMarks.ts';
import styles from './FactEntry.module.css';

/** The icon and word that say what the sentence next to them is. */
function Label({ icon, children }: { icon: ReactNode; children: string }) {
  return (
    <span className={styles.label}>
      {icon}
      {children}
    </span>
  );
}

/** The sentence that sums up a fact, or the popular idea followed by what is known instead. */
function Answer({ fact }: { fact: Fact }) {
  const { t, pick } = useI18n();
  if (fact.kind === 'fact') {
    return (
      <h2 className={styles.fact}>
        <Label icon={<FactsIcon />}>{t('facts.statement')}</Label> <span>{pick(fact.statement)}</span>
      </h2>
    );
  }
  return (
    <>
      <h2 className={styles.claim}>
        <Label icon={<CloseIcon />}>{t('facts.claim')}</Label> <span>{pick(fact.claim)}</span>
      </h2>
      <p className={styles.reality}>
        <Label icon={<CheckIcon />}>{t('facts.reality')}</Label> <span>{pick(fact.reality)}</span>
      </p>
    </>
  );
}

/** Renders one entry. The native `details` works with the keyboard, and browsers can search inside it. */
export function FactEntry({ fact }: { fact: Fact }) {
  const { t, language } = useI18n();
  const [isOpen, setOpen] = useVisitState(`fact-${fact.id}`, false);
  return (
    <article className={styles.entry}>
      <Answer fact={fact} />
      <details className={styles.details} open={isOpen} onToggle={({ currentTarget }) => setOpen(currentTarget.open)}>
        <summary>
          {t('facts.explanation')}
          <ChevronIcon />
        </summary>
        <p>
          <MarkedText pieces={markFact(fact, language)} />
        </p>
        <h3>{t('facts.sources')}</h3>
        <ul>
          {getFactSources(fact).map(({ url, title, publisher }) => (
            <li key={url}>
              <ExternalLink url={url} title={title} />
              <span className={styles.publisher}>{publisher}</span>
            </li>
          ))}
        </ul>
      </details>
    </article>
  );
}
