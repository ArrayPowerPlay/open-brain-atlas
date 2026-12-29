/**
 * Component tests for the quiz: choosing a mode, answering with mouse and keyboard, results, saved progress and
 * languages. The 3D scene is replaced by a stand-in that shows what it was asked to draw.
 */
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { lessonScenes, type ChapterId } from '../../data/lessons/index.ts';
import { allChapterQuestions, questionsForChapter } from '../../data/lessons/questions/index.ts';
import { functionQuestions } from '../../data/quiz/index.ts';
import { displayName, getRegion, isRegionId, LAYERS, REGIONS, type RegionId } from '../../data/regions/index.ts';
import type { BrainCanvasProps } from '../brain/scene/BrainCanvas.tsx';
import { supportsWebGL } from '../brain/scene/webgl.ts';
import { byFunction } from './engine/byFunction.ts';
import { findRegion } from './engine/findRegion.ts';
import { figureOf, hiddenLabels } from './engine/hiddenLabels.ts';
import { ROUND_LENGTH, type Round } from './engine/round.ts';
import { PATHWAY_KEY } from '../lessons/pathway/pathwayState.ts';
import QuizPage from './QuizPage.tsx';
import { SCOPE_KEY } from './state/lessonScope.ts';
import { PROGRESS_KEY, ROUND_KEY } from './state/quizState.ts';

vi.mock('../brain/scene/webgl.ts', () => ({ supportsWebGL: vi.fn(() => true) }));

/** Numbers the opening views in the order they appear; the camera flies there whenever another one is passed. */
const homeNumber = vi.hoisted(() => {
  const seen: object[] = [];
  return (home: object) => {
    if (!seen.includes(home)) seen.push(home);
    return seen.indexOf(home);
  };
});

