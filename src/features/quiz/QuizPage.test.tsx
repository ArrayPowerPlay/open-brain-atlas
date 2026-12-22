/**
 * Component tests for the quiz: choosing a mode, answering with mouse and keyboard, results, saved progress and
 * languages. The 3D scene is replaced by a stand-in that shows what it was asked to draw.
 */
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { functionQuestions } from '../../data/quiz/index.ts';
import { displayName, getRegion, isRegionId, LAYERS, REGIONS, type RegionId } from '../../data/regions/index.ts';
import type { BrainCanvasProps } from '../brain/scene/BrainCanvas.tsx';
import { supportsWebGL } from '../brain/scene/webgl.ts';
import { findRegion } from './engine/findRegion.ts';
import { ROUND_LENGTH } from './engine/round.ts';
import QuizPage from './QuizPage.tsx';
import { PROGRESS_KEY, ROUND_KEY } from './state/quizState.ts';

vi.mock('../brain/scene/webgl.ts', () => ({ supportsWebGL: vi.fn(() => true) }));

vi.mock('../brain/scene/BrainCanvas.tsx', () => ({
  default: ({ highlighted, focus, palette, label, visibleLayers, keptRegions, getHoverLabel, onRegionClick }: BrainCanvasProps) => (
    <div
      data-testid="scene"
      aria-label={label}
      data-highlighted={highlighted?.join()}
      data-focus={focus ?? ''}
      data-palette={palette}
      data-tells-names={getHoverLabel !== undefined}
      data-layers={visibleLayers.join()}
      data-kept={keptRegions?.join()}
    >
      {onRegionClick &&
        REGIONS.map(({ id }) => <button key={id} data-testid={`click-${id}`} onClick={() => onRegionClick(id)} />)}
    </div>
  ),
}));

/** Opens an address the way a link or the back button would. */
function goTo(hash: string) {
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}

/** Renders the quiz at an address. */
function open(hash = '#/quiz') {
  window.location.hash = hash;
  return render(<QuizPage />);
}

const options = () => within(screen.getByRole('list')).getAllByRole('button');
const nextButton = () => screen.getByRole('button', { name: /Next question|See your result/ });

/** Returns the written question on screen. */
function currentQuestion() {
  const text = screen.getByRole('heading', { level: 2 }).textContent;
  const found = functionQuestions.find(({ prompt }) => prompt.en === text || prompt.vi === text);
  if (!found) throw new Error(`Not a written question: ${text}`);
  return found;
}

/** Answers the written question on screen. */
async function answerWritten(correct: boolean) {
  const question = currentQuestion();
  const right = question.options.find(({ id }) => id === question.answer)?.text.en;
  const button = options().find((option) => option.textContent?.replace(/^\d/, '') === right);
  const wrong = options().find((option) => option !== button);
  const chosen = correct ? button : wrong;
  if (!chosen) throw new Error('Option not found');
  await userEvent.click(chosen);
  return question;
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  localStorage.setItem('oba-language', 'en');
  vi.mocked(supportsWebGL).mockReturnValue(true);
  window.scrollTo = vi.fn();
});

describe('list of modes', () => {
  it('shows only the finished modes, each with a link', () => {
    open();
    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['#/quiz/name-region', '#/quiz/find-region', '#/quiz/by-function']);
    expect(links[0]).toHaveTextContent('20 regions');
    expect(links[2]).toHaveTextContent('100 questions');
    expect(screen.queryByRole('button', { name: 'Delete my progress' })).not.toBeInTheDocument();
  });

  it('replaces an unknown mode by the list', async () => {
    open('#/quiz/left-brain');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Brain quiz');
    await waitFor(() => expect(window.location.hash).toBe('#/quiz'));
  });

  it('shows progress and an open round, and deletes both only after a confirmation', async () => {
    open('#/quiz/by-function');
    await answerWritten(true);
    goTo('#/quiz');
    const link = screen.getByRole('link', { name: /Guess by function/ });
    expect(link).toHaveTextContent('1 of 100 questions learned');
    expect(link).toHaveTextContent('round in progress, 1 of 10 answered');

    await userEvent.click(screen.getByRole('button', { name: 'Delete my progress' }));
    expect(screen.getByRole('button', { name: 'Keep it' })).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Keep it' }));
    expect(link).toHaveTextContent('1 of 100');
    await userEvent.click(screen.getByRole('button', { name: 'Delete my progress' }));
    await userEvent.click(screen.getByRole('button', { name: 'Delete progress' }));
    expect(link).toHaveTextContent('100 questions');
    expect(link).not.toHaveTextContent('round in progress');
    expect(localStorage.getItem(PROGRESS_KEY)).toBeNull();
  });
});

