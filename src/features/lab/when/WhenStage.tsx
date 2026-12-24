/**
 * The 3D picture of "When you…": the stage of the lessons on the 3D brain, driven by the simulation. Loaded on demand.
 */
import { WHEN_CAPTION, WHEN_CAPTION_SHORT } from '../../../data/lab/when/index.ts';
import BrainStage from '../../lessons/brain3d/BrainStage.tsx';
import type { StageProps } from '../view.tsx';
import type { When } from './live.ts';
import { whenScene } from './scene.ts';

/** Renders the picture. */
export default function WhenStage({ simulation, ...drawing }: StageProps<When>) {
  return <BrainStage {...drawing} scene={whenScene} play={simulation.play} caption={drawing.compact ? WHEN_CAPTION_SHORT : WHEN_CAPTION} />;
}
