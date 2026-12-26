/**
 * Brings an entry of a long page, which a link leads to, into view.
 */

/**
 * Scrolls to an element and moves the focus to its heading. It waits for the next frame, because the application
 * scrolls to the top when the tab changes. Fonts that arrive later change the height of the text above, so it corrects
 * the place once, unless the visitor has scrolled in the meantime. Returns a function that cancels it.
 */
export function bringIntoView(id: string): () => void {
  let isCancelled = false;
  const frame = requestAnimationFrame(() => {
    const element = document.getElementById(id);
    if (!element) return;
    element.scrollIntoView({ block: 'start' });
    element.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true });
    const place = window.scrollY;
    void document.fonts?.ready.then(() => {
      if (!isCancelled && window.scrollY === place) element.scrollIntoView({ block: 'start' });
    });
  });
  return () => {
    isCancelled = true;
    cancelAnimationFrame(frame);
  };
}
