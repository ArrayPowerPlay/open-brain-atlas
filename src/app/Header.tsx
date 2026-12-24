/**
 * Site header: name, main navigation, language and theme buttons.
 * On narrow screens the same navigation is placed at the bottom, within reach of the thumb.
 */
import { useEffect, useRef, useState } from 'react';
import { IconButton } from '../components/IconButton.tsx';
import { MoonIcon, MoreIcon, SunIcon } from '../components/icons.tsx';
import { useI18n } from '../i18n/index.ts';
import { formatRoute, type TabId } from '../router/routes.ts';
import { useTheme } from '../theme/theme.ts';
import styles from './Header.module.css';
import { MAIN_TABS, TABS } from './tabs.ts';

interface TabLinkProps {
  tab: (typeof TABS)[number];
  isCurrent: boolean;
  /** Called when the tab is chosen, also when it is the open one. */
  onChoose?: () => void;
}

/** One tab of the navigation. */
function TabLink({ tab: { id, Icon }, isCurrent, onChoose }: TabLinkProps) {
  const { t } = useI18n();
  return (
    <a
      href={formatRoute({ tab: id })}
      className={styles.tab}
      aria-label={t(`nav.${id}`)}
      aria-current={isCurrent ? 'page' : undefined}
      onClick={onChoose}
    >
      <Icon />
      <span className={styles.fullLabel}>{t(`nav.${id}`)}</span>
      <span className={styles.shortLabel}>{t(`nav.${id}.short`)}</span>
    </a>
  );
}

/**
 * The tabs that a phone has no room for, in a small panel behind a button. On wide screens the style sheet removes the
 * button and puts these tabs in line with the others. The panel closes when a tab is chosen, with Escape, and with a
 * press or the focus elsewhere.
 */
function MoreTabs({ currentTab }: { currentTab: TabId }) {
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const tabs = TABS.slice(MAIN_TABS);

  useEffect(() => {
    if (!isOpen) return;
    /** Closes the panel after a press outside of it. */
    const onPointerDown = ({ target }: PointerEvent) => {
      if (!box.current?.contains(target as Node)) setIsOpen(false);
    };
    /** Closes the panel and returns to its button, so that the focus is not lost. */
    const onKeyDown = ({ key }: KeyboardEvent) => {
      if (key !== 'Escape') return;
      setIsOpen(false);
      button.current?.focus();
    };
    // While the event is still on its way down, because the 3D brain keeps some presses to itself.
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  return (
    <div
      ref={box}
      className={styles.more}
      onBlur={({ relatedTarget }) => {
        if (relatedTarget && !box.current?.contains(relatedTarget)) setIsOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        className={styles.moreButton}
        aria-expanded={isOpen}
        aria-controls="more-tabs"
        aria-current={tabs.some(({ id }) => id === currentTab) ? 'true' : undefined}
        onClick={() => setIsOpen(!isOpen)}
      >
        <MoreIcon />
        <span>{t('nav.more')}</span>
      </button>
      <div id="more-tabs" className={isOpen ? styles.openPanel : styles.panel}>
        {tabs.map((tab) => (
          <TabLink key={tab.id} tab={tab} isCurrent={tab.id === currentTab} onChoose={() => setIsOpen(false)} />
        ))}
      </div>
    </div>
  );
}

/** Renders the tabs and marks the current one. */
function MainNav({ currentTab }: { currentTab: TabId }) {
  const { t } = useI18n();
  return (
    <nav className={styles.nav} aria-label={t('nav.label')}>
      {TABS.slice(0, MAIN_TABS).map((tab) => (
        <TabLink key={tab.id} tab={tab} isCurrent={tab.id === currentTab} />
      ))}
      <MoreTabs currentTab={currentTab} />
    </nav>
  );
}

/** Button that switches between the two languages. It shows the code of the language it switches to. */
function LanguageButton() {
  const { language, setLanguage, t } = useI18n();
  const other = language === 'en' ? 'vi' : 'en';
  return (
    <IconButton label={t('settings.switchLanguage')} onClick={() => setLanguage(other)}>
      {other.toUpperCase()}
    </IconButton>
  );
}

/** Button that switches between the light and dark theme. It shows the theme it switches to. */
function ThemeButton() {
  const { theme, setTheme } = useTheme();
  const { t } = useI18n();
  const isDark = theme === 'dark';
  return (
    <IconButton
      label={t(isDark ? 'settings.useLightTheme' : 'settings.useDarkTheme')}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
    </IconButton>
  );
}

/** Renders the whole header. */
export function Header({ currentTab }: { currentTab: TabId }) {
  return (
    <header className={styles.header}>
      <a href={formatRoute({ tab: 'brain' })} className={styles.brand}>
        Open Brain Atlas
      </a>
      <MainNav currentTab={currentTab} />
      <div className={styles.settings}>
        <LanguageButton />
        <ThemeButton />
      </div>
    </header>
  );
}
