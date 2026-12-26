/**
 * Tests for the lesson page: the overview of the chapters, choosing a scene, the controls, the texts of each phase and the language switch.
 * Exact timing is covered by the clock tests; here frames are paused by default so that nothing moves on its own.
 */
import { Suspense, use } from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadArticle } from '../../data/lessons/articles/index.ts';
import { actionPotential, chapters, lessonScenes, openChapters, phaseRange, sceneDuration } from '../../data/lessons/index.ts';
import { hasChapterCheck } from '../../data/lessons/questions/index.ts';
import { App } from '../../app/App.tsx';
import LessonsPage from './LessonsPage.tsx';
import { requestSceneTime } from './pathway/pathwayState.ts';
import { drawings } from './scenes/index.ts';

const [firstScene, secondScene] = lessonScenes;
const FIRST = `#/lessons/${firstScene.id}`;

/** Opens the page at an address and waits for the article of the lesson. Without the wait, `act` holds back everything that happens after the first drawing. */
async function open(hash = '#/lessons') {
  window.location.hash = hash;
  return act(async () => {
    const page = render(<LessonsPage />);
    await loadArticle(hash.split('/').pop()!);
    return page;
  });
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

/** Waits for an address, which jsdom changes a moment later. */
const expectHash = (hash: string) => waitFor(() => expect(window.location.hash).toBe(hash));

/** Goes to another address on the open page. */
const goTo = (hash: string) =>
  act(async () => {
    window.location.hash = hash;
    await new Promise((done) => window.addEventListener('hashchange', done, { once: true }));
  });

describe('overview of the chapters', () => {
  it('shows each chapter that has scenes, with its description and all its scenes in order', async () => {
    await open();
    expect(screen.getByRole('heading', { level: 1, name: 'Lessons' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual(
      openChapters.map(({ title }) => title.en),
    );
    for (const chapter of openChapters) {
      const region = within(screen.getByRole('region', { name: chapter.title.en }));
      expect(region.getByText(chapter.description.en)).toBeInTheDocument();
      const expectedLinks = chapter.scenes.map(({ id }) => `#/lessons/${id}`);
      if (hasChapterCheck(chapter.id)) expectedLinks.push(`#/lessons/check/${chapter.id}`);
      expect(region.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(expectedLinks);
    }
    expect(screen.queryByRole('slider')).not.toBeInTheDocument();
  });

  it('does not mention chapters without scenes', async () => {
    await open();
    for (const { title } of chapters.filter(({ scenes }) => scenes.length === 0)) {
      expect(screen.queryByText(title.en)).not.toBeInTheDocument();
    }
  });

  it('marks exactly the scenes that go deeper', async () => {
    await open();
    expect(screen.getAllByRole('link', { name: /In more depth$/ }).map((link) => link.getAttribute('href'))).toEqual([
      '#/lessons/ltp-ltd', '#/lessons/hebbian-stdp',
    ]);
  });

  it('offers a start for newcomers', async () => {
    await open();
    expect(screen.getByRole('link', { name: 'Start with the first scene' })).toHaveAttribute('href', `#/lessons/${firstScene.id}`);
  });

  it('replaces an unknown scene', async () => {
    await open('#/lessons/no-such-scene');
    await expectHash('#/lessons');
    expect(screen.getByRole('heading', { level: 1, name: 'Lessons' })).toBeInTheDocument();
  });

  it('gives the focus to the title of an opened scene, and back to its link afterwards', async () => {
    await open();
    expect(document.title).toMatch(/^Lessons ·/);
    await goTo('#/lessons/synapse');
    expect(screen.getByRole('heading', { level: 1, name: 'Crossing a synapse' })).toHaveFocus();
    expect(document.title).toMatch(/^Crossing a synapse ·/);
    await goTo('#/lessons');
    expect(screen.getByRole('link', { name: 'Crossing a synapse' })).toHaveFocus();
    expect(document.title).toMatch(/^Lessons ·/);
  });
});

describe('menu of a scene', () => {
  const menu = () => within(screen.getByRole('navigation', { name: 'Scenes' }));

  it('opens the chapter of the scene and keeps the others closed', async () => {
    await open('#/lessons/action-potential');
    expect(menu().getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '#/lessons', ...openChapters[0]!.scenes.map(({ id }) => `#/lessons/${id}`),
    ]);
    expect(menu().getByRole('link', { current: 'page' })).toHaveTextContent('The nerve impulse (action potential)');
    const [first, second] = menu().getAllByRole('button', { name: /^Chapter \d/ });
    expect(first).toHaveAttribute('aria-expanded', 'true');
    expect(second).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(second!);
    expect(first).toHaveAttribute('aria-expanded', 'false');
    expect(menu().getByRole('link', { name: 'Crossing a synapse' })).toBeInTheDocument();
    await userEvent.click(second!);
    expect(second).toHaveAttribute('aria-expanded', 'false');
  });

  it('follows the scene into another chapter', async () => {
    await open('#/lessons/myelin');
    await goTo('#/lessons/synapse');
    expect(menu().getByRole('link', { current: 'page' })).toHaveTextContent('Crossing a synapse');
    expect(menu().queryByRole('link', { name: 'Parts of a neuron' })).not.toBeInTheDocument();
  });

  it('is a panel behind a button on small screens, closed by Escape, a click elsewhere or a choice', async () => {
    await open('#/lessons/action-potential');
    const button = () => screen.getByRole('button', { name: /^Choose a scene/ });
    expect(button()).toHaveAttribute('aria-expanded', 'false');
    expect(button()).toHaveAccessibleName(`Choose a scene. Now open: The nerve impulse (action potential), chapter 1, scene 3 of ${openChapters[0]!.scenes.length}`);
    await userEvent.click(button());
    expect(button()).toHaveAttribute('aria-expanded', 'true');
    menu().getByRole('link', { name: 'Parts of a neuron' }).focus();
    await userEvent.keyboard('{Escape}');
    expect(button()).toHaveAttribute('aria-expanded', 'false');
    expect(button()).toHaveFocus();

    await userEvent.click(button());
    await userEvent.click(screen.getByRole('heading', { level: 1 }));
    expect(button()).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(button());
    await userEvent.click(menu().getByRole('link', { name: 'Parts of a neuron' }));
    await expectHash('#/lessons/neuron-anatomy');
    expect(button()).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('scene', () => {
  it('says where it is and links to its neighbours, also across chapters', async () => {
    await open('#/lessons/myelin');
    expect(screen.getByRole('heading', { level: 1, name: 'Myelin and jumping signals' })).toBeInTheDocument();
    expect(screen.getByText('Chapter 1: Brain cells · Scene 4 of 5')).toBeInTheDocument();
    for (const name of [/^Previous/, 'Go to the previous scene: The nerve impulse (action potential)']) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', '#/lessons/action-potential');
    }
    for (const name of [/^Next/, "Go to the next scene: Glia, the brain's other cells"]) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', '#/lessons/glia');
    }
  });

  it('has no way back before the first and none onwards after the last', async () => {
    const { unmount } = await open(`#/lessons/${firstScene.id}`);
    expect(screen.queryByRole('link', { name: /previous/i })).not.toBeInTheDocument();
    unmount();
    await open(`#/lessons/${lessonScenes.at(-1)!.id}`);
    expect(screen.queryByRole('link', { name: /next/i })).not.toBeInTheDocument();
  });

  it('starts playing, and the button pauses and continues', async () => {
    await open(FIRST);
    await userEvent.click(screen.getByRole('button', { name: 'Pause' }));
    await userEvent.click(screen.getByRole('button', { name: 'Play' }));
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
  });

  it('uses the space bar on the picture to pause, but leaves it alone on the sliders', async () => {
    await open(FIRST);
    speed().focus();
    await userEvent.keyboard(' ');
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
    screen.getByRole('button', { name: /^Pause the animation/ }).focus();
    await userEvent.keyboard(' ');
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
  });

  it('explains the phase at the chosen moment', async () => {
    await open(`#/lessons/${actionPotential.id}`);
    setSlider(timeline(), phaseRange(actionPotential, 'peak').start + 1);
    expect(screen.getByText(/^Near \+30 mV/)).toBeVisible();
    expect(timeline()).toHaveAttribute('aria-valuetext', 'Step 4 of 7: Peak');
  });

  it('starts at normal speed, and the slider goes from half to double speed in steps of a quarter', async () => {
    await open(FIRST);
    expect(speed().value).toBe('1');
    expect(speed()).toHaveAttribute('aria-valuetext', '1×');
    expect([speed().min, speed().max, speed().step]).toEqual(['0.5', '2', '0.25']);
  });

  it('keeps the moment when the speed or the language changes', async () => {
    window.location.hash = FIRST;
    render(<App />);
    await screen.findByRole('slider', { name: 'Timeline' });
    setSlider(timeline(), 12);
    setSlider(speed(), 0.75);
    expect(speed()).toHaveAttribute('aria-valuetext', '0.75×');
    expect(timeline().value).toBe('12');
    await userEvent.click(screen.getByRole('button', { name: 'Switch to Vietnamese' }));
    expect(screen.getByRole<HTMLInputElement>('slider', { name: 'Thanh thời gian' }).value).toBe('12');
    expect(screen.getByRole<HTMLInputElement>('slider', { name: 'Tốc độ' }).value).toBe('0.75');
  });

  it('starts the next scene from zero at the speed already chosen', async () => {
    await open(FIRST);
    setSlider(timeline(), 12);
    setSlider(speed(), 1.5);
    act(() => {
      window.location.hash = `#/lessons/${secondScene.id}`;
    });
    await screen.findByRole('heading', { level: 1, name: secondScene.title.en });
    expect(timeline().value).toBe('0');
    expect(speed().value).toBe('1.5');
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
  });

  it('names what is simplified and links to the sources', async () => {
    await open(FIRST);
    expect(screen.getByRole('heading', { name: 'Simplified here' })).toBeInTheDocument();
    expect(screen.getByText(firstScene.simplified[0]!.en)).toBeInTheDocument();
    const readMore = within(screen.getByRole('heading', { name: 'Read more' }).parentElement!);
    expect(readMore.getByRole('link', { name: /Organization of Cell Types/ })).toHaveAttribute('href', expect.stringMatching(/^https:/));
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

describe('a link to a step', () => {
  it('opens the scene at that step, also when React has to draw the page twice before it appears', async () => {
    let finish = () => {};
    const waiting = new Promise<void>((resolve) => {
      finish = resolve;
    });
    /** Holds back the first drawing of the page, as a file that is still loading does. */
    function SlowPart() {
      use(waiting);
      return null;
    }
    const { start } = phaseRange(actionPotential, 'peak');
    requestSceneTime(actionPotential.id, start);
    window.location.hash = `#/lessons/${actionPotential.id}`;
    const page = await act(() =>
      Promise.resolve(
        render(
          <Suspense fallback="Loading">
            <LessonsPage />
            <SlowPart />
          </Suspense>,
        ),
      ),
    );
    expect(page.container).toHaveTextContent('Loading');
    await act(async () => {
      finish();
      await loadArticle(actionPotential.id);
    });
    expect(Number(timeline().value)).toBeCloseTo(start);

    // The step belongs to that one link: opened again in another way, the scene starts from its beginning.
    page.unmount();
    await open(`#/lessons/${actionPotential.id}`);
    expect(Number(timeline().value)).toBe(0);
  });
});
