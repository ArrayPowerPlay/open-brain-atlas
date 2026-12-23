/**
 * Explains the phase that is playing right now.
 */
import { phaseIndexAt, type LessonScene } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import type { Clock } from '../clock/clock.ts';
import { useClockValue } from '../clock/useClockValue.ts';
import styles from './Caption.module.css';

/**
 * Renders the texts of all phases on top of each other and shows only the current one. The box is
 * therefore as tall as the longest text, and nothing below it moves while the scene plays.
 */
export function Caption({ clock, scene }: { clock: Clock; scene: LessonScene }) {
  const { t, pick } = useI18n();
  const current = useClockValue(clock, (value) => phaseIndexAt(scene, value.getTime()));
  return (
    <div className={styles.caption}>
      {scene.phases.map(({ id, title, text }, index) => (
        <div key={id} className={index === current ? styles.current : styles.hidden}>
          <p className={styles.step}>{t('lessons.step', { step: index + 1, total: scene.phases.length })}</p>
          <h3>{pick(title)}</h3>
          <p className={styles.text}>{pick(text)}</p>
        </div>
      ))}
    </div>
  );
}
