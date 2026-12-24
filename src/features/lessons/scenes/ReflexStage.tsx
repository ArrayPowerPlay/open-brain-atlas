/**
 * Draws the scene "Reflex: faster than thought" in 3D: a glass arm that touches a hot plate, two muscles and the nerves
 * inside it, a slice of spinal cord with the neurons of the reflex, and a small brain. What happens when is decided in
 * reflexStage.ts; this file only hands it to the lights and the joint.
 */
import { useEffect, useMemo, useState } from 'react';
import type { BufferGeometry, ShaderMaterial } from 'three';
import { reflexArc } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { Backdrop, type FarNeuron } from '../stage3d/Backdrop.tsx';
import { createBend, setBend } from '../stage3d/bend.ts';
import type { Spot } from '../stage3d/cameraPath.ts';
import { createDepthMaterial, createGlass, createHalo, createLights, setLights, type GlassLook, type Lights } from '../stage3d/glowMaterials.ts';
import { useMoment } from '../stage3d/moment.ts';
import { read, useStagePalette, type StagePalette } from '../stage3d/palette.ts';
import { Signs, type Sign } from '../stage3d/Signs.tsx';
import { Sprites, type Sprite } from '../stage3d/Sprites.tsx';
import { Stage3D, type StageScript } from '../stage3d/Stage3D.tsx';
import { COOL_ZONE, FINGERTIP, JOINT, PLACES, WARM_ZONE } from './reflexShapes.ts';
import {
  anchorAt, cameraAt, contraction, elbowAngle, glowWeights, hazeAt, LABEL_SIDES, labelStrength, reflexModel, signalsAt, skinHeat, type LabelId, type ReflexModel,
} from './reflexStage.ts';
import type { Drawing3DProps } from './types.ts';

/** Neurons far behind the stage. */
const FAR_NEURONS: readonly FarNeuron[] = [
  { at: [-11, 6.2, -19], turn: -0.45, size: 1.05 },
  { at: [14, 7.5, -24], turn: 2.6, size: 1.15 },
  { at: [5, -9.2, -20], turn: 0.35, size: 0.9 },
  { at: [-12, -6.8, -26], turn: 1.0, size: 1.1 },
];
/** Those that are drawn on a phone. */
const FEWER_NEURONS = FAR_NEURONS.slice(0, 2);
const DUST = { centre: [0, 0.4, -3], room: [16, 8.5, 9] } as const;
/** Number of wisps of haze above the plate. */
const HAZE = 9;

/** Returns a place to the side of another one. */
const beside = ([x, y, z]: Spot, aside: number): Spot => [x + aside, y, z];
/** Signs next to the two synapses, clear of the cells. */
const SIGNS: readonly Sign[] = [
  { at: beside(PLACES.exciteSynapse, -0.3), kind: '+', size: 0.075, before: 0.3 },
  { at: beside(PLACES.inhibitSynapse, 0.3), kind: '−', size: 0.075, before: 0.3 },
];

/** Colours of the scene: those of every stage, the blue of inhibition, and the shade behind signs. */
type ScenePalette = StagePalette & Record<'inhibit' | 'shade', StagePalette['signal']>;

/** Returns the colours for the current theme. */
function useScenePalette(): ScenePalette {
  const palette = useStagePalette();
  return useMemo(() => ({ ...palette, inhibit: read('--scene-inhibit'), shade: read(palette.glowing ? '--color-bg' : '--color-text') }), [palette]);
}

/** How a body looks: its glass, and the soft light around it if it has any. */
interface Look extends GlassLook {
  /** Flat things need no depth of their own: nothing of them lies behind something else of them. */
  flat?: boolean;
  halo?: { swell: number; strength: number };
}

interface BodyProps {
  shape: BufferGeometry;
  lights: Lights;
  /** Colours for signals; those of the scene, or cool ones. */
  palette: StagePalette;
  look: Look;
  /** Bodies are drawn from the inside out: a glass body shows what was drawn before it. */
  order: number;
}

