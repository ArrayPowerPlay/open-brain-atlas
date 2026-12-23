/**
 * Helper for tests that need one particular theme.
 */
import type { Page } from '@playwright/test';
import { THEME_STORAGE_KEY, type Theme } from '../../../src/theme/theme.ts';

/** Makes the page open as for a visitor who chose this theme on an earlier visit. Call it before the first `goto`. */
export async function chooseTheme(page: Page, theme: Theme) {
  await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [THEME_STORAGE_KEY, theme] as const);
}
