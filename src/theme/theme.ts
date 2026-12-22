/**
 * Light/dark theme: follows the system until the visitor chooses, then remembers the choice.
 * index.html contains a tiny inline copy of these rules, which sets the theme before the first paint.
 * theme.test.ts checks that both agree.
 */
import { useLayoutEffect } from 'react';
import { createPreference } from '../lib/preference.ts';

const THEMES = ['light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_STORAGE_KEY = 'oba-theme';

/** Browser toolbar colours. Keep equal to --color-bg in styles/tokens.css. */
export const THEME_COLORS: Record<Theme, string> = { light: '#f2f5f4', dark: '#10191d' };

/** Returns the media query that tells whether the system prefers dark. */
const darkQuery = () => window.matchMedia('(prefers-color-scheme: dark)');

const themePreference = createPreference<Theme>({
  key: THEME_STORAGE_KEY,
  values: THEMES,
  detect: () => (darkQuery().matches ? 'dark' : 'light'),
  watchDefault: (onChange) => {
    const query = darkQuery();
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  },
});

/** Hook that returns the current theme and a setter, and keeps the page's theme attribute up to date. */
export function useTheme() {
  const theme = themePreference.use();
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', THEME_COLORS[theme]);
  }, [theme]);
  return { theme, setTheme: themePreference.set };
}
