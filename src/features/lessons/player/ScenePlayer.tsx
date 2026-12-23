/**
 * Plays one scene: picture, controls and explanation, all driven by one clock.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { sceneDuration, type LessonScene } from '../../../data/lessons/index.ts';
import { createClock } from '../clock/clock.ts';
import type { SceneDrawing } from '../scenes/types.ts';
import { Caption } from './Caption.tsx';
import { Controls } from './Controls.tsx';
import styles from './ScenePlayer.module.css';
import { Stage } from './Stage.tsx';

interface ScenePlayerProps {
  scene: LessonScene;
  drawing: SceneDrawing;
  /** Speed to start with. Later changes of this value have no effect. */
  initialSpeed: number;
  onSpeedChange: (speed: number) => void;
}

/** Starts playing as soon as the picture is there and stops at the end. Give it `key={scene.id}`, so each scene gets a fresh clock. */
export function ScenePlayer({ scene, drawing, initialSpeed, onSpeedChange }: ScenePlayerProps) {
  const [clock] = useState(() => createClock({ duration: sceneDuration(scene), speed: initialSpeed }));

  const started = useRef(false);
  /** Starts the scene with its first picture. Later pictures change nothing. */
  const start = useCallback(() => {
    if (started.current) return;
    started.current = true;
    clock.play();
  }, [clock]);

  useEffect(
    () => () => {
      clock.pause();
      started.current = false;
    },
    [clock],
  );

  return (
    <div className={styles.player}>
      <Stage clock={clock} scene={scene} drawing={drawing} onReady={start} />
      <Controls clock={clock} scene={scene} onSpeedChange={onSpeedChange} />
      <Caption clock={clock} scene={scene} />
    </div>
  );
}
