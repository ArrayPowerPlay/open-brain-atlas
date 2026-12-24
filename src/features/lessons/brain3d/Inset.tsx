/**
 * The extra picture of a lesson on the 3D brain, such as a hand or a heart: a small sheet of frosted glass in the upper
 * right corner. The camera makes room for it. A click or drag that starts here still reaches the stage.
 */
import type { ComponentType } from 'react';
import type { Clock } from '../clock/clock.ts';
import { useClockValue } from '../clock/useClockValue.ts';
import styles from './Inset.module.css';
import type { BrainPlay } from './story.ts';

interface InsetProps {
  clock: Clock;
  play: BrainPlay;
  Drawing: ComponentType<{ time: number }>;
  compact: boolean;
}

/** Renders the picture while the story shows it. Only this small part of the page renders again with every picture. */
export function Inset({ clock, play, Drawing, compact }: InsetProps) {
  const time = useClockValue(clock, (current) => current.getTime());
  const strength = play.insetAt(time);
  if (strength <= 0) return null;
  return (
    <div className={`${styles.inset} ${compact ? styles.compact : ''}`} style={{ opacity: strength }} aria-hidden="true" data-inset>
      <svg viewBox="0 0 200 200">
        <Drawing time={time} />
      </svg>
    </div>
  );
}
