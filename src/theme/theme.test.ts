/**
 * Tests for the light/dark theme, and for the copy of its rules that runs inline in index.html.
 */
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import indexHtml from '../../index.html?raw';
import { THEME_COLORS, THEME_STORAGE_KEY, useTheme } from './theme.ts';

/** Fakes a system whose colour scheme is light or dark. The site must not care. */
function mockSystemTheme(dark: boolean) {
  const query = Object.assign(new EventTarget(), { matches: dark });
  vi.spyOn(window, 'matchMedia').mockReturnValue(query as unknown as MediaQueryList);
}

beforeEach(() => {
  localStorage.clear();
  document.head.innerHTML = '<meta name="theme-color" content="">';
});

describe('useTheme', () => {
  it.each([false, true])('starts dark when the system is dark: %s', (systemDark) => {
    mockSystemTheme(systemDark);
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it('remembers the choice of the visitor', () => {
    const { result, unmount } = renderHook(() => useTheme());
    act(() => result.current.setTheme('light'));
    expect(result.current.theme).toBe('light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    unmount();
    expect(renderHook(() => useTheme()).result.current.theme).toBe('light');
  });

  it('applies the theme to the page and to the browser toolbar', () => {
    const { result } = renderHook(() => useTheme());
    for (const theme of ['light', 'dark'] as const) {
      act(() => result.current.setTheme(theme));
      expect(document.documentElement.dataset.theme).toBe(theme);
      expect(document.querySelector('meta[name=theme-color]')).toHaveAttribute('content', THEME_COLORS[theme]);
    }
  });
});

describe('inline theme script in index.html', () => {
  /** Runs the real inline script from index.html against the test page. */
  function runInlineScript() {
    const script = /<script>([\s\S]*?)<\/script>/.exec(indexHtml)?.[1];
    if (!script) throw new Error('index.html has no inline script');
    window.eval(script);
  }

  it.each([
    [null, true, 'dark'],
    [null, false, 'dark'],
    ['light', true, 'light'],
    ['dark', false, 'dark'],
    ['nonsense', false, 'dark'],
  ] as const)('stored %s with a dark system %s gives %s', (stored, systemDark, expected) => {
    if (stored) localStorage.setItem(THEME_STORAGE_KEY, stored);
    mockSystemTheme(systemDark);
    runInlineScript();
    expect(document.documentElement.dataset.theme).toBe(expected);
    expect(document.querySelector('meta[name=theme-color]')).toHaveAttribute('content', THEME_COLORS[expected]);
  });

  it('starts dark when the browser blocks storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    runInlineScript();
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('has the dark toolbar colour in the page itself', () => {
    expect(indexHtml).toContain(`<meta name="theme-color" content="${THEME_COLORS.dark}" />`);
  });
});
