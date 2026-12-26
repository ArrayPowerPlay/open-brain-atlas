/**
 * Brings the verdict on an answer into view, for every page that asks a question in words.
 */

/** Room above a question that the page scrolls to, in pixels: too little for the line before it to show. */
export const ABOVE_QUESTION = 8;
/** The same above an answer. The answers stand close together, so more would show the edge of the one before. */
const ABOVE_ANSWER = 4;

/**
 * Scrolls a page without a picture until the verdict is in view above the button that sticks to the bottom. It stops
 * only where a part of the page begins, so that the header never cuts through a line: at the top if the whole verdict
 * fits, else at the question. When not even the first line of the verdict would show there, it goes on to the first answer
 * that lets the whole verdict show, and to the verdict itself on very small screens. When the page ends too early for that,
 * `box` gets the missing room below it. Returns a function that takes this room away again.
 */
export function scrollToVerdict(box: HTMLElement, prompt: HTMLElement, line: HTMLElement, verdict: HTMLElement, button: HTMLElement) {
  const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height'));
  const edge = header * parseFloat(getComputedStyle(document.documentElement).fontSize);
  // Where the button sticks. It may not be there yet: below a long question it still waits further down the page.
  const bar = button.parentElement ?? button;
  const inBar = button.getBoundingClientRect().top - bar.getBoundingClientRect().bottom;
  const buttonTop = document.documentElement.clientHeight - parseFloat(getComputedStyle(bar).bottom) + inBar;
  /** Returns how far to scroll to bring the end of an element above the button. */
  const reach = (element: HTMLElement) => element.getBoundingClientRect().bottom + window.scrollY - buttonTop;
  /** Returns how far to scroll to bring the start of an element below the header. */
  const startOf = (element: HTMLElement, above = ABOVE_QUESTION) => element.getBoundingClientRect().top + window.scrollY - edge - above;
  let top = startOf(prompt);
  if (reach(verdict) <= 0) top = 0;
  else if (reach(line) > top) {
    const answers = [...(prompt.parentElement?.querySelectorAll<HTMLElement>('ol > li') ?? [])];
    const answer = answers.find((candidate) => startOf(candidate, ABOVE_ANSWER) >= reach(verdict));
    top = answer ? startOf(answer, ABOVE_ANSWER) : startOf(line);
  }
  const page = document.documentElement;
  const missing = Math.ceil(top - (page.scrollHeight - page.clientHeight));
  if (top > 0 && missing > 0) box.style.marginBottom = `${missing}px`;
  window.scrollTo({ top, behavior: 'smooth' });
  return () => {
    box.style.marginBottom = '';
  };
}
