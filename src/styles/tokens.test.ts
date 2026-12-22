/**
 * Checks that the two theme blocks in tokens.css stay in step with each other and with the toolbar colour.
 */
import { describe, expect, it } from 'vitest';
import { THEME_COLORS } from '../theme/theme.ts';
import css from './tokens.css?raw';

/** Returns the custom properties declared in the block that belongs to one theme. */
function themeTokens(theme: string): Map<string, string> {
  const block = css.split(`[data-theme='${theme}'] {`)[1]?.split('\n}')[0] ?? '';
  return new Map([...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name = '', value = '']) => [name, value]));
}

describe('design tokens', () => {
  it('defines the same names in the light and dark theme', () => {
    const light = [...themeTokens('light').keys()];
    expect(light).toContain('--color-text');
    expect([...themeTokens('dark').keys()]).toEqual(light);
  });

  it.each(['light', 'dark'] as const)('uses the %s page background for the browser toolbar', (theme) => {
    expect(themeTokens(theme).get('--color-bg')).toBe(THEME_COLORS[theme]);
  });
});
