/**
 * Plays one scene: picture, controls and explanation, all driven by one clock.
 */
import { useEffect, useState } from 'react';
import { sceneDuration, type NeuronScene } from '../../../data/neuron/index.ts';
import { createClock } from '../clock/clock.ts';
import type { SceneDrawing } from '../scenes/types.ts';
import { Caption } from './Caption.tsx';
import { Controls } from './Controls.tsx';
import styles from './ScenePlayer.module.css';
import { Stage } from './Stage.tsx';

interface ScenePlayerProps {
  scene: NeuronScene;
  drawing: SceneDrawing;
  /** Speed to start with. Later changes of this value have no effect. */
  initialSpeed: number;
  onSpeedChange: (speed: number) => void;
}

/** Starts playing when it appears and stops at the end. Give it `key={scene.id}`, so each scene gets a fresh clock. */
export function ScenePlayer({ scene, drawing, initialSpeed, onSpeedChange }: ScenePlayerProps) {
  const [clock] = useState(() => createClock({ duration: sceneDuration(scene), speed: initialSpeed }));

  useEffect(() => {
    clock.play();
    return () => clock.pause();
  }, [clock]);

  return (
    <div className={styles.player}>
      <Stage clock={clock} scene={scene} drawing={drawing} />
      <div className={styles.controls}>
        <Controls clock={clock} scene={scene} onSpeedChange={onSpeedChange} />
      </div>
      <Caption clock={clock} scene={scene} />
    </div>
  );
}
