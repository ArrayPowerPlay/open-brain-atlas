/**
 * Draws the scene "Parts of a neuron" in 3D: a glowing glass neuron that the visitor can turn. Loaded on demand,
 * because it brings Three.js along. What happens when is in anatomyStage.ts.
 */
import { useMemo, useState } from 'react';
import { neuronAnatomy } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { scatter } from '../drawing/motion.ts';
import { Backdrop, type FarNeuron } from '../stage3d/Backdrop.tsx';
import { createLights, setLights } from '../stage3d/glowMaterials.ts';
import { useMoment } from '../stage3d/moment.ts';
import { NeuronCell } from '../stage3d/NeuronCell.tsx';
import { ZONES } from '../stage3d/neuronModel.ts';
import { useStagePalette, type StagePalette } from '../stage3d/palette.ts';
import { Sprites, type Sprite } from '../stage3d/Sprites.tsx';
import { Stage3D, type StageScript } from '../stage3d/Stage3D.tsx';
import {
  anatomyModel, bodyCharge, cameraAt, labelStrength, levelsAt, nucleusLevel, releaseAge, RELEASE_SECONDS, revealAt, signalsAt, sparkAt,
  type AnatomyModel, type LabelId,
} from './anatomyStage.ts';
import type { Drawing3DProps } from './types.ts';

/** Neurons out of focus behind the scene. */
const FAR_NEURONS: readonly FarNeuron[] = [
  { at: [-9, 6.5, -17], turn: -0.5, size: 1 },
  { at: [15, 8, -22], turn: 2.8, size: 1.15 },
  { at: [6, -9.5, -19], turn: 0.4, size: 0.9 },
  { at: [-14, -7, -26], turn: 0.9, size: 1.2 },
];
const DUST = { centre: [4, 0, -3], room: [15, 7.5, 9] } as const;
/** Small bags full of messengers in each bulb. */
const VESICLES = 6;
/** Messengers released by each bulb. */
const MESSENGERS = 7;

/** Which side of the picture each label stands on. */
const SIDES: Record<LabelId, 'above' | 'below'> = {
  dendrites: 'above', soma: 'below', nucleus: 'above', hillock: 'below', axon: 'below', myelin: 'above', node: 'below', terminals: 'above',
};

/** Draws the neuron, its signals and the messengers. */
function Contents({ model, palette }: { model: AnatomyModel; palette: StagePalette }) {
  const [lights] = useState(createLights);
  const [nucleusLights] = useState(createLights);

  useMoment((time) => {
    setLights(lights, { levels: levelsAt(time), reveal: revealAt(time), signals: signalsAt(time, model) });
    setLights(nucleusLights, { levels: Array<number>(6).fill(nucleusLevel(time)) });
  });

  /** Sets the lights in the middle of the cell body and at the axon hillock. */
  const shine = ([body, spark]: Sprite[], time: number) => {
    Object.assign(body!, { at: [0, 0, 0.2], size: 2.3, color: palette.signal, strength: bodyCharge(time) * 0.42 });
    Object.assign(spark!, { at: model.anchors.hillock, size: 1.5, color: palette.signal, strength: sparkAt(time) * 0.5 });
  };

  /** Shows the vesicles waiting in the bulbs. */
  const store = (sprites: Sprite[], time: number) => {
    const level = Math.min(1, levelsAt(time)[ZONES.terminals]! * 0.6);
    sprites.forEach((sprite, index) => {
      const bulb = model.bulbs[Math.floor(index / VESICLES)]!;
      const [angle, height] = [scatter(index + 300) * Math.PI * 2, scatter(index + 350) - 0.5];
      sprite.at = [bulb.x + Math.cos(angle) * 0.085, bulb.y + height * 0.17, bulb.z + Math.sin(angle) * 0.085];
      sprite.size = 0.05;
      sprite.color = palette.transmitter;
      sprite.strength = level;
    });
  };

  /** Lets the bulbs release a few messengers, which drift away and fade. */
  const release = (sprites: Sprite[], time: number) => {
    const age = releaseAge(time);
    sprites.forEach((sprite, index) => {
      sprite.strength = 0;
      if (age === undefined) return;
      const bulb = model.bulbs[Math.floor(index / MESSENGERS)]!;
      const share = Math.min(1, Math.max(0, (age - scatter(index) * 0.35) / (RELEASE_SECONDS - 0.4)));
      const reach = 0.18 + (0.25 + 0.4 * scatter(index + 50)) * Math.sqrt(share);
      const angle = (scatter(index + 100) - 0.5) * 2.4;
      const depth = (scatter(index + 150) - 0.5) * 1.8;
      sprite.at = [bulb.x + Math.cos(angle) * reach, bulb.y + Math.sin(angle) * reach, bulb.z + depth * reach];
      sprite.size = 0.075;
      sprite.color = palette.transmitter;
      sprite.strength = Math.sin(share * Math.PI) ** 0.6 * 0.95;
    });
  };

  return (
    <>
      <NeuronCell model={model} lights={lights} nucleusLights={nucleusLights} palette={palette} />
      <Sprites count={model.bulbs.length * VESICLES} palette={palette} update={store} core={0.6} order={1} />
      <Sprites count={2} palette={palette} update={shine} core={0.3} hideable={false} order={7} />
      <Sprites count={model.bulbs.length * MESSENGERS} palette={palette} update={release} core={0.55} order={8} />
    </>
  );
}

/** Renders the scene. */
export default function AnatomyStage({ clock, compact, onReady }: Drawing3DProps) {
  const { pick } = useI18n();
  const palette = useStagePalette();
  const model = anatomyModel(compact ? 'light' : 'full');
  const script = useMemo<StageScript>(
    () => ({
      camera: (time, aspect) => cameraAt(time, aspect, compact),
      anchors: model.anchors,
      labelStrength: (id, time) => labelStrength(id as LabelId, time),
    }),
    [model, compact],
  );
  const labels = useMemo(
    () => (Object.keys(SIDES) as LabelId[]).map((id) => ({ id, side: SIDES[id], text: pick(neuronAnatomy.labels[id]) })),
    [pick],
  );
  return (
    <Stage3D
      clock={clock}
      script={script}
      labels={labels}
      name={pick(neuronAnatomy.title)}
      description={pick(neuronAnatomy.description)}
      light={compact}
      onReady={onReady}
    >
      <Backdrop palette={palette} farNeurons={FAR_NEURONS} dust={compact ? 60 : 150} {...DUST} />
      <Contents model={model} palette={palette} />
    </Stage3D>
  );
}
