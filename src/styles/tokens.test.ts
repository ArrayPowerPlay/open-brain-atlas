/**
 * Checks that the two theme blocks in tokens.css stay in step with each other and with the toolbar colour,
 * and that text and edges stand out enough in both (WCAG 2 AA).
 */
import { describe, expect, it } from 'vitest';
import { THEME_COLORS } from '../theme/theme.ts';
import css from './tokens.css?raw';

/** Returns the custom properties declared in the block that belongs to one theme. */
function themeTokens(theme: string): Map<string, string> {
  const block = css.split(`[data-theme='${theme}'] {`)[1]?.split('\n}')[0] ?? '';
  return new Map([...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name = '', value = '']) => [name, value]));
}

/** Returns the WCAG relative luminance of a colour written as #rrggbb. */
function luminance(hex: string): number {
  if (!/^#[\da-f]{6}$/i.test(hex)) throw new Error(`Not a #rrggbb colour: "${hex}"`);
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((start) => {
    const share = parseInt(hex.slice(start, start + 2), 16) / 255;
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** Returns the WCAG contrast ratio (1–21) of two colours. */
function contrast(a: string, b: string): number {
  const [low = 0, high = 0] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

/** Colours that are drawn on top of each other: front, grounds, and the least contrast. Text needs 4.5, shapes need 3. */
const PAIRS: [front: string, grounds: string[], least: number][] = [
  ['--color-text', ['--color-bg', '--color-surface', '--color-surface-muted', '--color-accent-soft'], 4.5],
  ['--color-text-muted', ['--color-bg', '--color-surface', '--color-surface-muted'], 4.5],
  ['--color-accent', ['--color-bg', '--color-surface', '--color-accent-soft'], 4.5],
  ['--color-on-accent', ['--color-accent', '--color-accent-hover'], 4.5],
  ['--color-correct', ['--color-bg', '--color-surface', '--color-correct-soft'], 4.5],
  ['--color-wrong', ['--color-bg', '--color-surface', '--color-wrong-soft'], 4.5],
  ['--color-border-strong', ['--color-bg', '--color-surface'], 3],
  ['--color-focus', ['--color-bg', '--color-surface', '--color-surface-muted'], 3],
  ['--glass-rim', ['--color-bg', '--color-surface'], 3],
];

describe('design tokens', () => {
  it('defines the same names in the light and dark theme', () => {
    const light = [...themeTokens('light').keys()];
    expect(light).toContain('--color-text');
    expect([...themeTokens('dark').keys()]).toEqual(light);
  });

  it.each(['light', 'dark'] as const)('uses the %s page background for the browser toolbar', (theme) => {
    expect(themeTokens(theme).get('--color-bg')).toBe(THEME_COLORS[theme]);
  });

  it.each(['light', 'dark'] as const)('keeps text and edges readable in the %s theme', (theme) => {
    const tokens = themeTokens(theme);
    const tooWeak = PAIRS.flatMap(([front, grounds, least]) =>
      grounds
        .map((ground) => ({ pair: `${front} on ${ground}`, ratio: contrast(tokens.get(front) ?? '', tokens.get(ground) ?? '') }))
        .filter(({ ratio }) => ratio < least),
    );
    expect(tooWeak).toEqual([]);
  });
});
