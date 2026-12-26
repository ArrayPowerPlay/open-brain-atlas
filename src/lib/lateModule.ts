/**
 * Code that improves a page but that the page does not wait for.
 */
import { useSyncExternalStore } from 'react';

/**
 * Prepares such a module. `load` downloads it, once, and `use` is a hook that returns it as soon as it is there. If the download
 * fails, it stays undefined: the page must be complete without it.
 */
export function createLateModule<Module>(download: () => Promise<Module>) {
  let loaded: Module | undefined;
  let loading: Promise<void> | undefined;
  const listeners = new Set<() => void>();
  return {
    load: () => {
      loading ??= download().then(
        (module) => {
          loaded = module;
          listeners.forEach((listener) => listener());
        },
        (error: unknown) => console.warn('A part of the page did not load:', error),
      );
    },
    use: () =>
      useSyncExternalStore(
        (listener) => {
          listeners.add(listener);
          return () => listeners.delete(listener);
        },
        () => loaded,
      ),
  };
}
