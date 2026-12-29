/**
 * Remembers how the visitor left each page, so that the back and forward buttons lead to the same place in the same state.
 *
 * Every step in the browser's history is a visit with a key in `history.state`. The visits themselves are kept in memory: how far
 * the page was scrolled, and what its components asked to remember with `useVisitState` or `useRemember`. They are also
 * saved in `history.state`, which the browser keeps for as long as the tab is open, for after a reload or a visit to another site.
 */
import { useEffect, useState } from 'react';

interface Visit {
  readonly key: string;
  /** The hash of the page whose link or button led here. Undefined for the first page, and when nobody knows any more. */
  readonly from?: string;
  /** How far the page was scrolled, in pixels. */
  top: number;
  /** What the components of the page remembered, by name. Must be plain data. */
  values: Record<string, unknown>;
}

/** What this module keeps in `history.state`. */
interface SavedState {
  visit?: string;
  visits?: readonly Visit[];
}

/** Most visits to save when the visitor leaves the site. Nobody goes back further. */
const MOST_SAVED = 30;
/** How long the page must stand still before its place is saved, in milliseconds. Browsers limit how often that may happen. */
const SAVE_DELAY = 200;
/** What a visitor does to move the page or to use it. From then on it must stay where they put it. */
const ACTIONS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;

let keyCount = 0;
/** Starts an empty visit. Its key never comes again, also not after a reload. */
const createVisit = (key = `${Date.now()}-${(keyCount += 1)}`, from?: string): Visit => ({ key, from, top: 0, values: {} });

const visits = new Map<string, Visit>();
let current = createVisit();
/** Reads what the components of this visit want to remember. Undefined once the component has gone from the page. */
const readers = new Map<string, (() => unknown) | undefined>();
/** Where the page came to rest when it was last brought back. It may have been too short to get any further. */
let restedAt: number | undefined;
/** Set while the page is brought back to its place. Ends that. */
let stopReturning: (() => void) | undefined;
/** True while an address is only being corrected, which is not a new visit. */
let isSameVisit = false;

const savedState = () => (window.history.state ?? {}) as SavedState;

/** Tells whether the page is still on its way back: too short for its place, and not moved by the visitor either. */
function isShortOfPlace() {
  const page = document.documentElement;
  return window.scrollY === restedAt && page.scrollHeight - page.clientHeight < current.top;
}

/** Notes how the page on screen is being left. What has not arrived yet stays as it was remembered. */
function noteCurrent() {
  if (!isReturning() && !isShortOfPlace()) current.top = window.scrollY;
  const values = { ...current.values };
  readers.forEach((read, name) => {
    if (read) values[name] = read();
    else delete values[name];
  });
  current.values = values;
  // Last in the map means visited last.
  visits.delete(current.key);
  visits.set(current.key, current);
}

/** Writes the key of the current visit into the browser's history. */
const markEntry = () => window.history.replaceState({ ...savedState(), visit: current.key } satisfies SavedState, '');

/**
 * Keeps the page at a place while its content arrives: as far down as it is long enough for, again whenever its height changes,
 * until the visitor does something themselves.
 */
function returnTo(top: number) {
  const page = document.documentElement;
  let place = 0;
  let height = 0;
  const apply = () => {
    window.scrollTo({ top, behavior: 'instant' });
    place = window.scrollY;
    restedAt = place;
    height = page.scrollHeight;
  };
  /** Notices scrolling by other means, such as the scroll bar or a screen reader. If the height has changed, it was the browser. */
  const onScroll = () => {
    if (page.scrollHeight === height && Math.abs(window.scrollY - place) > 2) stop();
  };
  // Its first call comes before the next frame is shown, when the new page is already there.
  const sizes = new ResizeObserver(apply);
  sizes.observe(document.body);
  let frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(() => {
      // Once more: the rest of a smooth scroll may still have moved the page, see scrollToTop.ts.
      apply();
      window.addEventListener('scroll', onScroll, { passive: true });
    });
  });
  const stop = () => {
    stopReturning = undefined;
    sizes.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', onScroll);
    ACTIONS.forEach((action) => window.removeEventListener(action, stop, true));
  };
  ACTIONS.forEach((action) => window.addEventListener(action, stop, { capture: true, passive: true }));
  stopReturning = stop;
}

