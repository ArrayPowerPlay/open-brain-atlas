/**
 * Draws the scene "Excite or inhibit" in 3D: a glass neuron, four inputs that end on it, light that spreads from the
 * contacts and adds up where the axon begins, and a graph of the voltage there. Loaded on demand, because it brings
 * Three.js along. What happens when is in excitationStage.ts.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BufferGeometry, Color, ShaderMaterial } from 'three';
import { excitationInhibition, sceneDuration } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { scatter } from '../drawing/motion.ts';
import { Backdrop, type FarNeuron } from '../stage3d/Backdrop.tsx';
import { createDepthMaterial, createGlass, createHalo, createLights, setLights } from '../stage3d/glowMaterials.ts';
import { useMoment } from '../stage3d/moment.ts';
import { NeuronCell } from '../stage3d/NeuronCell.tsx';
import { read, useStagePalette, type StagePalette } from '../stage3d/palette.ts';
import { Signs } from '../stage3d/Signs.tsx';
import { addSpread, createSpread, setSpread } from '../stage3d/spreadLight.ts';
import { Sprites, type Sprite } from '../stage3d/Sprites.tsx';
import { Stage3D, type StageScript } from '../stage3d/Stage3D.tsx';
import {
  anchorAt, cameraAt, excitationModel, graphHeight, GRAPH_BREAK, isInhibitory, LABEL_IDS, labelStrength, lessonPlay, RELEASE_SECONDS, SIDES, TURN,
  type ExcitationModel, type ExcitationPlay, type LabelId,
} from './excitationStage.ts';
import type { InputKind } from './inputShape.ts';
import { SummationPanel, type SignalGroup } from './SummationPanel.tsx';
import { ARRIVALS, voltage } from './summationModel.ts';
import type { Drawing3DProps } from './types.ts';

/** Neurons out of focus behind the scene. */
const FAR_NEURONS: readonly FarNeuron[] = [
  { at: [-10, 6, -18], turn: -0.6, size: 1.1 },
  { at: [12, 7.5, -22], turn: 2.6, size: 1.2 },
  { at: [2, -10, -20], turn: 0.5, size: 1 },
  { at: [-15, -6, -27], turn: 0.9, size: 1.2 },
];
const DUST = { centre: [1, 0, -3], room: [13, 8, 9] } as const;
/** Messengers that each ending releases for one signal. */
const MESSENGERS = 12;
const DURATION = sceneDuration(excitationInhibition);

const GRAPH_SCALE = { height: graphHeight, breaksAt: GRAPH_BREAK };

/** The signals of the graph. Those of one kind that arrive within two seconds stand side by side. */
const SIGNAL_GROUPS: readonly SignalGroup[] = (['+', '−'] as const).flatMap((sign) =>
  ARRIVALS.filter(({ input }) => isInhibitory(input) === (sign === '−'))
    .map(({ time }) => time)
    .sort((a, b) => a - b)
    .reduce<number[][]>((groups, time) => {
      const last = groups.at(-1);
      return last && time - last.at(-1)! <= 2 ? [...groups.slice(0, -1), [...last, time]] : [...groups, [time]];
    }, [])
    .map((times) => ({ time: (times[0]! + times.at(-1)!) / 2, sign, count: times.length })),
);

/** The colours of this scene. */
export interface ScenePalette extends StagePalette {
  inhibit: Color;
  /** Behind the signs. */
  shade: Color;
}

/** Returns the colours for the current theme. */
export function useScenePalette(): ScenePalette {
  const palette = useStagePalette();
  return useMemo(() => ({ ...palette, inhibit: read('--scene-inhibit'), shade: read(palette.glowing ? '--color-bg' : '--color-text') }), [palette]);
}