/** Draws one glass body: first its depth, so that only its nearest surface shows, then the glass, then its glow. */
function Body({ shape, lights, palette, look, order }: BodyProps) {
  const materials = useMemo(() => {
    const layers: ShaderMaterial[] = look.flat ? [] : [createDepthMaterial(lights)];
    layers.push(createGlass(lights, palette, look));
    if (look.halo) layers.push(createHalo(lights, palette, { color: look.rim, ...look.halo }));
    return layers;
  }, [lights, palette, look]);
  useEffect(() => () => materials.forEach((material) => material.dispose()), [materials]);
  return materials.map((material, layer) => <mesh key={layer} geometry={shape} material={material} renderOrder={order + layer * 0.1} frustumCulled={false} />);
}

/** Creates the lights of all bodies. Whatever belongs to the arm shares one joint. */
function createSceneLights() {
  const joint = createBend(JOINT);
  const bending = (): Lights => ({ ...createLights(), ...joint });
  return {
    joint, arm: bending(), flexor: bending(), extensor: bending(), warm: bending(), cool: bending(),
    cord: createLights(), grey: createLights(), brain: createLights(), plate: createLights(), rings: createLights(),
  };
}

/** Returns how each body looks in the current colours. On a phone (`light`) the nerves go without their glow. */
function createLooks({ glowing, body, rim, primary, secondary, signal, signalCore, inhibit }: ScenePalette, light: boolean) {
  const glass = { body, rim, tint: secondary };
  const flesh = { body: body.clone().lerp(secondary, 0.7), rim: rim.clone().lerp(secondary, 0.6), tint: secondary };
  const nerve = { body: primary, rim, tint: primary, density: glowing ? 0.55 : 0.75, gloss: 0.5, ...(!light && { halo: { swell: 0.055, strength: 0.26 } }) };
  const ember = signal.clone().lerp(signalCore, glowing ? 0.12 : 0);
  return {
    arm: { ...glass, density: glowing ? 0.2 : 0.22, gloss: 0.6, fades: true },
    muscle: { ...flesh, density: glowing ? 0.75 : 0.6, gloss: 0.25 },
    cord: { ...glass, density: glowing ? 0.24 : 0.3 },
    grey: { ...flesh, density: 0.42, gloss: 0.35 },
    brain: { ...glass, density: 0.42 },
    plate: { body: body.clone().lerp(signal, 0.12), rim: rim.clone().lerp(signal, 0.6), tint: signal, density: 0.4, flat: true },
    rings: { body: ember, rim: ember, tint: signal, density: 1, gloss: 0.4, flat: true, halo: { swell: 0.11, strength: 0.5 } },
    warm: nerve,
    cool: { ...nerve, body: primary.clone().lerp(inhibit, 0.5) },
  } satisfies Record<string, Look>;
}

/** Returns the brightness of all zones: the given ones, and 0 for those that are not used. */
const zones = (levels: Record<number, number>) => [0, 1, 2, 3, 4, 5].map((zone) => levels[zone] ?? 0);