/** Follows the browser to another entry of its history. An entry without a key is a new visit. */
function onAddressChange({ oldURL }: HashChangeEvent) {
  const { visit: key } = savedState();
  if (key === current.key) return;
  if (isSameVisit) {
    isSameVisit = false;
    markEntry();
    return;
  }
  noteCurrent();
  stopReturning?.();
  readers.clear();
  restedAt = undefined;
  const known = key === undefined ? undefined : visits.get(key);
  // An entry with a key that is no longer known was reached by "back" or "forward", which says nothing about its origin.
  current = known ?? createVisit(key, key === undefined ? new URL(oldURL).hash : undefined);
  if (known) returnTo(known.top);
  else markEntry();
}

/** Saves all visits, because leaving the site empties the memory. */
function save() {
  // The address has just changed and the page has not heard of it yet: that entry belongs to the next visit.
  if (savedState().visit !== current.key) return;
  noteCurrent();
  const state: SavedState = { ...savedState(), visit: current.key, visits: [...visits.values()].slice(-MOST_SAVED) };
  window.history.replaceState(state, '');
}

/** Continues a visit after a reload, or after the visitor comes back from another site. */
function continueVisit() {
  const { visit: key, visits: saved = [] } = savedState();
  saved.forEach((visit) => visits.set(visit.key, visit));
  const known = key === undefined ? undefined : visits.get(key);
  current = known ?? createVisit(key);
  if (!known) {
    markEntry();
    return;
  }
  const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  // A reload starts the page afresh, only not from its top.
  if (navigation?.type === 'reload') known.values = {};
  returnTo(known.top);
}

/**
 * Starts to remember. Call it once, before the first page is drawn: it must hear of a new address before the page does.
 * Without it every page opens at its top.
 */
export function startVisits() {
  // The browser would scroll at once, to a place that the old page still has and the new one does not have yet.
  window.history.scrollRestoration = 'manual';
  continueVisit();
  window.addEventListener('hashchange', onAddressChange);
  window.addEventListener('pagehide', save);
  // Some browsers no longer take anything when the page is reloaded, and phones may drop a page without a word.
  let timer = 0;
  window.addEventListener(
    'scroll',
    () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(save, SAVE_DELAY);
    },
    { passive: true },
  );
}

/** Tells whether the page is being brought back to where the visitor left it. Nothing else may scroll it then. */
export const isReturning = () => stopReturning !== undefined;

/** Ends that, for a page that knows a better place, such as the entry in its address. */
export const cancelReturn = () => stopReturning?.();

/** Scrolls a page that has just opened to its top, unless the visitor returns to it. */
export function startAtTop() {
  if (!isReturning()) window.scrollTo(0, 0);
}

/** Replaces the address without a new visit: what is remembered stays with the page. */
export function replaceAddress(address: string) {
  if (window.location.hash === address) return;
  isSameVisit = true;
  window.location.replace(address);
}

/** Returns the hash of the page from which the visitor came to this one, also after a reload or when they return to it later. */
export const cameFrom = () => current.from;

/** Returns what was remembered under a name when the visitor left this page, or undefined if this is a new visit. */
export const recall = <T>(name: string) => current.values[name] as T | undefined;

/** Hook that remembers what `read` returns at the moment when the visitor leaves the page. It must be plain data. */
export function useRemember(name: string, read: () => unknown) {
  useEffect(() => {
    readers.set(name, read);
    return () => {
      if (readers.get(name) === read) readers.set(name, undefined);
    };
  });
}

/** Like `useState`, but the back and forward buttons bring the value back. It must be plain data. */
export function useVisitState<T>(name: string, initial: T | (() => T)) {
  const [value, setValue] = useState<T>(() => recall<T>(name) ?? (initial instanceof Function ? initial() : initial));
  useRemember(name, () => value);
  return [value, setValue] as const;
}