/** Draws all inputs of one kind, in the colour of that kind. */
function Inputs({ kind, shape, lengths, palette, play }: { play: ExcitationPlay; kind: InputKind; shape: BufferGeometry; lengths: readonly number[]; palette: ScenePalette }) {
  const [lights] = useState(createLights);
  const materials = useMemo(() => {
    const { glowing, signal, inhibit, signalCore, body } = palette;
    const color = kind === 'excitatory' ? signal : inhibit;
    const own = { ...palette, signal: color.clone().lerp(signalCore, glowing ? 0.3 : 0) };
    const look = {
      body: color.clone().lerp(body, glowing ? 0.18 : 0),
      rim: color.clone().lerp(signalCore, glowing ? 0.28 : 0),
      tint: color.clone().lerp(palette.secondary, 0.35),
      density: glowing ? 0.5 : 0.72,
    };
    return { depth: createDepthMaterial(), glass: createGlass(lights, own, look), halo: createHalo(lights, own, { color, swell: 0.2, strength: glowing ? 0.13 : 0.08 }) };
  }, [lights, kind, palette]);
  useEffect(() => () => Object.values(materials).forEach((material) => material.dispose()), [materials]);
  useMoment((time) => {
    const level = play.inputLevel(kind, time);
    setLights(lights, { levels: [0, level, level, level, level, level], signals: play.kindSignals(kind, time, lengths) });
  });
  return (
    <>
      <mesh geometry={shape} material={materials.depth} renderOrder={2} />
      <mesh geometry={shape} material={materials.glass} renderOrder={3} />
      <mesh geometry={shape} material={materials.halo} renderOrder={4} />
    </>
  );
}

/** Draws the neuron with its inputs, signals and signs, for the lesson and for the experiment in the lab. `play` must stay the same. */
export function ExcitationWorld({ model, palette, play }: { model: ExcitationModel; palette: ScenePalette; play: ExcitationPlay }) {
  const [lights] = useState(() => play.train?.lights ?? createLights());
  const [nucleusLights] = useState(createLights);
  const [spread] = useState(() => createSpread(model.hillock));
  const { inhibit } = palette;
  const adapt = useCallback((material: ShaderMaterial) => addSpread(material, spread, inhibit), [spread, inhibit]);
  const signs = useMemo(
    () => model.contacts.map(({ middle }, input) => ({ at: middle, kind: isInhibitory(input) ? '−' as const : '+' as const, size: 0.19, before: isInhibitory(input) ? 0.6 : 0.46 })),
    [model],
  );

  useMoment((time) => {
    play.train?.run(time);
    setLights(lights, { levels: play.levels(time), signals: play.train ? [] : play.impulses(time, model.reach.terminals) });
    const charge = play.charge(time);
    setLights(nucleusLights, { levels: Array<number>(6).fill(0.62 + 0.25 * charge.warm - 0.25 * charge.cold) });
    setSpread(spread, play.waves(time), charge, isInhibitory);
  });

  /** Sets the light in the cell body, at the hillock, and in the endings. */
  const shine = (sprites: Sprite[], time: number) => {
    const { warm, cold } = play.charge(time);
    const body = sprites[0]!;
    body.at = [0.3, 0, 0.2];
    body.size = 2.4;
    body.color = warm >= cold ? palette.signal : inhibit;
    body.strength = Math.max(warm, cold) * 0.3;
    const spark = sprites[1]!;
    spark.at = [model.hillock.x, model.hillock.y, model.hillock.z];
    spark.size = 1.3 + 0.9 * play.spark(time);
    spark.color = palette.signal;
    spark.strength = warm * 0.16 + play.spark(time) * 0.5;
    model.contacts.forEach(({ middle }, input) => {
      const sprite = sprites[input + 2]!;
      sprite.at = middle;
      sprite.size = 1.15;
      sprite.color = isInhibitory(input) ? inhibit : palette.signal;
      sprite.strength = play.endingGlow(input, time) * 0.42;
    });
  };

  /** Lets the endings release messengers, which spread in the narrow cleft and fade. */
  const release = (sprites: Sprite[], time: number) => {
    sprites.forEach((sprite, index) => {
      const input = Math.floor(index / MESSENGERS);
      const age = play.releaseAge(input, time);
      sprite.strength = 0;
      if (age === undefined || (index % MESSENGERS) + 0.5 > play.released(input, time) * MESSENGERS) return;
      const { face, surface, outward } = model.contacts[input]!;
      const share = Math.min(1, Math.max(0, (age - scatter(index) * 0.3) / (RELEASE_SECONDS - 0.3)));
      const angle = scatter(index + 60) * Math.PI * 2;
      const wide = (0.08 + 0.42 * scatter(index + 120)) * Math.sqrt(share);
      const across = Math.min(1, share * 1.6);
      // Two directions within the cleft: around the axis from the cell to the ending.
      const [x, y, z] = outward;
      const flat = Math.sqrt(x * x + y * y) || 1;
      const [cos, sin] = [Math.cos(angle) * wide, Math.sin(angle) * wide];
      sprite.at = [
        face[0] + (surface[0] - face[0]) * across + (-y / flat) * cos + ((-x * z) / flat) * sin,
        face[1] + (surface[1] - face[1]) * across + (x / flat) * cos + ((-y * z) / flat) * sin,
        face[2] + (surface[2] - face[2]) * across + flat * sin,
      ];
      sprite.size = 0.075;
      sprite.color = isInhibitory(input) ? inhibit : palette.signal;
      sprite.strength = Math.sin(share * Math.PI) ** 0.7;
    });
  };

  return (
    <>
      <NeuronCell model={model} lights={lights} nucleusLights={nucleusLights} palette={palette} adapt={adapt} />
      <Inputs kind="excitatory" shape={model.inputs.excitatory} lengths={model.lengths} palette={palette} play={play} />
      <Inputs kind="inhibitory" shape={model.inputs.inhibitory} lengths={model.lengths} palette={palette} play={play} />
      <Sprites count={2 + model.contacts.length} palette={palette} update={shine} core={0.3} hideable={false} order={7} />
      <Sprites count={model.contacts.length * MESSENGERS} palette={palette} update={release} core={0.55} order={8} />
      <Signs signs={signs} ink={palette.signalCore} shade={palette.shade} strength={play.sign} order={9} />
    </>
  );
}

