/**
 * Component tests for the 3D brain page: search, list, panel, layers and address, without drawing 3D.
 * The scene is replaced by a stand-in that shows what it was asked to draw.
 */
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { RegionContent } from '../../data/regions/index.ts';
import { BrainPage } from './BrainPage.tsx';
import type { BrainCanvasProps } from './scene/BrainCanvas.tsx';
import { supportsWebGL } from './scene/webgl.ts';

const written = vi.hoisted((): { content: unknown; sceneFails: boolean } => ({ content: undefined, sceneFails: false }));

vi.mock('./scene/webgl.ts', () => ({ supportsWebGL: vi.fn(() => true) }));

vi.mock('./scene/BrainCanvas.tsx', () => ({
  default: ({ highlighted, focus, visibleLayers, glowing, onRegionClick, getHoverLabel }: BrainCanvasProps) => {
    if (written.sceneFails) throw new Error('The model did not load');
    return (
      <>
        <button
          data-testid="scene"
          data-highlighted={highlighted?.join()}
          data-focus={focus ?? ''}
          data-layers={visibleLayers.join()}
          data-glowing={glowing}
          onClick={() => onRegionClick?.('motor-cortex')}
        />
        <span data-testid="hover-part">{getHoverLabel?.('prefrontal-cortex')}</span>
        <span data-testid="hover-lobe">{getHoverLabel?.('frontal-lobe')}</span>
      </>
    );
  },
}));

vi.mock('../../data/regions/index.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getRegionContent: (id: string) => {
    const content = written.content as RegionContent | undefined;
    return content?.id === id ? content : undefined;
  },
}));

/** Made-up content, for tests only. */
const CONTENT: RegionContent = {
  id: 'hippocampus',
  location: { en: 'Test location', vi: 'Vị trí thử' },
  summary: { en: 'Test summary', vi: 'Tóm tắt thử' },
  functions: { en: ['First point', 'Second point'], vi: ['Ý một', 'Ý hai'] },
  basics: { en: ['First paragraph', 'Second paragraph'], vi: ['Đoạn một', 'Đoạn hai'] },
  note: { en: 'Test note', vi: 'Lưu ý thử' },
  sources: [{ title: 'Test source', publisher: 'Test publisher', url: 'https://example.org/source' }],
  furtherReading: ['test-resource'],
};

vi.mock('../../data/resources/index.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getResource: () => ({
    id: 'test-resource',
    url: 'https://example.org/reading',
    title: 'Test reading',
    publisher: 'Test site',
    type: 'article',
    level: 1,
    access: 'free',
    summary: { en: 'Reading summary', vi: 'Tóm tắt bài đọc' },
  }),
}));

/** Opens an address the way a link or the back button would. */
function goTo(hash: string) {
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}

/** Renders the page at an address and waits for the scene. */
async function open(hash = '#/') {
  window.location.hash = hash;
  render(<BrainPage />);
  return screen.findByTestId('scene');
}

const searchBox = () => screen.getByRole('combobox', { name: 'Search regions' });
const panel = (name: string) => screen.findByRole('complementary', { name });

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('oba-language', 'en');
  written.content = undefined;
  written.sceneFails = false;
  vi.mocked(supportsWebGL).mockReturnValue(true);
});

describe('choosing a region', () => {
  it('opens the panel from the model, updates the address and title, and tells the scene', async () => {
    const scene = await open();
    await userEvent.click(scene);

    expect(await panel('Motor cortex')).toBeInTheDocument();
    expect(window.location.hash).toBe('#/region/motor-cortex');
    expect(document.title).toBe('Motor cortex · Open Brain Atlas');
    expect(scene).toHaveAttribute('data-highlighted', 'motor-cortex');
    expect(scene).toHaveAttribute('data-focus', 'motor-cortex');
  });

  it('opens straight from an address without taking focus, and closes when the visitor goes back', async () => {
    const scene = await open('#/region/insula');
    expect(await panel('Insula')).toBeInTheDocument();
    expect(document.body).toHaveFocus();
    goTo('#/');
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
    expect(scene).toHaveAttribute('data-focus', '');
  });

  it('says so when the address names an unknown region, and shows the whole brain', async () => {
    await open('#/region/left-brain');
    expect(await screen.findByText(/isn’t in this atlas/)).toBeInTheDocument();
    await waitFor(() => expect(window.location.hash).toBe('#/'));
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
  });
});

