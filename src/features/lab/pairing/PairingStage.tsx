/**
 * Draws the experiment "Teach two neurons" in 3D, with the two neurons and the growing synapse of the lesson about Hebb
 * and STDP. Loaded on demand, because it brings Three.js along.
 */
import { useMemo } from 'react';
import { teach } from '../../../data/lab/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { ramp } from '../../lessons/drawing/motion.ts';
import { HebbianWorld } from '../../lessons/scenes/HebbianStage.tsx';
import { hebbianShapes } from '../../lessons/scenes/hebbianShapes.ts';
import { createLocator, PANEL_SHARE } from '../../lessons/scenes/hebbianStage.ts';
import type { Shot } from '../../lessons/stage3d/cameraPath.ts';
import { useStagePalette } from '../../lessons/stage3d/palette.ts';
import { Stage3D, type StageScript } from '../../lessons/stage3d/Stage3D.tsx';
import { createStill } from '../stillCamera.ts';
import type { StageProps } from '../view.tsx';
import type { Pairing } from './live.ts';
import { createPairingPlay } from './play.ts';
import { TriesPanel } from './TriesPanel.tsx';

const SHOTS: Record<'wide' | 'compact', Shot> = {
  wide: { look: [-1.1, -0.4, 0], azimuth: -0.04, elevation: 0.07, width: 23.6, height: 17 },
  compact: { look: [0, 1.2, 0], azimuth: -0.04, elevation: 0.05, width: 17, height: 25 },
};
const NAMES = ['synapse', 'atFirst'] as const;

/** Renders the picture. */
export default function PairingStage({ clock, compact, onReady, simulation }: StageProps<Pairing>) {
  const { pick } = useI18n();
  const palette = useStagePalette();
  const detail = compact ? 'light' : 'full';
  const shapes = hebbianShapes(detail);
  const play = useMemo(() => createPairingPlay(simulation), [simulation]);
  const script = useMemo<StageScript>(() => {
    const locate = createLocator(compact, play.sizeAt);
    return {
      camera: createStill(SHOTS[compact ? 'compact' : 'wide'], PANEL_SHARE[compact ? 'compact' : 'wide']),
      anchors: {},
      locate: (id, time) => {
        const [x, y, z] = locate(id, time);
        // Its word stands above, so on wide screens it points at the upper edge and leaves the vesicles free.
        return id === 'synapse' && !compact ? [x, -y, z] : [x, y, z];
      },
      // The first size is only worth a word once the synapse has another one.
      labelStrength: (id, time) => (id === 'synapse' ? ramp(time, 0.8, 1.4) : ramp(Math.abs(simulation.strength(time) - 1), 0.04, 0.12)),
    };
  }, [compact, play, simulation]);
  const labels = useMemo(() => NAMES.map((id) => ({ id, side: id === 'synapse' ? 'above' as const : 'below' as const, text: pick(teach.labels[id]) })), [pick]);
  return (
    <Stage3D
      clock={clock}
      script={script}
      labels={labels}
      name={pick(teach.title)}
      description={pick(teach.description)}
      light={compact}
      onReady={onReady}
      overlay={<TriesPanel clock={clock} simulation={simulation} compact={compact} />}
    >
      <HebbianWorld key={detail} shapes={shapes} palette={palette} play={play} compact={compact} />
    </Stage3D>
  );
}
