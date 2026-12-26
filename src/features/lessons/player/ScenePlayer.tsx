/**
 * Plays one scene: picture, controls and explanation, all driven by one clock.
 * Also reports phase changes and the leaving position to the personal pathway store.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { phaseIndexAt, sceneDuration, type LessonScene } from '../../../data/lessons/index.ts';
import { useRemember } from '../../../router/visits.ts';
import { createClock } from '../clock/clock.ts';
import { shouldMarkWatched } from '../pathway/model.ts';
import { recordSceneProgress } from '../pathway/pathwayState.ts';
import type { SceneDrawing } from '../scenes/types.ts';
import { Caption } from './Caption.tsx';
import { Controls } from './Controls.tsx';
import styles from './ScenePlayer.module.css';
import { Stage } from './Stage.tsx';

/** Name under which a scene is remembered when the visitor leaves the page. */
export const SCENE_MEMORY = 'scene';

/** How a scene was left. */
export interface SceneMoment {
  time: number;
  speed: number;
  /** True if the visitor had paused it, or it was over. */
  isPaused: boolean;
}

interface ScenePlayerProps {
  scene: LessonScene;
  drawing: SceneDrawing;
  /** Speed to start with. Later changes of this value have no effect. */
  initialSpeed: number;
  /** Optional starting moment when resuming from the overview. */
  initialTime?: number;
  /** Keeps the scene from starting by itself. */
  isPaused?: boolean;
  onSpeedChange: (speed: number) => void;
}

/** Starts playing as soon as the picture is there and stops at the end. Give it `key={scene.id}`, so each scene gets a fresh clock. */
export function ScenePlayer({ scene, drawing, initialSpeed, initialTime = 0, isPaused = false, onSpeedChange }: ScenePlayerProps) {
  const [clock] = useState(() => {
    const created = createClock({ duration: sceneDuration(scene), speed: initialSpeed });
    if (initialTime > 0) created.seek(initialTime);
    return created;
  });

  const player = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  /** True while every part of the player is scrolled out of sight. */
  const away = useRef(false);
  /** True if the scene should go on when the player comes back into sight. */
  const goOn = useRef(false);

  /** Starts the scene with its first picture. Later pictures change nothing. */
  const start = useCallback(() => {
    if (started.current) return;
    started.current = true;
    if (isPaused) return;
    if (away.current) goOn.current = true;
    else clock.play();
  }, [clock, isPaused]);

  /** Holds the scene while a word is explained, or its step would be gone. Also keeps it from starting under the open card. */
  const hold = useCallback(() => {
    started.current = true;
    clock.pause();
  }, [clock]);

  useRemember(
    SCENE_MEMORY,
    (): SceneMoment => ({
      time: clock.getTime(),
      speed: clock.getSpeed(),
      isPaused: started.current ? !clock.isPlaying() && !goOn.current : isPaused,
    }),
  );

  // While the visitor reads further down, the scene waits: nothing is missed, and drawing it unseen would make the page jerky.
  useEffect(() => {
    // Its parts are watched, not the player: on phones held sideways it has no box of its own (see ScenePlayer.module.css).
    const inSight = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) inSight[isIntersecting ? 'add' : 'delete'](target);
      away.current = inSight.size === 0;
      if (away.current && clock.isPlaying()) {
        goOn.current = true;
        clock.pause();
      } else if (!away.current && goOn.current) {
        goOn.current = false;
        clock.play();
      }
    });
    const parts = player.current!;
    /** Watches every part. Those already watched stay as they are. */
    const watch = () => [...parts.children].forEach((part) => observer.observe(part));
    watch();
    // The picture is replaced when the 3D stage fails.
    const replaced = new MutationObserver(watch);
    replaced.observe(parts, { childList: true });
    return () => {
      replaced.disconnect();
      observer.disconnect();
    };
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
    <div ref={player} className={styles.player}>
      <Stage clock={clock} scene={scene} drawing={drawing} onReady={start} />
      <Controls clock={clock} scene={scene} onSpeedChange={onSpeedChange} />
      <Caption clock={clock} scene={scene} onOpenWord={hold} />
    </div>
  );
}
