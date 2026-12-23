/**
 * Small button that opens the credits of the 3D model and the "not for medical use" notice.
 */
import { useRef, useState } from 'react';
import { CloseIcon, InfoIcon } from '../../../components/icons.tsx';
import { IconButton } from '../../../components/IconButton.tsx';
import { useI18n } from '../../../i18n/index.ts';
import styles from './ModelInfo.module.css';
import { CC_BY, CREDITS_URL, MODEL_SOURCES } from './modelSources.ts';

/** Renders the button and, once pressed, a card with sources and licences. Escape closes the card. */
export function ModelInfo() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  /** Closes the card and gives the focus back to the button. */
  const close = () => {
    setOpen(false);
    button.current?.focus();
  };

  return (
    // Escape is only a shortcut for the close button inside.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      className={styles.info}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return;
        event.stopPropagation();
        close();
      }}
    >
      <button
        ref={button}
        type="button"
        className={styles.button}
        aria-expanded={open}
        aria-label={t('brain.about.open')}
        title={t('brain.about.open')}
        onClick={() => setOpen(!open)}
      >
        <InfoIcon />
        <span className={styles.label}>{t('brain.about.open')}</span>
      </button>
      {open && (
        <section className={styles.card} aria-labelledby="model-info-title">
          <header>
            <h2 id="model-info-title">{t('brain.about.title')}</h2>
            <IconButton label={t('brain.panel.close')} onClick={close}>
              <CloseIcon />
            </IconButton>
          </header>
          <p>
            <strong>{t('brain.about.disclaimer')}</strong> {t('brain.about.intro')}
          </p>
          <p>{t('brain.about.cerebellum')}</p>
          <ul>
            {MODEL_SOURCES.map(({ title, authors, url, licence }) => (
              <li key={url}>
                <a href={url} lang="en">
                  {title}
                </a>
                <span lang="en">{authors}</span>
                <a href={licence.url}>{licence.name}</a>
              </li>
            ))}
          </ul>
          <p>
            {t('brain.about.licence')} <a href={CC_BY.url}>{CC_BY.name}</a>.{' '}
            <a href={CREDITS_URL}>{t('brain.about.credits')}</a>
          </p>
        </section>
      )}
    </div>
  );
}