describe('pointing at the model', () => {
  it('tells which lobe a part belongs to', async () => {
    await open();
    expect(screen.getByTestId('hover-part')).toHaveTextContent('Prefrontal cortex Part of Frontal lobe');
    expect(screen.getByTestId('hover-lobe')).toHaveTextContent(/^Frontal lobe$/);
  });

  it('does the same in Vietnamese', async () => {
    localStorage.setItem('oba-language', 'vi');
    await open();
    expect(screen.getByTestId('hover-part')).toHaveTextContent('Vỏ não trước trán (Prefrontal cortex) Thuộc Thuỳ trán');
  });
});

describe('information panel', () => {
  it('still names a region nobody has written about, and links a part to its lobe', async () => {
    await open('#/region/motor-cortex');
    const aside = await panel('Motor cortex');
    expect(within(aside).getByText(/still writing/)).toBeInTheDocument();
    expect(within(aside).queryByRole('button', { name: 'Learn more' })).not.toBeInTheDocument();

    await userEvent.click(within(aside).getByRole('link', { name: 'Frontal lobe' }));
    goTo(window.location.hash);
    const lobe = await panel('Frontal lobe');
    expect(within(lobe).getByRole('link', { name: 'Prefrontal cortex' })).toBeInTheDocument();
    expect(within(lobe).getByRole('link', { name: 'Motor cortex' })).toBeInTheDocument();
    expect(within(lobe).getByRole('heading', { level: 2 })).toHaveFocus();
  });

  it('shows the written content, and opens the basics, sources and reading on request', async () => {
    written.content = CONTENT;
    await open('#/region/hippocampus');
    const aside = await panel('Hippocampus');
    expect(within(aside).getByText('Test location')).toBeInTheDocument();
    expect(within(aside).getByText('Second point')).toBeInTheDocument();
    expect(within(aside).queryByText('First paragraph')).not.toBeInTheDocument();

    const more = within(aside).getByRole('button', { name: 'Learn more' });
    expect(more).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(more);
    expect(more).toHaveAttribute('aria-expanded', 'true');
    expect(within(aside).getByText('First paragraph')).toBeInTheDocument();
    expect(within(aside).getByText('Test note')).toBeInTheDocument();
    for (const [name, url] of [['Test source', 'https://example.org/source'], ['Test reading', 'https://example.org/reading']] as const) {
      // The lists arrive after the texts.
      const link = await within(aside).findByRole('link', { name: `${name} (opens in a new tab)` });
      expect(link).toHaveAttribute('href', url);
      expect(link).toHaveAttribute('target', '_blank');
    }
    expect(within(aside).getByText('Reading summary')).toBeInTheDocument();
  });

  it('links to at most three lessons about the region, the one that says most first', async () => {
    written.content = CONTENT;
    await open('#/region/hippocampus');
    const lessons = within(await panel('Hippocampus')).getByRole('region', { name: 'Lessons with this region' });
    const links = within(lessons).getAllByRole('link');
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['How a memory forms', '#/lessons/memory-formation'],
      ['What the brain does in sleep', '#/lessons/sleep'],
      ['When something scares you', '#/lessons/fear-response'],
    ]);
  });

  it('names the lessons in Vietnamese as well, also when there is only one', async () => {
    localStorage.setItem('oba-language', 'vi');
    await open('#/region/corpus-callosum');
    const lessons = within(await panel('Thể chai (Corpus callosum)')).getByRole('region', { name: 'Vùng này có trong bài' });
    expect(within(lessons).getAllByRole('link').map((link) => link.textContent)).toEqual(['Bản đồ bộ não']);
  });

  it('says nothing about lessons when none talks about the region', async () => {
    await open('#/region/ventricles');
    expect(within(await panel('Ventricles')).queryByText('Lessons with this region')).not.toBeInTheDocument();
  });

  it('uses both names in Vietnamese', async () => {
    localStorage.setItem('oba-language', 'vi');
    await open('#/region/hippocampus');
    expect(await panel('Hồi hải mã (Hippocampus)')).toBeInTheDocument();
    expect(document.title).toBe('Hồi hải mã (Hippocampus) · Open Brain Atlas');
  });
});

