/**
 * Draws the experiment "Stimulate a neuron" in 3D, with the neuron and its inputs from the lesson "Excite or inhibit".
 * Loaded on demand, because it brings Three.js along.
 */
import { useEffect, useMemo } from 'react';
import { stimulate } from '../../../data/lab/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { ramp } from '../../lessons/drawing/motion.ts';
import { ExcitationWorld, useScenePalette } from '../../lessons/scenes/ExcitationStage.tsx';
import { anchorAt, excitationModel, PANEL_SHARE, TURN } from '../../lessons/scenes/excitationStage.ts';
import { Backdrop, type FarNeuron } from '../../lessons/stage3d/Backdrop.tsx';
import type { Shot } from '../../lessons/stage3d/cameraPath.ts';
import { Stage3D, type StageScript } from '../../lessons/stage3d/Stage3D.tsx';
import { createStill } from '../stillCamera.ts';
import type { StageProps } from '../view.tsx';
import { INHIBITORY, type Stimulation } from './live.ts';
import { createStimulationPlay } from './play.ts';
import { VoltagePanel } from './VoltagePanel.tsx';

/** Neurons out of focus behind the scene. */
const FAR_NEURONS: readonly FarNeuron[] = [
  { at: [-10, 6, -18], turn: -0.6, size: 1.1 },
  { at: [12, 7.5, -22], turn: 2.6, size: 1.2 },
  { at: [2, -10, -20], turn: 0.5, size: 1 },
  { at: [-15, -6, -27], turn: 0.9, size: 1.2 },
];
const DUST = { centre: [1, 0, -3], room: [13, 8, 9] } as const;

/** The whole neuron with its inputs. On phones the axon points down. */
const SHOTS: Record<'wide' | 'compact', Shot> = {
  wide: { look: [2, -0.25, 0], azimuth: -0.16, elevation: 0.1, width: 15, height: 7.6 },
  compact: { look: [0, -1.4, 0], azimuth: -0.1, elevation: 0.08, width: 7.2, height: 11.6 },
};
const SIDES = { excitatory: 'above', inhibitory: 'below' } as const;
const NAMES = ['excitatory', 'inhibitory'] as const;

/** Renders the picture. */
export default function StimulationStage({ clock, compact, onReady, simulation }: StageProps<Stimulation>) {
  const { pick } = useI18n();
  const palette = useScenePalette();
  const model = excitationModel(compact ? 'light' : 'full');
  const play = useMemo(() => createStimulationPlay(simulation, model.reach.terminals), [simulation, model]);
  useEffect(() => () => play.dispose(), [play]);
  const script = useMemo<StageScript>(
    () => ({
      camera: createStill(SHOTS[compact ? 'compact' : 'wide'], PANEL_SHARE[compact ? 'compact' : 'wide']),
      anchors: Object.fromEntries(NAMES.map((id) => [id, anchorAt(model, id, compact)])),
      labelStrength: (id, time) => ramp(time, 0.8, 1.4) * (id === 'inhibitory' ? 0.45 + 0.55 * ramp(simulation.inputs[INHIBITORY]!.power, 0, 0.2) : 1),
    }),
    [model, compact, simulation],
  );
  const labels = useMemo(() => NAMES.map((id) => ({ id, side: SIDES[id], text: pick(stimulate.labels[id]) })), [pick]);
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
