/**
 * Explains the phase that is playing right now.
 */
import { useMemo } from 'react';
import { phaseIndexAt, type LessonScene } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { MarkedText } from '../../glossary/MarkedText.tsx';
import type { Clock } from '../clock/clock.ts';
import { useClockValue } from '../clock/useClockValue.ts';
import { markSteps } from '../lessonMarks.ts';
import styles from './Caption.module.css';

interface CaptionProps {
  clock: Clock;
  scene: LessonScene;
  /** Called when the visitor opens the meaning of a word. */
  onOpenWord: () => void;
}

/**
 * Renders the texts of all phases on top of each other and shows only the current one. The box is
 * therefore as tall as the longest text, and nothing below it moves while the scene plays.
 */
export function Caption({ clock, scene, onOpenWord }: CaptionProps) {
  const { t, pick, language } = useI18n();
  const steps = useMemo(() => markSteps(scene, language), [scene, language]);
  const current = useClockValue(clock, (value) => phaseIndexAt(scene, value.getTime()));
  return (
    <div className={styles.caption}>
      {scene.phases.map(({ id, title }, index) => (
        <div key={id} className={index === current ? styles.current : styles.hidden}>
          <p className={styles.step}>{t('lessons.step', { step: index + 1, total: scene.phases.length })}</p>
          <h2>{pick(title)}</h2>
          <p className={styles.text}>
            <MarkedText pieces={steps[index]!} onOpen={onOpenWord} />
          </p>
        </div>
      ))}
    </div>
  );
}