describe('search', () => {
  it('finds a Vietnamese name without accents, and is fully usable with the keyboard', async () => {
    await open();
    await userEvent.type(searchBox(), 'thuy');
    const options = within(screen.getByRole('listbox')).getAllByRole('option');
    expect(options.length).toBeGreaterThan(3);
    expect(searchBox()).toHaveAttribute('aria-expanded', 'true');
    expect(options[0]).toHaveAttribute('aria-selected', 'true');

    await userEvent.keyboard('{ArrowDown}');
    expect(options[1]).toHaveAttribute('aria-selected', 'true');
    expect(searchBox()).toHaveAttribute('aria-activedescendant', options[1]?.id);
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    expect(options.at(-1)).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{ArrowDown}{Enter}');

    goTo(window.location.hash);
    const aside = await panel('Frontal lobe');
    expect(within(aside).getByRole('heading', { level: 2 })).toHaveFocus();
    expect(searchBox()).toHaveValue('');
  });

  it('also finds regions by what they do, after those with the name, and says why', async () => {
    await open();
    await userEvent.type(searchBox(), 'memory');
    const option = await screen.findByRole('option', { name: /^Hippocampus/ });
    expect(option).toHaveTextContent('new memories of events and facts');
    expect(screen.queryByText(/No region matches/)).not.toBeInTheDocument();
    await userEvent.clear(searchBox());
    await userEvent.type(searchBox(), 'cereb');
    const options = await screen.findAllByRole('option');
    expect(options[0]).toHaveTextContent(/^Cerebellum$/);
    expect(options.length).toBeGreaterThan(1);
    // The complete name of a region leaves nothing to look for.
    await userEvent.type(searchBox(), 'ellum');
    expect(screen.getAllByRole('option')).toHaveLength(1);
  });

  it('says when nothing matches, and Escape clears the box without closing the panel', async () => {
    await open('#/region/insula');
    await panel('Insula');
    await userEvent.type(searchBox(), 'zzz');
    expect(screen.getByText('No region matches “zzz”')).toBeInTheDocument();
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(searchBox()).toHaveValue('');
    expect(await panel('Insula')).toBeInTheDocument();
  });
});

