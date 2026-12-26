/**
 * Component tests for the resources page: order, what each link shows, filters, count, no results and languages.
 */
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { getResource, RESOURCE_TOPICS, resources } from '../../data/resources/index.ts';
import { LANGUAGE_STORAGE_KEY } from '../../i18n/index.ts';
import ResourcesPage from './ResourcesPage.tsx';

/** Every resource on screen, in order. */
const entries = () => screen.queryAllByRole('article');
/** The entry of one resource. */
const entry = (id: string) => {
  const found = entries().find((item) => within(item).getByRole('link').getAttribute('href') === getResource(id).url);
  if (!found) throw new Error(`Not on screen: ${id}`);
  return found;
};
const filter = (name: string) => screen.getByRole<HTMLSelectElement>('combobox', { name });

/** Switches the language the way another browser tab would. */
function setLanguage(language: 'en' | 'vi') {
  localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  window.dispatchEvent(new StorageEvent('storage', { key: LANGUAGE_STORAGE_KEY, newValue: language }));
}

beforeEach(() => setLanguage('en'));

/** Returns a text with ordinary spaces alone, which is how `toHaveTextContent` reads the page. */
const plain = (text: string) => text.replace(/\s+/g, ' ');

describe('ResourcesPage', () => {
  it('shows every link under its topic, from easy to deep', () => {
    render(<ResourcesPage />);
    expect(entries()).toHaveLength(resources.length);
    for (const topic of RESOURCE_TOPICS) {
      const urls = within(screen.getByRole('region', { name: topic.label.en }))
        .getAllByRole('link')
        .map((link) => link.getAttribute('href'));
      const shown = urls.map((url) => resources.find((resource) => resource.url === url));
      expect(shown).toHaveLength(resources.filter((resource) => resource.topic === topic.id).length);
      expect(shown.every((resource) => resource?.topic === topic.id)).toBe(true);
      const levels = shown.map((resource) => resource?.level ?? 0);
      expect(levels).toEqual([...levels].sort((a, b) => a - b));
    }
  });

  it('describes a link and opens it in a new tab, without giving that page access to this one', () => {
    render(<ResourcesPage />);
    const { title, url, summary } = getResource('mit-basic-neuroscience');
    const item = entry('mit-basic-neuroscience');
    const link = within(item).getByRole('link', { name: `${title} (opens in a new tab)` });
    expect(link).toHaveAttribute('href', url);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    for (const text of ['Leyla Isik', 'MIT OpenCourseWare', '2015', 'Video lecture', 'Intermediate', plain(summary.en)]) {
      expect(item).toHaveTextContent(text);
    }
    expect(item).not.toHaveTextContent('English');
  });

  it('says when only the abstract could be read', () => {
    render(<ResourcesPage />);
    const noted = entries().filter((item) => item.textContent.includes('Free abstract only'));
    expect(noted).toHaveLength(resources.filter(({ access }) => access === 'abstract-only').length);
    expect(noted).toContain(entry('button-power-failure'));
  });

  it('combines filters, announces the count and clears them', async () => {
    const user = userEvent.setup();
    render(<ResourcesPage />);
    const count = screen.getByText(`${resources.length} links`);
    expect(count).toHaveAttribute('aria-live', 'polite');
    expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument();

    await user.selectOptions(filter('Topic'), 'Brain regions and networks');
    await user.selectOptions(filter('Level'), 'In depth');
    await user.selectOptions(filter('Type'), 'Review paper');
    const expected = resources.filter(({ topic, level, type }) => topic === 'anatomy' && level === 3 && type === 'review');
    expect(expected.length).toBeGreaterThan(0);
    expect(entries()).toHaveLength(expected.length);
    expect(count).toHaveTextContent(`${expected.length} of ${resources.length} links`);
    expect(screen.getAllByRole('region')).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(entries()).toHaveLength(resources.length);
    expect(filter('Topic')).toHaveFocus();
    expect(filter('Topic')).toHaveDisplayValue('All topics');
  });

  it('explains an empty result', async () => {
    const user = userEvent.setup();
    render(<ResourcesPage />);
    await user.selectOptions(filter('Topic'), 'Quick overview');
    await user.selectOptions(filter('Level'), 'In depth');
    expect(entries()).toHaveLength(0);
    expect(screen.getByText(`0 of ${resources.length} links`)).toBeInTheDocument();
    expect(screen.getByText('No link matches all of these filters.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Clear filters' })).toBeInTheDocument();
  });

  it('is Vietnamese when that is the language, and says that a source is in English', () => {
    setLanguage('vi');
    render(<ResourcesPage />);
    const { title, summary } = getResource('mit-basic-neuroscience');
    const item = entry('mit-basic-neuroscience');
    expect(within(item).getByRole('link')).toHaveTextContent(title);
    for (const text of ['Video bài giảng', 'Trung bình', 'Tiếng Anh', plain(summary.vi)]) expect(item).toHaveTextContent(text);
    expect(filter('Chủ đề')).toHaveDisplayValue('Mọi chủ đề');
    expect(screen.getByText(`${resources.length} tài liệu`)).toBeInTheDocument();
  });
});