/** Renders the scene. */
export default function ExcitationStage({ clock, compact, onReady }: Drawing3DProps) {
  const { pick } = useI18n();
  const palette = useScenePalette();
  const model = excitationModel(compact ? 'light' : 'full');
  const script = useMemo<StageScript>(
    () => ({
      camera: (time, aspect) => cameraAt(time, aspect, compact),
      anchors: Object.fromEntries(LABEL_IDS.map((id) => [id, anchorAt(model, id, compact)])),
      labelStrength: (id, time) => labelStrength(id as LabelId, time),
    }),
    [model, compact],
  );
  const texts = excitationInhibition.labels;
  const labels = useMemo(() => LABEL_IDS.map((id) => ({ id, side: SIDES[compact ? 'compact' : 'wide'][id], text: pick(texts[id]) })), [pick, texts, compact]);
  const graphTexts = useMemo(() => ({ title: pick(texts.voltage), threshold: pick(texts.threshold), time: pick(texts.time) }), [pick, texts]);
  return (
    <Stage3D
      clock={clock}
      script={script}
      labels={labels}
      name={pick(excitationInhibition.title)}
      description={pick(excitationInhibition.description)}
      light={compact}
      onReady={onReady}
      overlay={<SummationPanel clock={clock} voltage={voltage} scale={GRAPH_SCALE} duration={DURATION} signals={SIGNAL_GROUPS} compact={compact} labels={graphTexts} />}
    >
      <Backdrop palette={palette} farNeurons={FAR_NEURONS} dust={compact ? 60 : 150} {...DUST} />
      <group rotation={[0, 0, compact ? TURN : 0]}>
        <ExcitationWorld key={compact ? 'light' : 'full'} model={model} palette={palette} play={lessonPlay} />
      </group>
    </Stage3D>
  );
}