describe('list of regions', () => {
  it('opens on request, nests areas under their lobe, and returns focus after the panel closes', async () => {
    await open();
    expect(screen.queryByRole('region', { name: 'All regions' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Show all regions' }));

    const list = screen.getByRole('region', { name: 'All regions' });
    expect(within(list).getAllByRole('link')).toHaveLength(20);
    const lobe = within(list).getByRole('link', { name: 'Frontal lobe' }).closest('li') as HTMLElement;
    expect(within(lobe).getAllByRole('link')).toHaveLength(3);

    const link = within(list).getByRole('link', { name: 'Thalamus' });
    await userEvent.click(link);
    goTo(window.location.hash);
    const aside = await panel('Thalamus');
    expect(link).toHaveAttribute('aria-current', 'true');
    expect(within(aside).getByRole('heading', { level: 2 })).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    goTo(window.location.hash);
    expect(window.location.hash).toBe('#/');
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
    expect(link).toHaveFocus();
  });
});

describe('layers', () => {
  it('names the level, and opens a peeled region by showing its layer again', async () => {
    const scene = await open();
    const slider = screen.getByRole('slider', { name: 'Peel layers' });
    expect(slider).toHaveAttribute('aria-valuetext', 'Cortex');
    expect(slider.closest('label')).toHaveTextContent('Peel layers: Cortex');
    // jsdom does not move sliders with the arrow keys, so set the value directly.
    fireEvent.change(slider, { target: { value: '3' } });
    expect(slider).toHaveAttribute('aria-valuetext', 'Brainstem & cerebellum');
    expect(scene).toHaveAttribute('data-layers', 'brainstem-cerebellum');

    goTo('#/region/thalamus');
    expect(slider).toHaveAttribute('aria-valuetext', 'Deep structures');
    expect(scene).toHaveAttribute('data-layers', 'deep,brainstem-cerebellum');

    fireEvent.change(slider, { target: { value: '3' } });
    goTo(window.location.hash);
    expect(window.location.hash).toBe('#/');
    expect(slider).toHaveAttribute('aria-valuetext', 'Brainstem & cerebellum');
  });
});

describe('glowing brain', () => {
  const toggle = () => screen.getByRole('button', { name: 'Glowing brain' });

  it('is on at first, turns off and on, and says that the signals are an illustration', async () => {
    const scene = await open();
    expect(scene).toHaveAttribute('data-glowing', 'true');
    expect(toggle()).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/signal paths are an illustration/)).toBeInTheDocument();

    await userEvent.click(toggle());
    expect(toggle()).toHaveAttribute('aria-pressed', 'false');
    expect(scene).toHaveAttribute('data-glowing', 'false');
    expect(screen.queryByText(/signal paths are an illustration/)).not.toBeInTheDocument();

    await userEvent.click(toggle());
    expect(scene).toHaveAttribute('data-glowing', 'true');
    expect(screen.getByText(/signal paths are an illustration/)).toBeInTheDocument();
  });

  it('stays off on the next visit once it was turned off', async () => {
    await open();
    await userEvent.click(toggle());
    cleanup();
    expect(await open()).toHaveAttribute('data-glowing', 'false');
    expect(toggle()).toHaveAttribute('aria-pressed', 'false');
  });

  it('is on when the remembered choice makes no sense', async () => {
    localStorage.setItem('oba-brain-glow', 'purple');
    expect(await open()).toHaveAttribute('data-glowing', 'true');
  });

  it('is on when the browser blocks storage, and can still be turned off', async () => {
    const blocked = () => {
      throw new DOMException('Blocked', 'SecurityError');
    };
    const spies = [vi.spyOn(Storage.prototype, 'getItem'), vi.spyOn(Storage.prototype, 'setItem')];
    spies.forEach((spy) => spy.mockImplementation(blocked));
    const scene = await open();
    expect(scene).toHaveAttribute('data-glowing', 'true');
    await userEvent.click(toggle());
    expect(scene).toHaveAttribute('data-glowing', 'false');
    spies.forEach((spy) => spy.mockRestore());
    // Without storage the choice lives in memory, so leave none behind for the next test.
    await userEvent.click(toggle());
  });

  it('stays as it is while regions are opened and layers are peeled', async () => {
    const scene = await open();
    fireEvent.change(screen.getByRole('slider', { name: 'Peel layers' }), { target: { value: '2' } });
    goTo('#/region/thalamus');
    expect(scene).toHaveAttribute('data-highlighted', 'thalamus');
    expect(scene).toHaveAttribute('data-glowing', 'true');
  });
});

describe('when the model does not load', () => {
  it('says so, offers another try, hides what only works with the model, and keeps the rest', async () => {
    written.sceneFails = true;
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    window.location.hash = '#/';
    render(<BrainPage />);
    const alert = await screen.findByRole('alert');
    expect(within(alert).getByRole('heading', { name: 'The 3D brain didn’t load' })).toBeInTheDocument();
    expect(alert).toHaveTextContent(/search for one or open the list/);
    expect(within(alert).getByRole('button', { name: 'Reload page' })).toBeInTheDocument();
    expect(screen.queryByRole('slider')).not.toBeInTheDocument();
    expect(screen.queryByText(/Drag to rotate/)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Zoom in' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Glowing brain' })).not.toBeInTheDocument();
    await userEvent.type(searchBox(), 'pons{Enter}');
    goTo(window.location.hash);
    expect(await panel('Pons')).toBeInTheDocument();
  });
});

describe('without WebGL', () => {
  it('explains the problem and keeps search, list and panel working', async () => {
    vi.mocked(supportsWebGL).mockReturnValue(false);
    window.location.hash = '#/';
    render(<BrainPage />);
    expect(screen.getByRole('note')).toHaveTextContent(/can’t be shown/);
    expect(screen.queryByRole('slider')).not.toBeInTheDocument();
    await userEvent.type(searchBox(), 'pons{Enter}');
    goTo(window.location.hash);
    expect(await panel('Pons')).toBeInTheDocument();
  });
});

describe('about the model', () => {
  it('credits both datasets, says what is drawn by rule and that it is not for medical use', async () => {
    await open();
    await userEvent.click(screen.getByRole('button', { name: 'About the model' }));
    const about = screen.getByRole('region', { name: 'Where this model comes from' });
    expect(about).toHaveTextContent('Allen Institute');
    expect(about).toHaveTextContent('Midnight Scan Club');
    expect(about).toHaveTextContent('built it from two open datasets');
    expect(about).toHaveTextContent(/folds and grooves of the cerebellum are drawn by the computer/);
    expect(about).not.toHaveTextContent('ds002179');
    expect(about).toHaveTextContent(/not for medical use/);
    expect(within(about).getAllByRole('link', { name: 'CC BY 4.0' })[0]).toHaveAttribute(
      'href',
      'https://creativecommons.org/licenses/by/4.0/',
    );
  });
});