/** Draws everything and sets lights, muscles and elbow for each moment. */
function Contents({ model, palette, light }: { model: ReflexModel; palette: ScenePalette; light: boolean }) {
  const [lights] = useState(createSceneLights);
  const looks = useMemo(() => createLooks(palette, light), [palette, light]);
  /** For signals that hold back or adjust. */
  const cool = useMemo(() => ({ ...palette, signal: palette.inhibit, signalCore: palette.inhibit }), [palette]);

  useMoment((time) => {
    const glow = glowWeights(time);
    const signals = signalsAt(time, model);
    setBend(lights.joint, elbowAngle(time));
    model.flexor.shape(contraction('flexor', time));
    model.extensor.shape(contraction('extensor', time));
    // Zone 1 is the shoulder, where the arm fades out.
    setLights(lights.arm, { levels: zones({ 0: glow.arm }) });
    setLights(lights.flexor, { levels: zones({ 0: glow.flexor }), signals: signals.flexor });
    setLights(lights.brain, { levels: zones({ 0: glow.brain }), signals: signals.brain });
    for (const id of ['extensor', 'cord', 'grey', 'plate', 'rings'] as const) setLights(lights[id], { levels: zones({ 0: glow[id] }) });
    setLights(lights.warm, {
      levels: zones({ [WARM_ZONE.sensory]: glow.sensory, [WARM_ZONE.excite]: glow.excite, [WARM_ZONE.flexor]: glow.flexorNeuron, [WARM_ZONE.ascending]: glow.ascending }),
      signals: signals.warm,
    });
    setLights(lights.cool, {
      levels: zones({ [COOL_ZONE.inhibit]: glow.inhibit, [COOL_ZONE.extensor]: glow.extensorNeuron, [COOL_ZONE.descending]: glow.descending }),
      signals: signals.cool,
    });
  });

  /** Sets the heat haze above the plate and the heat in the skin. */
  const rise = (sprites: Sprite[], time: number) => {
    const { rings } = glowWeights(time);
    sprites.forEach((sprite, index) => {
      // The last light is the heat in the fingertip.
      if (index === HAZE) {
        Object.assign(sprite, { at: FINGERTIP, size: 0.42, color: palette.signal, strength: 0.6 * skinHeat(time) });
        return;
      }
      const { at, size, strength } = hazeAt(index, time);
      sprite.at = at;
      sprite.size = size;
      sprite.color = palette.signal;
      sprite.strength = strength * rings * (palette.glowing ? 0.16 : 0.14);
    });
  };

  return (
    <>
      <Body shape={model.plate} lights={lights.plate} palette={palette} look={looks.plate} order={1} />
      <Body shape={model.rings} lights={lights.rings} palette={palette} look={looks.rings} order={2} />
      <Body shape={model.cord} lights={lights.cord} palette={palette} look={looks.cord} order={3} />
      <Body shape={model.grey} lights={lights.grey} palette={palette} look={looks.grey} order={4} />
      <Body shape={model.flexor.geometry} lights={lights.flexor} palette={palette} look={looks.muscle} order={5} />
      <Body shape={model.extensor.geometry} lights={lights.extensor} palette={palette} look={looks.muscle} order={5} />
      <Body shape={model.nerves.cool} lights={lights.cool} palette={cool} look={looks.cool} order={6} />
      <Body shape={model.nerves.warm} lights={lights.warm} palette={palette} look={looks.warm} order={7} />
      <Body shape={model.arm} lights={lights.arm} palette={palette} look={looks.arm} order={8} />
      <Body shape={model.brain} lights={lights.brain} palette={palette} look={looks.brain} order={9} />
      <Sprites count={HAZE + 1} palette={palette} update={rise} core={0.001} order={10} />
      <Signs signs={SIGNS} ink={palette.signalCore} shade={palette.shade} strength={(index, time) => glowWeights(time)[index === 0 ? 'plus' : 'minus']} order={11} />
    </>
  );
}

/** Renders the 3D reflex-arc lesson scene. */
export default function ReflexStage({ clock, compact, onReady }: Drawing3DProps) {
  const { pick } = useI18n();
  const palette = useScenePalette();
  const model = reflexModel(compact ? 'light' : 'full');

  const script = useMemo<StageScript>(
    () => ({
      camera: (time, aspect) => cameraAt(time, aspect, compact),
      anchors: {},
      locate: (id, time) => anchorAt(id as LabelId, time),
      labelStrength: (id, time) => labelStrength(id as LabelId, time),
    }),
    [compact],
  );
  const labels = useMemo(
    () => (Object.keys(LABEL_SIDES) as LabelId[]).map((id) => ({ id, side: LABEL_SIDES[id], text: pick(reflexArc.labels[id]) })),
    [pick],
  );

  return (
    <Stage3D clock={clock} script={script} labels={labels} name={pick(reflexArc.title)} description={pick(reflexArc.description)} light={compact} onReady={onReady}>
      <Backdrop palette={palette} farNeurons={compact ? FEWER_NEURONS : FAR_NEURONS} dust={compact ? 60 : 150} {...DUST} />
      <Contents key={compact ? 'light' : 'full'} model={model} palette={palette} light={compact} />
    </Stage3D>
  );
}
