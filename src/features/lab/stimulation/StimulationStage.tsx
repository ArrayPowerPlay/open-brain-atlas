/**
 * Draws the experiment "Stimulate a neuron" in 3D, with the neuron and its inputs from the lesson "Excite or inhibit".
 * Loaded on demand, because it brings Three.js along.
 */
import { useEffect, useMemo } from 'react';
import { stimulate } from '../../../data/lab/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { ramp } from '../../lessons/drawing/motion.ts';
import { ExcitationWorld, useScenePalette } from '../../lessons/scenes/ExcitationStage.tsx';
import { excitationModel, TURN } from '../../lessons/scenes/excitationStage.ts';
import { Backdrop, type FarNeuron } from '../../lessons/stage3d/Backdrop.tsx';
import { Stage3D, type StageScript } from '../../lessons/stage3d/Stage3D.tsx';
import type { StageProps } from '../view.tsx';
import type { Stimulation } from './live.ts';
import { createStimulationPlay } from './play.ts';
import { anchorsOf, CAMERAS, LABELS, SIDES } from './view.ts';
import { VoltagePanel } from './VoltagePanel.tsx';

/** Neurons out of focus behind the scene. */
const FAR_NEURONS: readonly FarNeuron[] = [
  { at: [-10, 6, -18], turn: -0.6, size: 1.1 },
  { at: [12, 7.5, -22], turn: 2.6, size: 1.2 },
  { at: [2, -10, -20], turn: 0.5, size: 1 },
  { at: [-15, -6, -27], turn: 0.9, size: 1.2 },
];
const DUST = { centre: [1, 0, -3], room: [13, 8, 9] } as const;

/** Renders the picture. */
export default function StimulationStage({ clock, compact, onReady, simulation }: StageProps<Stimulation>) {
  const { pick } = useI18n();
  const palette = useScenePalette();
  const model = excitationModel(compact ? 'light' : 'full');
  const play = useMemo(() => createStimulationPlay(simulation, model.reach.terminals), [simulation, model]);
  useEffect(() => () => play.dispose(), [play]);
  const script = useMemo<StageScript>(
    () => ({
      camera: CAMERAS[compact ? 'compact' : 'wide'],
      anchors: anchorsOf(model, compact),
      // The ending and its sign grow dark with a weak input. The words stay, as they name what the slider is for.
      labelStrength: (_id, time) => ramp(time, 0.8, 1.4),
    }),
    [model, compact],
  );
  const labels = useMemo(() => LABELS.map((id) => ({ id, side: SIDES[id], text: pick(stimulate.labels[id]) })), [pick]);
  return (
    <Stage3D
      clock={clock}
      script={script}
      labels={labels}
      name={pick(stimulate.title)}
      description={pick(stimulate.description)}
      light={compact}
      onReady={onReady}
      overlay={<VoltagePanel clock={clock} simulation={simulation} compact={compact} />}
    >
      <Backdrop palette={palette} farNeurons={FAR_NEURONS} dust={compact ? 60 : 150} {...DUST} />
      <group rotation={[0, 0, compact ? TURN : 0]}>
        <ExcitationWorld key={compact ? 'light' : 'full'} model={model} palette={palette} play={play} />
      </group>
    </Stage3D>
  );
}
