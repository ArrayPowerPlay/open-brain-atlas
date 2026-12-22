/**
 * One text in the browser's storage that components can watch. When storage is blocked or full, the text is kept in
 * memory, so everything still works until the page is closed.
 */
import { useSyncExternalStore } from 'react';

/** A readable, settable and observable text. */
export interface SavedText {
  get: () => string | null;
  /** Saves a text; null removes it. */
  set: (text: string | null) => void;
  /** React hook that returns the current text and re-renders when it changes. */
  use: () => string | null;
}

/** Connects one storage key. `getStorage` is a function because merely touching blocked storage throws. */
export function createSavedText(getStorage: () => Storage, key: string): SavedText {
  const listeners = new Set<() => void>();
  let unsaved: string | null | undefined;

  /** Returns the stored text, or null when there is none or storage is blocked. */
  function get() {
    if (unsaved !== undefined) return unsaved;
    try {
      return getStorage().getItem(key);
    } catch {
      return null;
    }
  }

  /** Saves the text and tells every watcher. */
  function set(text: string | null) {
    try {
      if (text === null) getStorage().removeItem(key);
      else getStorage().setItem(key, text);
      unsaved = undefined;
    } catch {
      unsaved = text;
    }
    listeners.forEach((notify) => notify());
  }

  /** Watches changes made here and, for localStorage, in other browser tabs. */
  function subscribe(onChange: () => void) {
    listeners.add(onChange);
    window.addEventListener('storage', onChange);
    return () => {
      listeners.delete(onChange);
      window.removeEventListener('storage', onChange);
    };
  }

  return { get, set, use: () => useSyncExternalStore(subscribe, get) };
}