describe('guess by function', () => {
  it('explains a right answer, with sources and a link to the region', async () => {
    open('#/quiz/by-function');
    expect(options()).toHaveLength(4);
    const question = await answerWritten(true);
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('That’s right');
    expect(status).toHaveTextContent(question.explanation.en);
    expect(screen.getByRole('link', { name: /^Explore/ })).toHaveAttribute('href', `#/region/${question.regionId}`);
    expect(screen.getByRole('heading', { name: 'Sources' })).toBeInTheDocument();
    for (const option of screen.getAllByRole('listitem').flatMap((item) => within(item).queryAllByRole('button'))) {
      expect(option).toBeDisabled();
    }
  });

  it('marks both the wrong choice and the right answer in words', async () => {
    open('#/quiz/by-function');
    const question = await answerWritten(false);
    expect(screen.getByRole('status')).toHaveTextContent('Not quite');
    expect(screen.getByRole('button', { name: /\(your answer, not right\)/ })).toBeInTheDocument();
    const right = question.options.find(({ id }) => id === question.answer)?.text.en ?? '';
    expect(screen.getByRole('button', { name: /\(right answer\)/ })).toHaveTextContent(right);
  });

  it('is played with the keyboard alone: a number chooses, Enter goes on', async () => {
    open('#/quiz/by-function');
    const first = currentQuestion();
    await userEvent.keyboard('5');
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    await userEvent.keyboard('2');
    expect(screen.getByRole('status')).not.toBeEmptyDOMElement();
    expect(nextButton()).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(currentQuestion()).not.toBe(first);
    expect(screen.getByRole('heading', { level: 2 })).toHaveFocus();
    await userEvent.keyboard('1');
    act(() => nextButton().blur());
    await userEvent.keyboard('{Enter}');
    expect(screen.getByText(/Question 3 of 10/)).toBeInTheDocument();
  });

  it('asks a missed question again in the same round, and ends with a score and the missed regions', async () => {
    open('#/quiz/by-function');
    const missed = currentQuestion();
    for (let turn = 0; turn < ROUND_LENGTH; turn += 1) {
      if (turn === 4) expect(currentQuestion()).toBe(missed);
      await answerWritten(turn !== 0);
      await userEvent.click(nextButton());
    }
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('9 of 10 right');
    expect(screen.getByRole('heading', { level: 2 })).toHaveFocus();
    const review = within(screen.getByRole('list')).getAllByRole('link');
    expect(review.map((link) => link.getAttribute('href'))).toEqual([`#/region/${missed.regionId}`]);

    await userEvent.click(screen.getByRole('button', { name: 'Play another round' }));
    expect(screen.getByText(/Question 1 of 10/)).toBeInTheDocument();
  });

  it('keeps the question and the order of its answers in the other language', () => {
    open('#/quiz/by-function');
    const question = currentQuestion();
    const order = options().map((option) => option.textContent?.replace(/^\d/, ''));
    act(() => {
      localStorage.setItem('oba-language', 'vi');
      window.dispatchEvent(new StorageEvent('storage'));
    });
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(question.prompt.vi);
    const translated = options().map((option) => option.textContent?.replace(/^\d/, ''));
    expect(translated).toEqual(order.map((text) => question.options.find((option) => option.text.en === text)?.text.vi));
  });

  it('comes back to the same answered question after a visit elsewhere', async () => {
    const view = open('#/quiz/by-function');
    const question = await answerWritten(false);
    view.unmount();
    open('#/quiz/by-function');
    expect(currentQuestion()).toBe(question);
    expect(screen.getByRole('status')).toHaveTextContent('Not quite');
  });

  it('still works when storage is blocked or holds nonsense', async () => {
    localStorage.setItem(PROGRESS_KEY, '{"version":1,"decks":{"by-function":{"answered":1,"cards":{"gone":{"box":0,"due":0}}}}}');
    sessionStorage.setItem(`${ROUND_KEY}by-function`, '{"question":{"cardId":"gone"}}');
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    open('#/quiz/by-function');
    await answerWritten(true);
    await userEvent.click(nextButton());
    expect(screen.getByText(/Question 2 of 10/)).toBeInTheDocument();
    setItem.mockRestore();
    // Leaves nothing in memory for the next test.
    goTo('#/quiz');
    await userEvent.click(screen.getByRole('button', { name: 'Delete my progress' }));
    await userEvent.click(screen.getByRole('button', { name: 'Delete progress' }));
  });
});

