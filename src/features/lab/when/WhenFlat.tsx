/**
 * The flat drawing of "When you…", for browsers without 3D graphics: the same stories on the outlines of the brain.
 */
import { WHEN_CAPTION, WHEN_CAPTION_SHORT } from '../../../data/lab/when/index.ts';
import { when } from '../../../data/lab/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { FlatBrain } from '../../lessons/brain3d/FlatBrain.tsx';
import { useClockValue } from '../../lessons/clock/useClockValue.ts';
import type { FlatProps } from '../view.tsx';
import type { When } from './live.ts';
import { whenScene } from './scene.ts';
import styles from './WhenFlat.module.css';

/** Renders the drawing. */
export function WhenFlat({ clock, simulation, compact }: FlatProps<When>) {
  const { pick } = useI18n();
  const time = useClockValue(clock, (current) => current.getTime());
  return (
    <>
      <svg viewBox={compact ? '0 0 380 304' : '0 0 960 480'} className={styles.drawing} role="img" aria-label={pick(when.description)}>
        <FlatBrain scene={whenScene} play={simulation.play} time={time} compact={compact} />
      </svg>
      <p className={styles.caption}>{pick(compact ? WHEN_CAPTION_SHORT : WHEN_CAPTION)}</p>
    </>
  );
}
