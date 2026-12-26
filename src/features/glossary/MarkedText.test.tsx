/**
 * Tests for difficult words in a text: opening and closing the meaning, focus, and the text itself.
 * jsdom has no popovers; tests/unit/setup.ts stands in for them, and tests/e2e/reading.spec.ts repeats this in a browser.
 */
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMarker } from '../../data/glossary/index.ts';
import { LANGUAGE_STORAGE_KEY, type Language } from '../../i18n/index.ts';
import { MarkedText } from './MarkedText.tsx';

const TEXT = 'It runs (through the pons, the medulla) and on to the cortex.';

/** Shows the text with a control after it. */
function show(text = TEXT, onOpen?: () => void, language: Language = 'en') {
  return render(
    <>
      <p data-testid="text">
        <MarkedText pieces={createMarker(language, 'any')(text)} onOpen={onOpen} />
      </p>
      <button type="button">Elsewhere</button>
    </>,
  );
}

const word = (name: string) => screen.getByRole('button', { name });
/** The open card. Its attribute comes from the component, so this also tests that it knows. */
const openCard = () => document.querySelector<HTMLElement>('[role="dialog"][data-open="true"]');

beforeEach(() => localStorage.clear());

describe('MarkedText', () => {
  it.each([TEXT, 'Pons/medulla', 'pons', '“Pons”, medulla.', 'No such word here.'])('keeps the text as it is: %s', (text) => {
    show(text);
    expect(screen.getByTestId('text')).toHaveTextContent(text, { normalizeWhitespace: false });
  });

  it('keeps punctuation on the line of its word', () => {
    show();
    expect(word('pons').parentElement).toHaveTextContent(/^pons,$/);
    expect(word('medulla').parentElement).toHaveTextContent(/^medulla\)$/);
  });

  it('opens the meaning with a link to the region, and closes it with a second press', async () => {
    const onOpen = vi.fn();
    show(TEXT, onOpen);
    expect(word('pons')).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(word('pons'));
    expect(word('pons')).toHaveAttribute('aria-expanded', 'true');
    expect(openCard()).toHaveFocus();
    expect(openCard()).toHaveAccessibleName('Pons');
    expect(openCard()).toHaveAccessibleDescription(/middle part of the brainstem/);
    expect(openCard()!.querySelector('a[href^="#"]')).toHaveAttribute('href', '#/region/pons');
    expect(onOpen).toHaveBeenCalledOnce();
    await userEvent.click(word('pons'));
    expect(openCard()).toBeNull();
    expect(onOpen).toHaveBeenCalledOnce();
  });

  it.each([
    ['en', 'The medulla.', 'medulla', 'Also called: medulla oblongata'],
    ['vi', 'Đây là hành não.', 'hành não', 'Còn gọi là: hành tuỷ'],
    ['vi', 'Một synapse.', 'synapse', 'Còn gọi là: synap, khớp thần kinh'],
  ] as const)('gives the other names of a word (%s: %s)', async (language, text, name, line) => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    show(text, undefined, language);
    await userEvent.click(word(name));
    expect(openCard()).toHaveTextContent(line);
    expect(openCard()).toHaveAccessibleDescription(new RegExp(`${line}$`));
  });

  it('has no such line for a word without other names', async () => {
    show();
    await userEvent.click(word('pons'));
    expect(openCard()).not.toHaveTextContent('Also called');
  });

  it('has no link to a region for a word that is not one region', async () => {
    show();
    await userEvent.click(word('cortex'));
    expect(openCard()!.querySelector('a[href^="#/region/"]')).toBeNull();
  });

  it('uses Escape only while its card is open, even before the browser has reported a change', () => {
    show();
    /** Presses Escape and tells whether the page may still act on it. */
    const escape = () => fireEvent.keyDown(word('pons'), { key: 'Escape' });
    expect(escape()).toBe(true);
    fireEvent.click(word('pons'));
    expect(escape()).toBe(false);
    expect(escape()).toBe(true);
  });

  it.each(['{Enter}', ' '])('opens with the key "%s" and gives the focus back on Escape', async (key) => {
    show();
    word('medulla').focus();
    await userEvent.keyboard(key);
    expect(openCard()).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(openCard()).toBeNull();
    expect(word('medulla')).toHaveFocus();
  });

  it('closes on a press elsewhere, and leaves the focus on the control that was pressed', async () => {
    show();
    await userEvent.click(word('pons'));
    await userEvent.click(screen.getByRole('button', { name: 'Elsewhere' }));
    expect(openCard()).toBeNull();
    expect(screen.getByRole('button', { name: 'Elsewhere' })).toHaveFocus();
    await userEvent.click(word('pons'));
    await userEvent.click(screen.getByTestId('text'));
    expect(openCard()).toBeNull();
    expect(word('pons')).toHaveFocus();
  });

  it('shows one meaning at a time', async () => {
    show();
    await userEvent.click(word('pons'));
    await userEvent.click(word('medulla'));
    expect(openCard()).toHaveAccessibleName('Medulla');
    expect(document.querySelectorAll('[data-open="true"]')).toHaveLength(1);
  });
});
