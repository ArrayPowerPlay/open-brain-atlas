/**
 * Component tests for the history page: what each event shows, opening, addresses, filters, empty result and languages.
 */
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getHistoryEvent, HISTORY_VERDICTS, historyEvents } from '../../data/history/index.ts';
import { LANGUAGE_STORAGE_KEY } from '../../i18n/index.ts';
import HistoryPage from './HistoryPage.tsx';

/** Every event on screen, in order. */
const entries = () => screen.queryAllByRole('article');
/** The entry of one event. */
const entry = (id: string) => screen.getByRole('article', { name: getHistoryEvent(id)!.name.en });
/** The button that opens the review of an event. */
const toggle = (id: string) => within(entry(id)).getByRole('button', { name: /what was right/i });

/** Switches the language the way another browser tab would. */
function setLanguage(language: 'en' | 'vi') {
  localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  window.dispatchEvent(new StorageEvent('storage', { key: LANGUAGE_STORAGE_KEY, newValue: language }));
}

/** Changes the address the way a visitor would, and waits for the page to notice. */
async function goTo(hash: string) {
  await act(async () => {
    window.location.hash = hash;
    await new Promise((done) => setTimeout(done, 20));
  });
}

const scrollIntoView = vi.fn<(this: Element) => void>();

beforeEach(async () => {
  setLanguage('en');
  await goTo('#/history');
  scrollIntoView.mockReset();
  // jsdom implements neither of these.
  Element.prototype.scrollIntoView = scrollIntoView;
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
});

describe('HistoryPage', () => {
  it('shows every event with year, verdict as a word, and a picture with alt text and size', () => {
    render(<HistoryPage />);
    expect(entries()).toHaveLength(historyEvents.length);
    historyEvents.forEach((event, index) => {
      const item = within(entries()[index]!);
      expect(item.getByRole('heading', { level: 3 })).toHaveTextContent(event.name.en);
      expect(item.getByText(HISTORY_VERDICTS.find(({ id }) => id === event.verdict)!.label.en)).toBeInTheDocument();
      if (event.image.kind !== 'picture') return;
      const image = item.getByRole('img', { name: event.image.alt.en });
      expect(image).toHaveAttribute('width', String(event.image.width));
      expect(image).toHaveAttribute('height', String(event.image.height));
      expect(image).toHaveAttribute('loading', 'lazy');
    });
  });

  it('opens an event, puts it in the address without scrolling, and closes it again', async () => {
    render(<HistoryPage />);
    expect(toggle('phineas-gage')).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle('phineas-gage'));
    expect(toggle('phineas-gage')).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(window.location.hash).toBe('#/history/phineas-gage'));
    const item = within(entry('phineas-gage'));
    const { review, links } = getHistoryEvent('phineas-gage')!;
    // A difficult word is a button of its own, so the text is spread over several elements.
    for (const text of Object.values(review)) expect(entry('phineas-gage')).toHaveTextContent(text.en);
    for (const { summary } of links) expect(item.getByText(summary.en)).toBeInTheDocument();
    expect(item.getByRole('link', { name: 'Prefrontal cortex' })).toHaveAttribute('href', '#/region/prefrontal-cortex');
    await goTo(window.location.hash);
    expect(scrollIntoView).not.toHaveBeenCalled();

    await userEvent.click(toggle('phineas-gage'));
    expect(toggle('phineas-gage')).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => expect(window.location.hash).toBe('#/history'));
  });

  it('opens the event in the address, brings it into view and focuses its name', async () => {
    await goTo('#/history/cajal-neuron-doctrine');
    render(<HistoryPage />);
    expect(toggle('cajal-neuron-doctrine')).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(scrollIntoView.mock.contexts).toContain(entry('cajal-neuron-doctrine')));
    expect(within(entry('cajal-neuron-doctrine')).getByRole('heading', { level: 3 })).toHaveFocus();
    expect(within(entry('cajal-neuron-doctrine')).getByRole('link', { name: 'Crossing a synapse' })).toHaveAttribute('href', '#/lessons/synapse');
  });

  it('replaces the address of an unknown event', async () => {
    await goTo('#/history/no-such-event');
    render(<HistoryPage />);
    await waitFor(() => expect(window.location.hash).toBe('#/history'));
    expect(entries()).toHaveLength(historyEvents.length);
  });

  it('filters by verdict and era, counts, explains an empty result and clears', async () => {
    render(<HistoryPage />);
    expect(screen.getByText(`${historyEvents.length} events`)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('radio', { name: /^Wrong/ }));
    expect(entries()).toHaveLength(3);
    expect(screen.getByText(`3 of ${historyEvents.length} events`)).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Era' }), 'ancient-medieval');
    expect(entries()).toHaveLength(0);
    expect(screen.getByRole('radio', { name: /^Wrong/ }).closest('label')).toHaveTextContent('0');
    expect(screen.getByText('No event matches both filters.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(entries()).toHaveLength(historyEvents.length);
    expect(screen.getByRole('combobox', { name: 'Era' })).toHaveFocus();
  });

  it('drops a filter that would hide the event in the address', async () => {
    render(<HistoryPage />);
    await userEvent.click(screen.getByRole('radio', { name: /^Wrong/ }));
    await goTo('#/history/berger-eeg');
    expect(toggle('berger-eeg')).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('radio', { name: /^All/ })).toBeChecked();
  });

  it('jumps to an era', async () => {
    render(<HistoryPage />);
    const eras = screen.getByRole('navigation', { name: 'Eras' });
    await userEvent.click(within(eras).getByRole('button', { name: /^19th century/ }));
    const heading = screen.getByRole('heading', { level: 2, name: '19th century' });
    expect(heading).toHaveFocus();
    expect(scrollIntoView).toHaveBeenCalledOnce();
  });

  it('shows the whole picture with its credit', async () => {
    render(<HistoryPage />);
    await userEvent.click(within(entry('phineas-gage')).getByRole('button', { name: /^Enlarge picture/ }));
    const dialog = within(screen.getByRole('dialog'));
    const { image } = getHistoryEvent('phineas-gage')!;
    if (image.kind !== 'picture') throw new Error('No picture');
    expect(dialog.getByRole('img', { name: image.alt.en })).toBeInTheDocument();
    expect(dialog.getByRole('link', { name: new RegExp(image.credit.title.slice(0, 8)) })).toHaveAttribute('href', image.credit.sourceUrl);
    expect(dialog.getByText(new RegExp(image.credit.author.slice(0, 8)))).toBeInTheDocument();
  });

  it('is complete in Vietnamese', () => {
    act(() => setLanguage('vi'));
    render(<HistoryPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Lịch sử' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual(historyEvents.map(({ name }) => name.vi));
  });
});
