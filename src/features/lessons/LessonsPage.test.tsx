/**
 * Tests for the lesson page: choosing a scene, the controls, the texts of each phase and the language switch.
 * Exact timing is covered by the clock tests; here frames are paused by default so that nothing moves on its own.
 */
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { lessonScenes, phaseRange, sceneDuration } from '../../data/lessons/index.ts';
import { App } from '../../app/App.tsx';
import LessonsPage from './LessonsPage.tsx';
import { drawings } from './scenes/index.ts';

const [firstScene, secondScene] = lessonScenes;

/** Opens the page at an address. */
function open(hash = '#/lessons') {
  window.location.hash = hash;
  return render(<LessonsPage />);
}

const timeline = () => screen.getByRole<HTMLInputElement>('slider', { name: 'Timeline' });
const speed = () => screen.getByRole<HTMLInputElement>('slider', { name: 'Speed' });

/** Drags a slider to a value. */
const setSlider = (slider: HTMLInputElement, value: number) => fireEvent.input(slider, { target: { value: String(value) } });

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1);
});

describe('LessonsPage', () => {
  it('opens the first scene by default and lists every scene as a link', () => {
    open();
    expect(screen.getByRole('heading', { level: 1, name: 'Lessons' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: firstScene.title.en })).toBeInTheDocument();
    const list = within(screen.getByRole('navigation', { name: 'Scenes' }));
    expect(list.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(
      lessonScenes.map(({ id }) => `#/lessons/${id}`),
    );
    expect(list.getByRole('link', { current: 'page' })).toHaveTextContent(firstScene.title.en);
  });

  it('opens the scene in the address and links to its neighbours', () => {
    open(`#/lessons/${secondScene.id}`);
    expect(screen.getByRole('heading', { level: 2, name: secondScene.title.en })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Previous/ })).toHaveAttribute('href', `#/lessons/${firstScene.id}`);
    expect(screen.getByRole('link', { name: /^Next/ })).toHaveAttribute('href', `#/lessons/${lessonScenes[2].id}`);
  });

  it('replaces an unknown scene with the first one', async () => {
    open('#/lessons/no-such-scene');
    await waitFor(() => expect(window.location.hash).toBe('#/lessons'));
  });

  it('starts playing, and the button pauses and continues', async () => {
    open();
    await userEvent.click(screen.getByRole('button', { name: 'Pause' }));
    await userEvent.click(screen.getByRole('button', { name: 'Play' }));
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
  });

  it('uses the space bar on the picture to pause, but leaves it alone on the sliders', async () => {
    open();
    speed().focus();
    await userEvent.keyboard(' ');
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
    screen.getByRole('button', { name: /^Pause the animation/ }).focus();
    await userEvent.keyboard(' ');
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
  });

  it('explains the phase at the chosen moment', () => {
    open(`#/lessons/${secondScene.id}`);
    setSlider(timeline(), phaseRange(secondScene, 'peak').start + 1);
    expect(screen.getByText(/^Near \+30 mV/)).toBeVisible();
    expect(timeline()).toHaveAttribute('aria-valuetext', 'Step 4 of 7: Peak');
  });

  it('keeps the moment when the speed or the language changes', async () => {
    window.location.hash = '#/lessons';
    render(<App />);
    await screen.findByRole('slider', { name: 'Timeline' });
    setSlider(timeline(), 12);
    setSlider(speed(), 0.2);
    expect(speed()).toHaveAttribute('aria-valuetext', '0.2×');
    expect(timeline().value).toBe('12');
    await userEvent.click(screen.getByRole('button', { name: 'Switch to Vietnamese' }));
    expect(screen.getByRole<HTMLInputElement>('slider', { name: 'Tiến trình' }).value).toBe('12');
    expect(screen.getByRole<HTMLInputElement>('slider', { name: 'Tốc độ' }).value).toBe('0.2');
  });

  it('starts the next scene from zero at the speed already chosen', async () => {
    open();
    setSlider(timeline(), 12);
    setSlider(speed(), 0.3);
    act(() => {
      window.location.hash = `#/lessons/${secondScene.id}`;
    });
    await screen.findByRole('heading', { level: 2, name: secondScene.title.en });
    expect(timeline().value).toBe('0');
    expect(speed().value).toBe('0.3');
    expect(screen.getByRole('heading', { level: 2 })).toHaveFocus();
  });

  it('names what is simplified and links to the sources', () => {
    open();
    expect(screen.getByRole('heading', { name: 'Simplified here' })).toBeInTheDocument();
    expect(screen.getByText(firstScene.simplified[0]!.en)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Organization of Cell Types/ })).toHaveAttribute('href', expect.stringMatching(/^https:/));
  });
});

describe('scene drawings', () => {
  const cases = lessonScenes.flatMap((scene) => [false, true].map((compact) => [scene.id, compact, scene] as const));

  it.each(cases)('%s (compact: %s) depends only on the time', (id, compact, scene) => {
    const { Scene } = drawings[id];
    /** Returns the drawing at a moment, without the ids that React generates. */
    const draw = (time: number) => {
      const { container, unmount } = render(<svg><Scene time={time} compact={compact} /></svg>);
      const html = container.innerHTML.replace(/_r_\w+_/g, 'id');
      unmount();
      return html;
    };
    const duration = sceneDuration(scene);
    const moments = Array.from({ length: 13 }, (_, step) => (duration * step) / 12);
    const pictures = moments.map(draw);
    expect([...moments].reverse().map(draw).reverse()).toEqual(pictures);
    expect(new Set(pictures).size).toBe(pictures.length);
    expect(pictures.join('')).not.toMatch(/NaN|undefined|Infinity/);
  });
});
