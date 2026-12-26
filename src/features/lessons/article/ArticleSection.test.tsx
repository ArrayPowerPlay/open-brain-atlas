/**
 * Tests for the article below a lesson, its place on the page, and difficult words in the steps of the player.
 */
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadArticle } from '../../../data/lessons/articles/index.ts';
import { glia } from '../../../data/lessons/index.ts';
import LessonsPage from '../LessonsPage.tsx';
import { ArticleSection } from './ArticleSection.tsx';

/** Opens a lesson and waits for its article. */
async function open(scene: string) {
  window.location.hash = `#/lessons/${scene}`;
  await act(async () => {
    render(<LessonsPage />);
    await loadArticle(scene);
  });
}

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1);
});

describe('article below a lesson', () => {
  it('stands between the player and the notes', async () => {
    await open('sleep');
    await screen.findByRole('heading', { level: 3, name: 'One night, several rounds' });
    const titles = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);
    expect(titles.filter((title) => ['In more detail', 'Simplified here', 'Read more'].includes(title))).toEqual([
      'In more detail', 'Simplified here', 'Read more',
    ]);
  });

  it('is not mentioned in lessons without one', () => {
    // Every published lesson has an article, so this uses a lesson that is still being written.
    const { container } = render(<ArticleSection scene={{ ...glia, id: 'still-being-written' }} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('names the sources of every section and how long it takes to read', async () => {
    await open('sleep');
    const article = within(await screen.findByRole('region', { name: 'In more detail' }));
    const { sections } = (await loadArticle('sleep'))!;
    expect(await article.findByText('About 4 min read')).toBeInTheDocument();
    expect(article.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual(sections.map(({ title }) => title.en));
    expect(article.getAllByRole('group').map((group) => group.querySelectorAll('a').length)).toEqual(sections.map(({ sources }) => sources.length));
  });

  it('moves to a section from the list of its parts, without changing the address', async () => {
    HTMLElement.prototype.scrollIntoView = vi.fn();
    await open('sleep');
    const contents = within(await screen.findByRole('navigation', { name: 'In this article', hidden: true }));
    await userEvent.click(contents.getByRole('button', { name: /Learning by day/, hidden: true }));
    expect(screen.getByRole('heading', { level: 3, name: /Learning by day/ })).toHaveFocus();
    expect(window.location.hash).toBe('#/lessons/sleep');
  });
});

describe('difficult words in a lesson', () => {
  it.each([
    ['en', ['REM sleep', 'neurons', 'brainstem', 'cortex', 'hippocampus', 'fired']],
    ['vi', ['giấc ngủ REM', 'neuron', 'thân não', 'vỏ não', 'hồi hải mã', 'phát xung']],
  ])('are marked where they come first in the article, whatever the steps have marked (%s)', async (language, expected) => {
    localStorage.setItem('oba-language', language);
    await open('sleep');
    await screen.findAllByRole('heading', { level: 3 });
    const words = [...document.querySelectorAll('button[popovertarget]')];
    const inArticle = words.filter((word) => word.closest('section'));
    expect(inArticle.map((word) => word.textContent)).toEqual(expected);
    const inSteps = words.filter((word) => !word.closest('section')).map((word) => word.textContent.toLowerCase());
    expect(inSteps).toHaveLength(8);
    expect(new Set(inSteps).size).toBe(8);
  });

  it('stop the scene when they are opened, so that the step stays', async () => {
    await open('sleep');
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'brain waves' }));
    expect(document.querySelector('[role="dialog"][data-open="true"]')).toHaveAccessibleName('Brain waves');
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
  });
});