describe('find the region', () => {
  /** Opens the mode with a chosen region, by saving a round that asks for it. */
  async function ask(id: RegionId) {
    const question = findRegion.build(id, () => 0.5);
    sessionStorage.setItem(
      `${ROUND_KEY}find-region`,
      JSON.stringify({ question, chosen: null, results: [], finished: false }),
    );
    open('#/quiz/find-region');
    return screen.findByTestId('scene');
  }
  const confirm = () => screen.getByRole('button', { name: 'Choose this region' });
  const verdict = () => screen.getAllByRole('status').at(-1);

  it('gives nothing away, and answers only after the mark is confirmed', async () => {
    const scene = await ask('frontal-lobe');
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Find this region: Frontal lobe');
    expect(scene).toHaveAttribute('data-palette', 'neutral');
    expect(scene).toHaveAttribute('data-tells-names', 'false');
    expect(scene).toHaveAttribute('data-highlighted', '');
    expect(scene).toHaveAttribute('data-focus', '');
    expect(screen.getByRole('button', { name: 'Mark a region on the brain' })).toBeDisabled();
    await userEvent.click(screen.getByTestId('click-insula'));
    await userEvent.click(screen.getByTestId('click-motor-cortex'));
    expect(scene).toHaveAttribute('data-highlighted', 'motor-cortex');
    expect(verdict()).toBeEmptyDOMElement();
    // A part of the lobe is right.
    await userEvent.click(confirm());
    expect(verdict()).toHaveTextContent('That’s right');
    expect(scene).toHaveAttribute('data-highlighted', 'frontal-lobe');
    expect(scene).toHaveAttribute('data-focus', 'frontal-lobe');
    expect(scene).toHaveAttribute('data-palette', 'regions');
    expect(screen.queryByTestId('click-insula')).not.toBeInTheDocument();
  });

  it('names the region chosen by mistake, and starts the next question with a closed brain', async () => {
    const scene = await ask('motor-cortex');
    await userEvent.click(screen.getByTestId('click-frontal-lobe'));
    await userEvent.click(confirm());
    expect(verdict()).toHaveTextContent('Not quite');
    expect(verdict()).toHaveTextContent('You chose: Frontal lobe. The region asked for is only one part of it.');
    expect(verdict()).toHaveTextContent('Asked for: Motor cortex.');
    await userEvent.click(nextButton());
    expect(scene).toHaveAttribute('data-highlighted', '');
    expect(scene).toHaveAttribute('data-layers', LAYERS.join());
    expect(screen.getByRole('slider')).toHaveValue('0');
  });

  it('peels layers, keeps the hidden cortex one step longer, and drops a mark that was peeled off', async () => {
    const scene = await ask('insula');
    await userEvent.click(screen.getByTestId('click-temporal-lobe'));
    fireEvent.change(screen.getByRole('slider'), { target: { value: '1' } });
    expect(scene).toHaveAttribute('data-kept', 'insula,cingulate-cortex');
    expect(scene).toHaveAttribute('data-highlighted', '');
    await userEvent.click(screen.getByTestId('click-insula'));
    expect(scene).toHaveAttribute('data-highlighted', 'insula');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '2' } });
    expect(scene).toHaveAttribute('data-kept', '');
    expect(scene).toHaveAttribute('data-highlighted', '');
  });

  it('can be answered with four descriptions instead of the brain', async () => {
    await ask('pons');
    await userEvent.click(screen.getByRole('button', { name: 'Answer without the 3D brain' }));
    expect(options()).toHaveLength(4);
    await userEvent.click(screen.getByRole('button', { name: /bulging middle part of the brainstem/ }));
    expect(verdict()).toHaveTextContent('That’s right');
  });
});

describe('name the region', () => {
  it('lights up a region without giving it away, then shows its name, place and own colour', async () => {
    open('#/quiz/name-region');
    const scene = await screen.findByTestId('scene');
    const id = scene.dataset.highlighted;
    if (!isRegionId(id)) throw new Error('No region is lit');
    expect(scene).toHaveAttribute('data-focus', id);
    expect(scene).toHaveAttribute('data-palette', 'neutral');
    expect(scene).toHaveAttribute('data-tells-names', 'false');
    const names = options().map((option) => option.textContent?.replace(/^\d/, '') ?? '');
    expect(names).toContain(displayName(id, 'en'));
    const { parent } = getRegion(id);
    if (parent) expect(names).not.toContain(displayName(parent, 'en'));

    await userEvent.keyboard(String(names.indexOf(displayName(id, 'en')) + 1));
    expect(screen.getByRole('status')).toHaveTextContent(`That’s right${displayName(id, 'en')}.`);
    expect(scene).toHaveAttribute('data-palette', 'regions');
    await userEvent.keyboard('{Enter}');
    expect(screen.getByTestId('scene')).toBe(scene);
    expect(scene).toHaveAttribute('data-palette', 'neutral');
    expect(scene.dataset.highlighted).not.toBe(id);
  });

  it('offers the other mode when the browser has no 3D graphics', () => {
    vi.mocked(supportsWebGL).mockReturnValue(false);
    open('#/quiz/name-region');
    expect(screen.getByRole('heading', { name: 'This mode needs the 3D brain' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Play “Guess by function”' })).toHaveAttribute('href', '#/quiz/by-function');
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});
