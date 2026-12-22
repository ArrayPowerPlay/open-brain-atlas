/**
 * Site header: name, main navigation, language and theme buttons.
 * On narrow screens the same navigation is placed at the bottom, within reach of the thumb.
 */
import { IconButton } from '../components/IconButton.tsx';
import { MoonIcon, SunIcon } from '../components/icons.tsx';
import { useI18n } from '../i18n/index.ts';
import { formatRoute, type TabId } from '../router/routes.ts';
import { useTheme } from '../theme/theme.ts';
import styles from './Header.module.css';
import { TABS } from './tabs.ts';

/** Renders the five tab links and marks the current one. */
function MainNav({ currentTab }: { currentTab: TabId }) {
  const { t } = useI18n();
  return (
    <nav className={styles.nav} aria-label={t('nav.label')}>
      {TABS.map(({ id, Icon }) => (
        <a
          key={id}
          href={formatRoute({ tab: id })}
          className={styles.tab}
          aria-label={t(`nav.${id}`)}
          aria-current={id === currentTab ? 'page' : undefined}
        >
          <Icon />
          <span className={styles.fullLabel}>{t(`nav.${id}`)}</span>
          <span className={styles.shortLabel}>{t(`nav.${id}.short`)}</span>
        </a>
      ))}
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
