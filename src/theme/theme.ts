/**
 * Light/dark theme: dark until the visitor chooses, then the choice is remembered. The system's own setting is not
 * used: the pictures are designed for a dark ground first.
 * index.html contains a tiny inline copy of these rules, which sets the theme before the first paint.
 * theme.test.ts checks that both agree.
 */
import { useLayoutEffect } from 'react';
import { createPreference } from '../lib/preference.ts';

const THEMES = ['light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_STORAGE_KEY = 'oba-theme';

/** Browser toolbar colours. Keep equal to --color-bg in styles/tokens.css. */
export const THEME_COLORS: Record<Theme, string> = { light: '#f2f5f4', dark: '#0a1024' };

const themePreference = createPreference<Theme>({ key: THEME_STORAGE_KEY, values: THEMES, detect: () => 'dark' });

/** Hook that returns the current theme and a setter, and keeps the page's theme attribute up to date. */
export function useTheme() {
  const theme = themePreference.use();
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', THEME_COLORS[theme]);
  }, [theme]);
  return { theme, setTheme: themePreference.set };
}
