/**
 * Scrolls the window back to the top immediately, then repeats once on the next animation frame.
 *
 * Why: in Chromium, an in-flight compositor smooth scroll started by `window.scrollTo({ behavior: 'smooth' })`
 * is not always cancelled by a single `window.scrollTo(0, 0)` (or even `{ behavior: 'instant' }`) issued on the
 * main thread; the compositor commits its remaining scroll delta on the following frame and leaves the page a few
 * pixels down. Re-applying `{ top: 0, behavior: 'instant' }` on the next frame clears that residual offset.
 */

/**
 * Instantly resets `window.scrollY` to `0` and confirms it on the next animation frame.
 * Returns a cleanup function that cancels the pending frame if the caller unmounts first.
 */
export function scrollToTop(): () => void {
  const reset = () => window.scrollTo({ top: 0, behavior: 'instant' });
  reset();
  if (typeof window.requestAnimationFrame !== 'function') return () => undefined;
  const frame = window.requestAnimationFrame(reset);
  return () => window.cancelAnimationFrame(frame);
}
