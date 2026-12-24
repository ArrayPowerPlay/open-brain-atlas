/**
 * Component tests for the facts page: what each kind of entry shows, the filter, safe source links and languages.
 */
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { facts, getFactSources } from '../../data/facts/index.ts';
import { LANGUAGE_STORAGE_KEY } from '../../i18n/index.ts';
import FactsPage from './FactsPage.tsx';

/** Returns one item of a list, and fails the test when there is none. */
function at<Item>(items: readonly Item[], index: number): Item {
  const item = items[index];
  if (item === undefined) throw new Error(`Nothing at position ${index}`);
  return item;
}

const myths = facts.filter((fact) => fact.kind === 'myth');
const truths = facts.filter((fact) => fact.kind === 'fact');

/** Every entry on screen, in order. */
const entries = () => screen.getAllByRole('article');

/** Switches the language the way another browser tab would. */
function setLanguage(language: 'en' | 'vi') {
  localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  window.dispatchEvent(new StorageEvent('storage', { key: LANGUAGE_STORAGE_KEY, newValue: language }));
}

beforeEach(() => setLanguage('en'));

describe('FactsPage', () => {
  it('shows every entry in data order, with its words and explanation', () => {
    render(<FactsPage />);
    expect(entries()).toHaveLength(facts.length);
    facts.forEach((fact, index) => {
      const entry = at(entries(), index);
      expect(entry).toHaveTextContent(fact.explanation.en);
      if (fact.kind === 'fact') {
        expect(within(entry).getByRole('heading', { level: 2 })).toHaveTextContent(`Fact ${fact.statement.en}`);
      } else {
        expect(within(entry).getByRole('heading', { level: 2 })).toHaveTextContent(`You often hear ${fact.claim.en}`);
        expect(entry).toHaveTextContent(`In fact ${fact.reality.en}`);
      }
    });
  });

  it('links to every source in a new tab, without giving that page access to this one', () => {
    render(<FactsPage />);
    facts.forEach((fact, index) => {
      const links = [...at(entries(), index).querySelectorAll('a')];
      expect(links.map((link) => link.getAttribute('href'))).toEqual(getFactSources(fact).map(({ url }) => url));
      for (const link of links) {
        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'noopener noreferrer');
        expect(link).toHaveTextContent('opens in a new tab');
      }
    });
  });

  it('filters by kind and says how many there are of each', async () => {
    const user = userEvent.setup();
    render(<FactsPage />);
    expect(screen.getByRole('radio', { name: `All ${facts.length}` })).toBeChecked();

    await user.click(screen.getByRole('radio', { name: `Myths ${myths.length}` }));
    expect(entries()).toHaveLength(myths.length);
    expect(screen.queryByText(at(truths, 0).statement.en)).not.toBeInTheDocument();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: `Facts ${truths.length}` })).toBeChecked();
    expect(entries()).toHaveLength(truths.length);
    expect(screen.queryByText(at(myths, 0).claim.en, { exact: false })).not.toBeInTheDocument();
  });

  it('is fully Vietnamese when that is the language', () => {
    setLanguage('vi');
    render(<FactsPage />);
    expect(screen.getByRole('radio', { name: `Hiểu nhầm ${myths.length}` })).toBeInTheDocument();
    expect(at(entries(), 0)).toHaveTextContent(`Bạn hay nghe ${at(myths, 0).claim.vi}`);
    expect(at(entries(), 0)).toHaveTextContent(`Thực ra ${at(myths, 0).reality.vi}`);
    expect(at(entries(), 0)).toHaveTextContent(at(myths, 0).explanation.vi);
  });
});
