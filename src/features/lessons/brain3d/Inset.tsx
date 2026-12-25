/**
 * The extra picture of a lesson on the 3D brain, such as a hand or a heart: a small sheet of frosted glass in the upper
 * right corner. The camera makes room for it. A click or drag that starts here still reaches the stage.
 */
import type { Clock } from '../clock/clock.ts';
import { useClockValue } from '../clock/useClockValue.ts';
import styles from './Inset.module.css';
import type { BrainPlay, StoryInset } from './story.ts';

interface InsetProps {
  clock: Clock;
  play: BrainPlay;
  inset: StoryInset<string>;
  compact: boolean;
}

/** Renders the picture while the story shows it. Only this small part of the page renders again with every picture. */
export function Inset({ clock, play, inset: { Drawing, height = 200 }, compact }: InsetProps) {
  const time = useClockValue(clock, (current) => current.getTime());
  const strength = play.insetAt(time);
  if (strength <= 0) return null;
  return (
    <div className={`${styles.inset} ${compact ? styles.compact : ''}`} style={{ opacity: strength, aspectRatio: `200 / ${height}` }} aria-hidden="true" data-inset>
      <svg viewBox={`0 0 200 ${height}`}>
        {/* Next to nothing, but it changes all the time and covers everything: so the browser repaints the picture as a whole.
            When only the box around a moving part is painted anew, its edges stay visible as hairlines. */}
        <rect width="200" height={height} fill="var(--glass-rim)" opacity={0.004 + 0.002 * Math.sin(time * 1.3)} />
        <Drawing time={time} compact={compact} />
      </svg>
    </div>
  );
}
