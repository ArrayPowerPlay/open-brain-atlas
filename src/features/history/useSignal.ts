/**
 * Lets a signal run along the fibre of the timeline while the visitor scrolls. It writes only transforms, opacity and
 * the clipping of one small drawing, so scrolling stays light, and it stops as soon as the signal rests.
 */
import { useEffect, useRef, type RefObject } from 'react';
import { fibreOffset, followStep, isSettled, litShare, nearness, passed, readingLine, stretch, type Motion } from './signal.ts';

/** A piece of fibre with the knot at its top, measured from the top of the timeline. */
interface Piece {
  top: number;
  bottom: number;
  bend: number;
  lit: HTMLElement;
  knot: HTMLElement;
  era: string;
  /** What was written last, so that pieces far away cost nothing. */
  written: string;
}

/** Longest way, in pixels, that the signal runs when the page opens. */
const ENTRANCE = 420;

/** Measures every piece. Each one is a `[data-piece]` directly after its `[data-knot]`, inside a `[data-era]`. */
function measure(timeline: HTMLElement): Piece[] {
  const start = timeline.getBoundingClientRect().top;
  return [...timeline.querySelectorAll<HTMLElement>('[data-piece]')].map((element) => {
    const { top, bottom } = element.getBoundingClientRect();
    return {
      top: top - start,
      bottom: bottom - start,
      bend: Number(element.dataset.piece),
      lit: element.querySelector<HTMLElement>('[data-lit]')!,
      knot: element.previousElementSibling as HTMLElement,
      era: element.closest<HTMLElement>('[data-era]')?.dataset.era ?? '',
      written: '',
    };
  });
}

/** Shows how far the signal is on one piece and its knot. */
function light(piece: Piece, place: number) {
  const share = litShare(place, piece.top, piece.bottom).toFixed(4);
  const near = nearness(place - piece.top).toFixed(3);
  const behind = passed(place - piece.top).toFixed(3);
  const written = `${share} ${near} ${behind}`;
  if (written === piece.written) return;
  piece.written = written;
  // The sides stay open for the terminal, which is wider than the fibre and also hangs a little below it.
  piece.lit.style.clipPath = `inset(0 -20px calc(${((1 - Number(share)) * 100).toFixed(2)}% - ${(Number(share) * 20).toFixed(1)}px) -20px)`;
  piece.knot.style.setProperty('--near', near);
  piece.knot.style.setProperty('--behind', behind);
}

/**
 * Runs the signal. `timeline` contains the pieces, `signal` is the moving light. Pass a new `content` whenever other
 * events are shown. `onEra` is told the id of the era that is being read each time it changes.
 */
export function useSignal(
  timeline: RefObject<HTMLElement | null>,
  signal: RefObject<HTMLElement | null>,
  content: unknown,
  onEra: (era: string) => void,
) {
  const motion = useRef<Motion | null>(null);

  useEffect(() => {
    const box = timeline.current;
    const dot = signal.current;
    if (!box || !dot) return;
    let pieces = measure(box);
    let frame = 0;
    let before = 0;
    let era = '';

    /** Moves everything on by one frame, and asks for another one while the signal is on its way. */
    const draw = (now: number) => {
      frame = 0;
      const first = pieces[0];
      const last = pieces.at(-1);
      if (!first || !last) return;
      const page = document.documentElement;
      const line = readingLine(window.scrollY, page.scrollHeight - window.innerHeight, window.innerHeight);
      const target = Math.min(Math.max(line - window.scrollY - box.getBoundingClientRect().top, first.top), last.bottom);
      motion.current ??= { place: Math.max(first.top, target - ENTRANCE), speed: 0 };
      motion.current = followStep(motion.current, target, before ? (now - before) / 1000 : 1 / 60);
      const { place, speed } = motion.current;

      const current = pieces.findLast(({ top }) => top <= place) ?? first;
      const x = fibreOffset(litShare(place, current.top, current.bottom), current.bend);
      dot.style.transform = `translate3d(${x.toFixed(2)}px, ${place.toFixed(2)}px, 0) scaleY(${stretch(speed).toFixed(3)})`;
      pieces.forEach((piece) => light(piece, place));

      const reading = (pieces.findLast(({ top }) => top <= target) ?? first).era;
      if (reading !== era) {
        era = reading;
        onEra(reading);
      }
      before = now;
      if (isSettled(motion.current, target)) before = 0;
      else frame = requestAnimationFrame(draw);
    };
    /** Starts drawing, unless that is already happening. */
    const wake = () => {
      frame ||= requestAnimationFrame(draw);
    };
    /** Measures again after the page changed its size, for example while an event opens. */
    const remeasure = () => {
      pieces = measure(box);
      wake();
    };

    const observer = new ResizeObserver(remeasure);
    observer.observe(box);
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
    };
  }, [timeline, signal, content, onEra]);
}
