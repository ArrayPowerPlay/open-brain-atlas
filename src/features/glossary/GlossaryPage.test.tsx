/**
 * Component tests for the dictionary: what each word shows, searching, the filter, addresses and languages.
 */
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GLOSSARY_GROUPS, TERMS } from '../../data/glossary/index.ts';
import { LESSON_TITLES } from '../../data/lessons/titles.ts';
import { resolveSource } from '../../data/sources.ts';
import { REGIONS } from '../../data/regions/index.ts';
import { LANGUAGE_STORAGE_KEY } from '../../i18n/index.ts';
import GlossaryPage from './GlossaryPage.tsx';

const entries = () => screen.queryAllByRole('article');
const entry = (name: string) => screen.getByRole('article', { name });
const search = () => screen.getByRole('searchbox');
const total = TERMS.length;

/** Switches the language the way another browser tab would. */
function setLanguage(language: 'en' | 'vi') {
  localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  window.dispatchEvent(new StorageEvent('storage', { key: LANGUAGE_STORAGE_KEY, newValue: language }));
}

/** Changes the address the way a visitor would, and waits for the page to notice. */
async function goTo(hash: string) {
  await act(async () => {
    window.location.hash = hash;
    await new Promise((done) => setTimeout(done, 40));
  });
}

const scrollIntoView = vi.fn<(this: Element) => void>();

beforeEach(async () => {
  setLanguage('en');
  await goTo('#/glossary');
  scrollIntoView.mockReset();
  Element.prototype.scrollIntoView = scrollIntoView;
});

describe('GlossaryPage', () => {
  it('shows every word once, under its group', () => {
    render(<GlossaryPage />);
    expect(entries()).toHaveLength(total);
    for (const { id, label } of GLOSSARY_GROUPS) {
      expect(within(screen.getByRole('region', { name: label.en })).getAllByRole('article')).toHaveLength(TERMS.filter(({ group }) => group === id).length);
    }
  });

  it('gives the meaning, the other names, the region, the lessons and the sources of a word', () => {
    render(<GlossaryPage />);
    const term = TERMS.find(({ id }) => id === 'medulla')!;
    const item = entry('Medulla');
    expect(item).toHaveTextContent(term.meaning.en);
    expect(item).toHaveTextContent('Also called: medulla oblongata');
    expect(within(item).getByRole('link', { name: 'Medulla' })).toHaveAttribute('href', '#/glossary/medulla');
    expect(within(item).getByRole('link', { name: 'See it on the 3D brain' })).toHaveAttribute('href', '#/region/medulla');
    expect(within(item).getByRole('link', { name: LESSON_TITLES['hand-movement'].en })).toHaveAttribute('href', '#/lessons/hand-movement');
    for (const { url } of term.sources.map(resolveSource)) expect(item.querySelector(`a[href="${url}"]`)).toHaveAttribute('target', '_blank');
  });

  it('finds a word without accents, says how many fit, and shows everything again', async () => {
    setLanguage('vi');
    render(<GlossaryPage />);
    await userEvent.type(search(), 'hoi hai ma');
    expect(entries()).toEqual([entry('Hồi hải mã (Hippocampus)')]);
    expect(screen.getByText(`1 trên ${total} từ`)).toHaveAttribute('aria-live', 'polite');
    await userEvent.click(screen.getByRole('button', { name: 'Xoá tìm kiếm' }));
    expect(entries()).toHaveLength(total);
    expect(search()).toHaveValue('');
    expect(search()).toHaveFocus();
  });

  it('says so when nothing fits', async () => {
    render(<GlossaryPage />);
    await userEvent.type(search(), 'xyz');
    expect(entries()).toHaveLength(0);
    expect(screen.getByText('No word here matches “xyz”.')).toBeInTheDocument();
  });

  it('leads to the 3D brain from every region, which all have an entry', async () => {
    render(<GlossaryPage />);
    expect(REGIONS.filter(({ id }) => !TERMS.some((term) => term.id === id && term.region === id))).toEqual([]);
    await userEvent.type(search(), 'the chai');
    expect(entries()).toHaveLength(1);
    expect(within(entry('Corpus callosum')).getByRole('link', { name: /3D brain/ })).toHaveAttribute('href', '#/region/corpus-callosum');
  });

  it('shows one group, together with the search', async () => {
    render(<GlossaryPage />);
    const cells = GLOSSARY_GROUPS.find(({ id }) => id === 'cells')!;
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Group' }), cells.label.en);
    expect(entries()).toHaveLength(TERMS.filter(({ group }) => group === 'cells').length);
    await userEvent.type(search(), 'pons');
    expect(entries()).toHaveLength(0);
  });

  it('brings the word in the address into view and marks it, also when a search hides it', async () => {
    render(<GlossaryPage />);
    await userEvent.type(search(), 'dopamine');
    await goTo('#/glossary/pons');
    expect(entry('Pons')).toHaveAttribute('aria-current', 'true');
    expect(document.querySelectorAll('[aria-current="true"]')).toHaveLength(1);
    await waitFor(() => expect(scrollIntoView.mock.contexts).toContain(entry('Pons')));
    expect(within(entry('Pons')).getByRole('heading')).toHaveFocus();
  });

  it('shows the whole list for an unknown word in the address', async () => {
    await goTo('#/glossary/nonsense');
    render(<GlossaryPage />);
    expect(entries()).toHaveLength(total);
    await waitFor(() => expect(window.location.hash).toBe('#/glossary'));
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('remembers the word whose link the visitor follows, for the way back', async () => {
    render(<GlossaryPage />);
    const link = within(entry('Pons')).getByRole('link', { name: 'See it on the 3D brain' });
    let left = '';
    link.addEventListener('click', () => setTimeout(() => (left = window.location.hash)));
    link.addEventListener('click', (event) => event.preventDefault());
    await userEvent.click(link);
    await waitFor(() => expect(left).toBe('#/glossary/pons'));
  });
});
