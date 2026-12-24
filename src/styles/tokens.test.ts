/**
 * Checks that the two theme blocks in tokens.css stay in step with each other and with the toolbar colour,
 * that every token in use exists, and that text and edges stand out enough in both (WCAG 2 AA).
 */
import { readdirSync, readFileSync } from 'node:fs';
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

/** Returns how different two colours look: their distance in the OKLab colour space, where black and white are 1 apart. */
function difference(a: string, b: string): number {
  /** Converts #rrggbb to lightness, green–red and blue–yellow. */
  const toLab = (hex: string) => {
    const [r = 0, g = 0, b = 0] = [1, 3, 5].map((start) => {
      const share = parseInt(hex.slice(start, start + 2), 16) / 255;
      return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
    });
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [
      0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    ];
  };
  const [first, second] = [toLab(a), toLab(b)];
  return Math.hypot(...first.map((value, index) => value - (second[index] ?? 0)));
}

/** Colours that are drawn on top of each other: front, grounds, and the least contrast. Text needs 4.5, shapes need 3. */
const PAIRS: [front: string, grounds: string[], least: number][] = [
  ['--color-text', ['--color-bg', '--color-surface', '--color-surface-muted', '--color-accent-soft'], 4.5],
  ['--color-text-muted', ['--color-bg', '--color-surface', '--color-surface-muted'], 4.5],
  ['--color-accent', ['--color-bg', '--color-surface', '--color-accent-soft'], 4.5],
  ['--color-on-accent', ['--color-accent', '--color-accent-hover'], 4.5],
  ['--color-correct', ['--color-bg', '--color-surface', '--color-correct-soft'], 4.5],
  ['--color-wrong', ['--color-bg', '--color-surface', '--color-wrong-soft'], 4.5],
  ['--color-partly', ['--color-bg', '--color-surface', '--color-partly-soft'], 4.5],
  ['--color-debated', ['--color-bg', '--color-surface', '--color-debated-soft'], 4.5],
  ['--color-border-strong', ['--color-bg', '--color-surface'], 3],
  ['--color-focus', ['--color-bg', '--color-surface', '--color-surface-muted'], 3],
  ['--glass-rim', ['--color-bg', '--color-surface'], 3],
];

/** Returns the text of all files of the site with one of the endings, by their path. */
const sources = (...endings: string[]): Map<string, string> =>
  new Map(
    readdirSync('src', { recursive: true, encoding: 'utf8' })
      .filter((path) => endings.some((ending) => path.endsWith(ending)))
      .map((path) => [path, readFileSync(`src/${path}`, 'utf8')]),
  );

describe('design tokens', () => {
  it('are defined wherever a style sheet uses one without a fallback', () => {
    // Some are set by a component for its own style sheet.
    const known = new Set([...[...sources('.css', '.tsx').values()].join('\n').matchAll(/(--[\w-]+)['"]?(?: as string)?\]?\s*:|setProperty\(\s*['"](--[\w-]+)/g)].map(([, declared, set]) => declared ?? set));
    const sheets = [...sources('.css')];
    const missing = sheets.flatMap(([path, sheet]) =>
      [...sheet.matchAll(/var\((--[\w-]+)\s*\)/g)].map(([, name = '']) => name).filter((name) => !known.has(name)).map((name) => `${name} in ${path}`),
    );
    expect(sheets.length).toBeGreaterThan(20);
    expect(missing).toEqual([]);
  });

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

  describe('brain regions', () => {
    const regions = [...css.matchAll(/(--region-\d+):\s*(#[\da-f]{6});/g)].map(([, name = '', color = '']) => ({ name, color }));

    it('stand out from the page in both themes', () => {
      expect(regions).toHaveLength(20);
      const ratios = (theme: string) => regions.map(({ color }) => contrast(color, themeTokens(theme).get('--color-bg') ?? ''));
      expect(Math.min(...ratios('light'))).toBeGreaterThanOrEqual(1.74);
      expect(Math.min(...ratios('dark'))).toBeGreaterThanOrEqual(3.5);
    });

    it('can be told from each other', () => {
      const tooClose = regions.flatMap((one, index) =>
        regions
          .slice(index + 1)
          .filter((other) => difference(one.color, other.color) < 0.083)
          .map((other) => `${one.name} and ${other.name}`),
      );
      expect(tooClose).toEqual([]);
    });
  });
});