vi.mock('../brain/scene/BrainCanvas.tsx', () => ({
  default: ({
    highlighted,
    focus,
    palette,
    label,
    visibleLayers,
    keptRegions,
    getHoverLabel,
    onRegionClick,
    onTissueClick,
    markers,
    missed,
    home,
  }: BrainCanvasProps) => (
    <div
      data-testid="scene"
      aria-label={label}
      data-highlighted={highlighted?.join()}
      data-focus={focus ?? ''}
      data-palette={palette}
      data-tells-names={getHoverLabel !== undefined}
      data-layers={visibleLayers.join()}
      data-kept={keptRegions?.join()}
      data-missed={missed ?? ''}
      data-home={home ? homeNumber(home) : ''}
    >
      {onRegionClick &&
        REGIONS.map(({ id }) => <button key={id} data-testid={`click-${id}`} onClick={() => onRegionClick(id)} />)}
      {onTissueClick && <button data-testid="click-tissue" onClick={onTissueClick} />}
      {markers?.map(({ regionId, content, active }) => (
        <div key={regionId} data-testid={`marker-${regionId}`} data-active={active}>
          {content}
        </div>
      ))}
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

/** Opens a mode whose round is over, with a number of right answers. */
function openFinished(mode: 'by-function' | 'hidden-labels', points: number) {
  const source = mode === 'by-function' ? byFunction : hiddenLabels;
  const question = source.build(source.cards[0]?.id ?? '', () => 0);
  const results = Array.from({ length: ROUND_LENGTH }, (_, index) => ({ regionId: question.regionId, correct: index < points }));
  const round: Round = { question, chosen: question.answer, results, finished: true };
  sessionStorage.setItem(`${ROUND_KEY}${mode}`, JSON.stringify(round));
  open(`#/quiz/${mode}`);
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
  it('shows the five modes, each with a link', () => {
    open();
    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '#/quiz/name-region',
      '#/quiz/find-region',
      '#/quiz/hidden-labels',
      '#/quiz/by-function',
      '#/quiz/lessons',
    ]);
    expect(links[0]).toHaveTextContent('20 regions');
    expect(links[2]).toHaveTextContent('20 regions');
    expect(links[3]).toHaveTextContent('100 questions');
    expect(links[4]).toHaveTextContent(`${allChapterQuestions.length} questions`);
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
    expect(status.textContent).toContain(question.explanation.en);
    expect(screen.getByRole('link', { name: /^Explore/ })).toHaveAttribute('href', `#/region/${question.regionId}`);
    expect(screen.getByRole('heading', { name: 'Sources' })).toBeInTheDocument();
    const [source] = screen.getAllByRole('link', { name: /\(opens in a new tab\)$/ });
    expect(source).toHaveAttribute('target', '_blank');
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

  it.each([
    [10, 'You got every single one'],
    [9, 'Nicely done'],
    [7, 'Nicely done'],
    [6, 'You know some of these'],
    [4, 'You know some of these'],
    [3, 'That was a hard round'],
    [1, 'That was a hard round'],
    [0, 'That was a hard round'],
  ])('comments honestly on %i of 10 right', (points, comment) => {
    openFinished('by-function', points);
    expect(screen.getByText(new RegExp(comment))).toBeInTheDocument();
  });

  it.each([
    [10, 'You remembered every name'],
    [7, 'You remembered most of the names'],
    [5, 'You remembered some of the names'],
    [1, 'Most of these names haven’t stuck yet'],
  ])('comments on %i of 10 names that the visitor remembered', (points, comment) => {
    openFinished('hidden-labels', points);
    expect(screen.getByText(new RegExp(comment))).toBeInTheDocument();
  });

  it('keeps the question and the order of its answers in the other language', () => {
    open('#/quiz/by-function');
    const question = currentQuestion();
    const order = options().map((option) => option.textContent?.replace(/^\d/, ''));
    act(() => {
      localStorage.setItem('oba-language', 'vi');
      window.dispatchEvent(new StorageEvent('storage'));
    });
    expect(screen.getByRole('heading', { level: 2 }).textContent).toContain(question.prompt.vi);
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
    expect(scene).toHaveAttribute('data-missed', '');
    expect(within(scene).queryByTestId(/^marker-/)).not.toBeInTheDocument();
    expect(screen.queryByTestId('click-insula')).not.toBeInTheDocument();
  });

  it('names the region chosen by mistake, and starts the next question with a closed brain', async () => {
    const scene = await ask('motor-cortex');
    await userEvent.click(screen.getByTestId('click-frontal-lobe'));
    await userEvent.click(confirm());
    expect(verdict()).toHaveTextContent('Not quite');
    expect(verdict()).toHaveTextContent('You chose: Frontal lobe. The region asked for is only one part of it.');
    expect(verdict()).toHaveTextContent('Asked for: Motor cortex.');
    // Both places stay marked on the brain, each with its own sign.
    expect(scene).toHaveAttribute('data-highlighted', 'motor-cortex');
    expect(scene).toHaveAttribute('data-missed', 'frontal-lobe');
    expect(screen.getByTestId('marker-motor-cortex').querySelector('[data-outcome="right"] svg')).toBeInTheDocument();
    expect(screen.getByTestId('marker-frontal-lobe').querySelector('[data-outcome="wrong"] svg')).toBeInTheDocument();
    const firstHome = scene.dataset.home;
    await userEvent.click(nextButton());
    // Another opening view: the camera flies back to the first side.
    expect(firstHome).not.toBe('');
    expect(scene.dataset.home).not.toBe('');
    expect(scene.dataset.home).not.toBe(firstHome);
    expect(scene).toHaveAttribute('data-missed', '');
    expect(within(scene).queryByTestId(/^marker-/)).not.toBeInTheDocument();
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

  it('says that white matter cannot be marked, until something else happens', async () => {
    const scene = await ask('insula');
    const note = () => screen.queryByText(/^This is white matter/);
    expect(note()).not.toBeInTheDocument();
    await userEvent.click(screen.getByTestId('click-tissue'));
    expect(note()?.closest('[role="status"]')).toBeInTheDocument();
    expect(scene).toHaveAttribute('data-highlighted', '');
    expect(screen.getByRole('button', { name: 'Mark a region on the brain' })).toBeDisabled();
    await userEvent.click(screen.getByTestId('click-insula'));
    expect(note()).not.toBeInTheDocument();
    await userEvent.click(screen.getByTestId('click-tissue'));
    expect(scene).toHaveAttribute('data-highlighted', 'insula');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '2' } });
    expect(note()).not.toBeInTheDocument();
  });

  it('can be answered with four descriptions instead of the brain', async () => {
    await ask('pons');
    await userEvent.click(screen.getByRole('button', { name: 'Answer without the 3D brain' }));
    expect(screen.getByText('Which description fits?')).toHaveFocus();
    expect(options()).toHaveLength(4);
    await userEvent.click(screen.getByRole('button', { name: /bulging middle part of the brainstem/ }));
    expect(verdict()).toHaveTextContent('That’s right');
  });
});

describe('hidden labels', () => {
  /** Opens the mode with a chosen region, by saving a round that asks for it. */
  async function ask(id: RegionId) {
    const question = hiddenLabels.build(id, () => 0.5);
    sessionStorage.setItem(
      `${ROUND_KEY}hidden-labels`,
      JSON.stringify({ question, chosen: null, results: [], finished: false }),
    );
    open('#/quiz/hidden-labels');
    return screen.findByTestId('scene');
  }
  const flip = () => screen.getByRole('button', { name: 'Uncover the name' });
  const knew = () => screen.queryByRole('button', { name: /I knew it/ });
  const missed = () => screen.queryByRole('button', { name: /Not yet/ });
  const names = () => REGIONS.map(({ id }) => displayName(id, 'en')).filter((name) => document.body.textContent.includes(name));

  it('covers every name, then uncovers only the one in question', async () => {
    const scene = await ask('hippocampus');
    const { regions } = figureOf('hippocampus');
    expect(scene).toHaveAttribute('data-highlighted', regions.join());
    expect(scene).toHaveAttribute('data-tells-names', 'false');
    expect(within(scene).getAllByTestId(/^marker-/)).toHaveLength(regions.length);
    expect(screen.getByTestId('marker-hippocampus')).toHaveAttribute('data-active', 'true');
    expect(names()).toEqual([]);
    expect(knew()).not.toBeInTheDocument();

    await userEvent.click(flip());
    expect(screen.getByTestId('marker-hippocampus')).toHaveTextContent('Hippocampus');
    expect(screen.getByTestId('marker-thalamus')).toHaveTextContent('');
    const spoken = screen.getAllByRole('status').find((status) => status.textContent.includes('Hippocampus'));
    expect(spoken).toHaveTextContent('Tucked into the inner side of the temporal lobe');
    expect(knew()).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Next question' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Show all names' }));
    expect(screen.getByTestId('marker-thalamus')).toHaveTextContent('Thalamus');
    await userEvent.click(screen.getByRole('button', { name: 'Cover the other names' }));
    expect(screen.getByTestId('marker-thalamus')).toHaveTextContent('');
  });

  it('uncovers the name with a click on the label itself', async () => {
    await ask('pons');
    await userEvent.click(within(screen.getByTestId('marker-pons')).getByRole('button'));
    expect(screen.getByTestId('marker-pons')).toHaveTextContent('Pons');
    expect(knew()).toBeInTheDocument();
  });

  it('is played with the keyboard alone, and covers the labels of the next question', async () => {
    await ask('insula');
    await userEvent.keyboard('1');
    expect(screen.getByText(/Question 1 of 10/)).toBeInTheDocument();
    expect(knew()).not.toBeInTheDocument();
    await userEvent.keyboard('{Enter}');
    expect(knew()).toBeInTheDocument();
    // A second press must not grade the answer.
    await userEvent.keyboard('{Enter}');
    expect(knew()).toBeInTheDocument();
    await userEvent.keyboard('1');
    expect(screen.getByText('You remembered it')).toBeInTheDocument();
    expect(knew()).not.toBeInTheDocument();
    expect(nextButton()).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByText(/Question 2 of 10/)).toBeInTheDocument();
    expect(names()).toEqual([]);
    await userEvent.keyboard(' ');
    expect(names()).not.toEqual([]);
    await userEvent.keyboard('2');
    expect(screen.getByText('Not yet. You’ll see it again soon')).toBeInTheDocument();
  });

  it('describes the place in words on request', async () => {
    await ask('amygdala');
    const hint = screen.getByRole('button', { name: 'Where is it, in words?' });
    expect(hint).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(hint);
    expect(screen.getByText(/shaped roughly like an almond/)).toBeInTheDocument();
    expect(names()).not.toContain('Amygdala');
  });

  it('keeps an uncovered and graded question after a visit elsewhere', async () => {
    const id = 'medulla';
    await ask(id);
    await userEvent.keyboard(' 2');
    goTo('#/quiz');
    expect(screen.getByRole('link', { name: /Hidden labels/ })).toHaveTextContent('1 of 10 answered');
    goTo('#/quiz/hidden-labels');
    expect(await screen.findByTestId(`marker-${id}`)).toHaveTextContent('Medulla');
    expect(missed()).not.toBeInTheDocument();
    expect(nextButton()).toBeInTheDocument();
  });

  it('ends with the number of names remembered', async () => {
    await ask('thalamus');
    for (let turn = 0; turn < ROUND_LENGTH; turn += 1) {
      await userEvent.keyboard(turn === 0 ? ' 2' : ' 1');
      await userEvent.click(nextButton());
    }
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('9 of 10 remembered');
    const review = within(screen.getByRole('list')).getAllByRole('link');
    expect(review.map((link) => link.getAttribute('href'))).toEqual(['#/region/thalamus']);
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

describe('review the lessons', () => {
  const chapter = () => screen.getByRole('combobox', { name: 'Chapter to review' });

  /** Returns how many questions there are about a chapter. */
  const sizeOf = (chapterId: ChapterId) => questionsForChapter(chapterId).length;

  /** Returns the question about a lesson on screen. */
  function currentLessonQuestion() {
    const text = screen.getByRole('heading', { level: 2 }).textContent;
    const found = allChapterQuestions.find(({ prompt }) => prompt.en === text);
    if (!found) throw new Error(`Not a question about a lesson: ${text}`);
    return found;
  }

  /** Answers the question about a lesson on screen. */
  async function answerLesson(correct: boolean) {
    const question = currentLessonQuestion();
    const right = question.options.find(({ id }) => id === question.answer)?.text.en;
    const chosen = options().find((option) => (option.textContent?.replace(/^\d/, '') === right) === correct);
    if (!chosen) throw new Error('Option not found');
    await userEvent.click(chosen);
    return question;
  }

  it('explains a wrong answer and links to the scene, not to a region', async () => {
    open('#/quiz/lessons');
    expect(screen.getByText(/Question 1 of 10/)).toBeInTheDocument();
    const question = await answerLesson(false);
    expect(screen.getByRole('status')).toHaveTextContent('Not quite');
    expect(screen.getByRole('status').textContent).toContain(question.explanation.en);
    const title = lessonScenes.find(({ id }) => id === question.sceneId)?.title.en ?? '';
    const link = screen.getByRole('link', { name: `Review this scene: ${title}` });
    expect(link).toHaveAttribute('href', `#/lessons/${question.sceneId}`);
    expect(screen.queryByRole('link', { name: /^Explore/ })).not.toBeInTheDocument();
  });

  it('asks about one chapter, remembers the choice, and lists the missed scenes at the end', async () => {
    const view = open('#/quiz/lessons');
    await userEvent.selectOptions(chapter(), 'Chapter 3: Sensing and moving');
    expect(chapter()).toHaveFocus();
    expect(screen.getByText(/Question 1 of 10/)).toBeInTheDocument();
    const missed = await answerLesson(false);
    expect(missed.chapterId).toBe('sensing-moving');

    // Reopened, as after closing the site: the choice and the progress are there, the round is not.
    view.unmount();
    sessionStorage.clear();
    open('#/quiz/lessons');
    expect(chapter()).toHaveValue('sensing-moving');
    const asked = [];
    for (let turn = 0; turn < 10; turn += 1) {
      asked.push((await answerLesson(true)).id);
      await userEvent.click(nextButton());
    }
    expect(asked[0]).not.toBe(missed.id);
    expect(new Set(asked.slice(0, 4)).size).toBe(4);
    expect(asked).toContain(missed.id);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('10 of 10 right');

    // Choosing for the next round leaves the result on screen until the visitor goes on.
    await userEvent.selectOptions(chapter(), 'Chapter 1: Brain cells');
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('10 of 10 right');
    await userEvent.click(screen.getByRole('button', { name: 'Play another round' }));
    const first = await answerLesson(false);
    expect(first.chapterId).toBe('brain-cells');
    for (let turn = 1; turn < 11; turn += 1) {
      await userEvent.click(nextButton());
      if (turn < 10) await answerLesson(true);
    }
    const review = within(screen.getByRole('list')).getAllByRole('link');
    expect(review.map((link) => link.getAttribute('href'))).toEqual([`#/lessons/${first.sceneId}`]);
  });

  it('keeps the progress of every chapter when another one is chosen', async () => {
    open('#/quiz/lessons');
    await userEvent.selectOptions(chapter(), 'Chapter 1: Brain cells');
    await answerLesson(true);
    expect(screen.getByText(`1/${sizeOf('brain-cells')} learned`)).toBeInTheDocument();
    await userEvent.selectOptions(chapter(), 'Chapter 4: The brain in daily life');
    expect(screen.getByText(`0/${sizeOf('everyday-brain')} learned`)).toBeInTheDocument();
    expect(currentLessonQuestion().chapterId).toBe('everyday-brain');
    await answerLesson(true);
    await userEvent.selectOptions(chapter(), 'All chapters');
    expect(screen.getByText(`2/${allChapterQuestions.length} learned`)).toBeInTheDocument();
    await userEvent.selectOptions(chapter(), 'Chapter 1: Brain cells');
    expect(screen.getByText(`1/${sizeOf('brain-cells')} learned`)).toBeInTheDocument();
    // The questions at the end of a chapter keep their own results.
    expect(localStorage.getItem(PATHWAY_KEY)).toBeNull();
  });

  it('does not answer with a number key that was meant for the list of chapters', () => {
    open('#/quiz/lessons');
    fireEvent.keyDown(chapter(), { key: '1' });
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    fireEvent.keyDown(document.body, { key: '1' });
    expect(screen.getByRole('status')).not.toBeEmptyDOMElement();
  });

  it('asks about everything when the saved choice is unknown', () => {
    localStorage.setItem(SCOPE_KEY, 'left-brain');
    open('#/quiz/lessons');
    expect(chapter()).toHaveValue('all');
    expect(questionsForChapter(currentLessonQuestion().chapterId)).toContain(currentLessonQuestion());
  });
});
