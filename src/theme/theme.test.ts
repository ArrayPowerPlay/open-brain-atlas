/**
 * Tests for the light/dark theme, and for the copy of its rules that runs inline in index.html.
 */
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import indexHtml from '../../index.html?raw';
import { THEME_COLORS, THEME_STORAGE_KEY, useTheme } from './theme.ts';

/** Fakes the system colour scheme and returns a function that changes it. */
function mockSystemTheme(initiallyDark: boolean) {
  const query = Object.assign(new EventTarget(), { matches: initiallyDark });
  vi.spyOn(window, 'matchMedia').mockReturnValue(query as unknown as MediaQueryList);
  return (dark: boolean) => {
    query.matches = dark;
    query.dispatchEvent(new Event('change'));
  };
}

beforeEach(() => {
  localStorage.clear();
  document.head.innerHTML = '<meta name="theme-color" content="">';
});

describe('useTheme', () => {
  it('follows the system, live, until the visitor chooses', () => {
    const changeSystem = mockSystemTheme(false);
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('light');

    act(() => changeSystem(true));
    expect(result.current.theme).toBe('dark');

    act(() => result.current.setTheme('light'));
    expect(result.current.theme).toBe('light');
    act(() => changeSystem(false));
    act(() => changeSystem(true));
    expect(result.current.theme).toBe('light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('applies the theme to the page and to the browser toolbar', () => {
    mockSystemTheme(false);
    const { result } = renderHook(() => useTheme());
    act(() => result.current.setTheme('dark'));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(document.querySelector('meta[name=theme-color]')).toHaveAttribute('content', THEME_COLORS.dark);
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
    [null, false, 'light'],
    ['light', true, 'light'],
    ['dark', false, 'dark'],
    ['nonsense', true, 'dark'],
  ] as const)('stored %s with a dark system %s gives %s', (stored, systemDark, expected) => {
    if (stored) localStorage.setItem(THEME_STORAGE_KEY, stored);
    mockSystemTheme(systemDark);
    runInlineScript();
    expect(document.documentElement.dataset.theme).toBe(expected);
    expect(document.querySelector('meta[name=theme-color]')).toHaveAttribute('content', THEME_COLORS[expected]);
  });
});
