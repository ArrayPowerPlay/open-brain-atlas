/**
 * Plays one scene: picture, controls and explanation, all driven by one clock.
 * Also reports phase changes and the leaving position to the personal pathway store.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { phaseIndexAt, sceneDuration, type LessonScene } from '../../../data/lessons/index.ts';
import { createClock } from '../clock/clock.ts';
import { shouldMarkWatched } from '../pathway/model.ts';
import { recordSceneProgress } from '../pathway/pathwayState.ts';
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
  /** Optional starting moment when resuming from the overview. */
  initialTime?: number;
  onSpeedChange: (speed: number) => void;
}

/** Starts playing as soon as the picture is there and stops at the end. Give it `key={scene.id}`, so each scene gets a fresh clock. */
export function ScenePlayer({ scene, drawing, initialSpeed, initialTime = 0, onSpeedChange }: ScenePlayerProps) {
  const [clock] = useState(() => {
    const created = createClock({ duration: sceneDuration(scene), speed: initialSpeed });
    if (initialTime > 0) created.seek(initialTime);
    return created;
  });

  const started = useRef(false);
  /** Starts the scene with its first picture. Later pictures change nothing. */
  const start = useCallback(() => {
    if (started.current) return;
    started.current = true;
    clock.play();
  }, [clock]);

  useEffect(() => {
    let lastPhase = phaseIndexAt(scene, clock.getTime());
    let wasPlaying = clock.isPlaying();

    /** Saves progress when the visitor enters a new step or pauses the scene. */
    const onClockChange = () => {
      const time = clock.getTime();
      const phase = phaseIndexAt(scene, time);
      const playing = clock.isPlaying();
      const pausedNow = wasPlaying && !playing;
      wasPlaying = playing;

      if (phase !== lastPhase || pausedNow) {
        lastPhase = phase;
        recordSceneProgress(scene.id, time, shouldMarkWatched(scene, time));
      }
    };

    const unsubscribe = clock.subscribe(onClockChange);
    return () => {
      unsubscribe();
      const time = clock.getTime();
      recordSceneProgress(scene.id, time, shouldMarkWatched(scene, time));
      clock.pause();
      started.current = false;
    };
  }, [clock, scene]);

  return (
    <div className={styles.player}>
      <Stage clock={clock} scene={scene} drawing={drawing} onReady={start} />
      <Controls clock={clock} scene={scene} onSpeedChange={onSpeedChange} />
      <Caption clock={clock} scene={scene} />
    </div>
  );
}
