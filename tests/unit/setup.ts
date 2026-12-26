/**
 * Shared unit-test setup: adds DOM matchers, fills in browser features that jsdom lacks,
 * and unmounts rendered components after each test.
 */
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

/** jsdom has no matchMedia. This stand-in never matches, which means a wide screen. */
window.matchMedia = () => Object.assign(new EventTarget(), { matches: false }) as unknown as MediaQueryList;

/** jsdom has no layout, so nothing ever changes its size. */
window.ResizeObserver ??= class {
  /** Does nothing. */
  observe() {}
  /** Does nothing. */
  unobserve() {}
  /** Does nothing. */
  disconnect() {}
};

/** jsdom has no layout, so nothing ever scrolls out of sight. */
window.IntersectionObserver ??= class {
  /** Does nothing. */
  observe() {}
  /** Does nothing. */
  disconnect() {}
} as unknown as typeof IntersectionObserver;

/**
 * jsdom has no popovers. This stand-in covers what the site uses: `popovertarget` buttons, one open popover at a time that
 * closes on Escape or a press elsewhere, the selector `:popover-open` in `matches`, and the `toggle` event. How it looks and where it stands is tested in the browser.
 */
if (!('showPopover' in HTMLElement.prototype)) {
  const TOGGLE = 'data-popover-open';
  const current = () => document.querySelector<HTMLElement>(`[${TOGGLE}]`);

  /** Opens or closes a popover and reports it. */
  const setOpen = (popover: HTMLElement, open: boolean) => {
    if (popover.hasAttribute(TOGGLE) === open) return;
    popover.toggleAttribute(TOGGLE, open);
    // The style sheet of jsdom hides every popover, open or not.
    popover.style.display = open ? 'block' : '';
    // Browsers report it a moment later, too, when the focus has settled.
    queueMicrotask(() => popover.dispatchEvent(Object.assign(new Event('toggle'), { newState: open ? 'open' : 'closed' })));
  };

  Object.assign(HTMLElement.prototype, {
    /** Closes any other popover first. */
    showPopover(this: HTMLElement) {
      const other = current();
      if (other && other !== this) setOpen(other, false);
      setOpen(this, true);
    },
    /** Does nothing if it is closed. */
    hidePopover(this: HTMLElement) {
      setOpen(this, false);
    },
  });
  document.addEventListener('click', ({ target }) => {
    const pressed = target as Element;
    const id = pressed.closest('[popovertarget]')?.getAttribute('popovertarget');
    const popover = id ? document.getElementById(id) : null;
    const open = current();
    if (popover) popover[popover === open ? 'hidePopover' : 'showPopover']();
    else if (open && !open.contains(pressed)) open.hidePopover();
  });
  // Browsers do this after the page has seen the key, and only if the page has not used it.
  window.addEventListener('keydown', ({ key, defaultPrevented }) => {
    if (key === 'Escape' && !defaultPrevented) current()?.hidePopover();
  });
  const matches = Object.getOwnPropertyDescriptor(Element.prototype, 'matches')!.value as (selector: string) => boolean;
  Object.assign(Element.prototype, {
    /** jsdom does not know the selector `:popover-open` and would throw. */
    matches(this: Element, selector: string) {
      return selector === ':popover-open' ? this.hasAttribute(TOGGLE) : matches.call(this, selector);
    },
  });
}

afterEach(() => {
  cleanup();
});
