/**
 * What the picture of "Stimulate a neuron" shows and where its labels stand, apart from the drawing itself.
 */
import { anchorAt, PANEL_SHARE, type ExcitationModel } from '../../lessons/scenes/excitationStage.ts';
import type { Shot, Spot } from '../../lessons/stage3d/cameraPath.ts';
import { createStill } from '../stillCamera.ts';

type Layout = 'wide' | 'compact';

/** The whole neuron with its inputs. On phones the axon points down, and stands a little to the right to leave room for a word beside it. */
const SHOTS: Record<Layout, Shot> = {
  wide: { look: [2, -0.25, 0], azimuth: -0.16, elevation: 0.1, width: 15, height: 7.6 },
  compact: { look: [-0.4, -1.4, 0], azimuth: -0.1, elevation: 0.08, width: 7.2, height: 11.6 },
};

/** The camera of each layout, in what the graph leaves free. */
export const CAMERAS = { wide: createStill(SHOTS.wide, PANEL_SHARE.wide), compact: createStill(SHOTS.compact, PANEL_SHARE.compact) };

export const LABELS = ['excitatory', 'inhibitory'] as const;
type LabelId = (typeof LABELS)[number];
/** Which side of the picture each label stands on. */
export const SIDES: Record<LabelId, 'above' | 'below'> = { excitatory: 'above', inhibitory: 'below' };

/** Returns the place that each label names. */
export function anchorsOf(model: ExcitationModel, compact: boolean): Record<LabelId, Spot> {
  const [x, y, z] = model.inhibitoryFibre;
  return {
    excitatory: anchorAt(model, 'excitatory', compact),
    // Below the ending itself the word would cover the axon.
    inhibitory: compact ? [y, -x, z] : anchorAt(model, 'inhibitory', compact),
  };
}
