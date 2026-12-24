/**
 * Turns the words and the story of a lesson into its drawing: the 3D stage, loaded on demand, and the flat stand-in for
 * browsers without 3D graphics. This is all that a lesson on the 3D brain needs to register.
 */
import { lazy } from 'react';
import type { LessonScene } from '../../../data/lessons/index.ts';
import type { Drawing3DProps, SceneDrawing, SceneProps } from '../scenes/types.ts';
import { FlatBrain } from './FlatBrain.tsx';
import { playStory, type BrainStory } from './story.ts';

/** Creates the drawing of a lesson that plays on the 3D brain. */
export function brainDrawing<Phase extends string, Label extends string>(scene: LessonScene<Phase, Label>, story: BrainStory<Phase, Label>): SceneDrawing {
  const play = playStory(scene, story);
  const { inset, caption } = story;
  return {
    Scene: (props: SceneProps) => <FlatBrain scene={scene} play={play} inset={inset} caption={caption} {...props} />,
    wideSize: { width: 960, height: 480 },
    compactSize: { width: 380, height: 304 },
    Stage3D: lazy(async () => {
      const { default: BrainStage } = await import('./BrainStage.tsx');
      return { default: (props: Drawing3DProps) => <BrainStage scene={scene} play={play} inset={inset} caption={caption} {...props} /> };
    }),
  };
}
