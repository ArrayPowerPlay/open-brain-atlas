/**
 * Tests for the application shell. The 3D scenes are mocked because jsdom has no WebGL;
 * real rendering is covered by the end-to-end tests.
 */
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { App } from './App.tsx';

vi.mock('../features/brain/scene/webgl.ts', () => ({ supportsWebGL: () => true }));

vi.mock('../features/brain/scene/BrainCanvas.tsx', () => ({
  default: () => <div data-testid="scene" />,
}));

vi.mock('../features/lessons/scenes/AnatomyStage.tsx', () => ({
  default: () => <div data-testid="stage" />,
}));

vi.mock('../features/facts/FactsPage.tsx', () => ({
  default: () => {
    throw new Error('chunk failed');
  },
}));

/** Compiles the lazy lessons page once up front: on a busy machine that alone can outlast the wait for its heading. */
beforeAll(async () => {
  await import('../features/lessons/LessonsPage.tsx');
}, 30_000);

/** Stands in for window.scrollTo, which jsdom does not implement. */
let scrollTo: MockInstance<typeof window.scrollTo>;

beforeEach(() => {
  localStorage.clear();
  window.location.hash = '';
  scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
});

describe('App', () => {
  it('shows the site title straight away and a loading message until the 3D scene arrives', async () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'Open Brain Atlas' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/loading/i);

    expect(await screen.findByTestId('scene')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('opens a tab: marks it current, retitles the page, moves focus and scrolls to the top', async () => {
    render(<App />);
    const nav = screen.getByRole('navigation');
    expect(within(nav).getAllByRole('link')).toHaveLength(7);
    expect(within(nav).getByRole('link', { name: '3D brain' })).toHaveAttribute('aria-current', 'page');
    expect(document.body).toHaveFocus();

    await userEvent.click(within(nav).getByRole('link', { name: 'Lessons' }));

    expect(await screen.findByRole('heading', { level: 1, name: /lessons/i })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Lessons' })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getByRole('link', { name: '3D brain' })).not.toHaveAttribute('aria-current');
    expect(document.title).toMatch(/lessons · Open Brain Atlas/i);
    expect(screen.getByRole('main')).toHaveFocus();
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('keeps the tabs that do not fit on a phone behind “More”, which closes in every usual way', async () => {
    window.location.hash = '#/quiz';
    render(<App />);
    const more = screen.getByRole('button', { name: 'More' });
    const panel = document.getElementById(more.getAttribute('aria-controls')!)!;
    expect(within(panel).getAllByRole('link').map((link) => link.textContent)).toEqual([
      expect.stringContaining('History'),
      expect.stringContaining('Facts'),
      expect.stringContaining('Resources'),
    ]);
    expect(more).toHaveAttribute('aria-expanded', 'false');
    expect(more).not.toHaveAttribute('aria-current');

    await userEvent.click(more);
    expect(more).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    expect(more).toHaveAttribute('aria-expanded', 'false');
    expect(more).toHaveFocus();

    await userEvent.click(more);
    await userEvent.click(document.body);
    expect(more).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(more);
    await userEvent.click(within(panel).getByRole('link', { name: 'Resources' }));
    expect(more).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => expect(more).toHaveAttribute('aria-current', 'true'));
  });

  it('keeps focus where it is when only the region changes inside the brain tab', async () => {
    render(<App />);
    await screen.findByTestId('scene');
    window.location.hash = '#/region/amygdala';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    expect(document.body).toHaveFocus();
  });

  it('switches language everywhere, including the page language and title', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Switch to Vietnamese' }));

    expect(screen.getByRole('link', { name: 'Não 3D' })).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute('lang', 'vi');
    expect(document.title).toBe('Não 3D · Open Brain Atlas');
  });

  it('sends an unknown address to the home page', async () => {
    window.location.hash = '#/nope';
    render(<App />);
    expect(await screen.findByTestId('scene')).toBeInTheDocument();
    await waitFor(() => expect(window.location.hash).toBe('#/'));
  });

  it('explains a page that failed to load, and other tabs still work', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    window.location.hash = '#/facts';
    render(<App />);
    expect(await screen.findByRole('alert')).toHaveTextContent(/didn’t load/i);
    expect(screen.getByRole('button', { name: 'Reload page' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: 'Quiz' }));
    expect(await screen.findByRole('heading', { level: 1, name: /quiz/i })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
