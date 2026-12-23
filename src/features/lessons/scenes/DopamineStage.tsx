/**
 * Draws the scene "Dopamine and prediction error" in 3D: a glowing dopamine neuron whose axon branches into a wide
 * crown, a lamp and a drop of juice made of glass, and the chart in front. Loaded on demand, because it brings Three.js
 * along. What happens when is in dopamineStage.ts.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { CatmullRomCurve3, Color, TubeGeometry, Vector3, type Group } from 'three';
import { dopaminePredictionError } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { readToken } from '../../../styles/tokens.ts';
import { mix, scatter } from '../drawing/motion.ts';
import { Backdrop, type FarNeuron } from '../stage3d/Backdrop.tsx';
import type { Spot } from '../stage3d/cameraPath.ts';
import { createDepthMaterial, createGlass, createHalo, createLights, setLights, type Lights } from '../stage3d/glowMaterials.ts';
import { useMoment } from '../stage3d/moment.ts';
import { NeuronCell } from '../stage3d/NeuronCell.tsx';
import { useStagePalette, type StagePalette } from '../stage3d/palette.ts';
import { createTrainLights, firstFrom } from '../stage3d/pulseTrain.ts';
import { Sprites, type Sprite } from '../stage3d/Sprites.tsx';
import { Stage3D, type StageScript } from '../stage3d/Stage3D.tsx';
import { withRest } from '../stage3d/turnedGlass.ts';
import { DopaminePanel } from './DopaminePanel.tsx';
import {
  cameraAt, chargeAt, COURSE, dopamineAt, dopamineModel, GRAINS, labelStrength, levelsAt, RELEASE_SECONDS, revealAt, signsAt, SPIKES,
  type DopamineModel, type LabelId,
} from './dopamineStage.ts';
import type { Drawing3DProps } from './types.ts';

/** Neurons out of focus behind the scene. */
const FAR_NEURONS: readonly FarNeuron[] = [
  { at: [-10, 6, -18], turn: -0.5, size: 1 },
  { at: [13, 9, -23], turn: 2.8, size: 1.15 },
  { at: [2, -10.5, -20], turn: 0.4, size: 0.9 },
  { at: [-15, -8, -26], turn: 0.9, size: 1.2 },
];
const DUST = { centre: [4, 0, -3], room: [15, 8, 8] } as const;

/** Which side of the picture each label stands on. */
const SIDES: Record<LabelId, 'above' | 'below'> = { neuron: 'above', light: 'above', juice: 'below', noJuice: 'below' };

/** Glowing wire inside the lamp: two posts and a coil between them. */
const createWire = () => {
  const coil = Array.from({ length: 25 }, (_, step) => {
    const share = step / 24;
    return new Vector3(mix(-0.21, 0.21, share), 0.2 + 0.06 * Math.sin(share * Math.PI) + 0.055 * Math.sin(share * Math.PI * 8), 0.055 * Math.cos(share * Math.PI * 8));
  });
  const line = new CatmullRomCurve3([new Vector3(-0.1, -0.78, 0), new Vector3(-0.12, -0.35, 0), ...coil, new Vector3(0.12, -0.35, 0), new Vector3(0.1, -0.78, 0)]);
  return withRest(new TubeGeometry(line, 110, 0.021, 6));
};

/** Sets a place of a sprite without making a new object. */
function moveTo({ at }: Sprite, x: number, y: number, z: number) {
  const place = at as unknown as [number, number, number];
  [place[0], place[1], place[2]] = [x, y, z];
}

/** Sets one brightness for a whole thing. */
function setLevel({ levels }: Lights, level: number) {
  levels.value.fill(level);
}

/** Colours of the lamp and the juice. */
const useSignColors = (palette: StagePalette) =>
  useMemo(() => {
    /** Reads a token the way palette.ts does. It changes with the theme, and so does the palette. */
    const read = (name: `--${string}`) => new Color(readToken(name) || '#808080').convertLinearToSRGB();
    return { palette, lamp: read('--scene-lamp'), juice: read('--scene-juice') };
  }, [palette]);

/** Draws the lamp and the drop. */
function SignThings({ model, palette, colors }: { model: DopamineModel; palette: StagePalette; colors: { lamp: Color; juice: Color } }) {
  const [lights] = useState(() => ({ lamp: createLights(), base: createLights(), wire: createLights(), drop: createLights(), juice: createLights() }));
  const lamp = useRef<Group>(null);
  const drop = useRef<Group>(null);
  const juice = useRef<Group>(null);
  const wire = useMemo(() => createWire(), []);
  const materials = useMemo(() => {
    const { body, rim, primary, secondary, signalCore, glowing } = palette;
    const edge = rim.clone().lerp(primary, 0.35);
    return {
      depth: createDepthMaterial(),
      lamp: createGlass(lights.lamp, palette, { body: body.clone().lerp(colors.lamp, 0.35), rim: edge.clone().lerp(colors.lamp, 0.25), tint: secondary, density: glowing ? 0.16 : 0.2 }),
      lampHalo: createHalo(lights.lamp, palette, { color: colors.lamp, swell: 0.3, strength: glowing ? 0.07 : 0.06 }),
      base: createGlass(lights.base, palette, { body: body.clone().lerp(rim, 0.25), rim: edge, tint: secondary, density: glowing ? 0.75 : 0.9 }),
      wire: createGlass(lights.wire, palette, { body: colors.lamp, rim: colors.lamp.clone().lerp(signalCore, glowing ? 0.5 : 0), tint: colors.lamp, density: 1 }),
      drop: createGlass(lights.drop, palette, { body: body.clone().lerp(colors.juice, 0.2), rim: edge, tint: secondary, density: glowing ? 0.12 : 0.16 }),
      dropHalo: createHalo(lights.drop, palette, { color: primary, swell: 0.2, strength: 0.06 }),
      juice: createGlass(lights.juice, palette, { body: colors.juice, rim: colors.juice.clone().lerp(signalCore, glowing ? 0.12 : 0.08), tint: colors.juice, density: 0.92 }),
    };
  }, [palette, colors, lights]);
  useEffect(() => () => wire.dispose(), [wire]);
  useEffect(() => () => Object.values(materials).forEach((material) => material.dispose()), [materials]);

  useMoment((time) => {
    const signs = signsAt(time);
    setLevel(lights.lamp, 0.85 + 1.1 * signs.shining);
    setLevel(lights.base, 0.8 + 0.3 * signs.shining);
    setLevel(lights.wire, 0.35 + 1.5 * signs.shining);
    setLevel(lights.drop, 0.95 + 0.3 * signs.glowing - 0.4 * signs.missing);
    setLevel(lights.juice, 0.62 + 0.33 * signs.glowing);
    /** Sizes a thing; one without size is left out, since a flat matrix cannot be drawn. */
    const size = (group: Group | null, value: number) => {
      if (!group) return;
      group.visible = value > 0.001;
      group.scale.setScalar(Math.max(value, 0.001));
    };
    size(lamp.current, signs.lamp * model.signSize);
    size(drop.current, signs.drop * model.signSize);
    // The juice grows from the bottom of the drop. The cube root makes its amount grow evenly.
    const full = Math.cbrt(signs.fill) * 0.86;
    size(juice.current, full);
    juice.current?.position.set(0, -0.62 + 0.72 * full, 0);
    // Both float a little.
    lamp.current?.position.set(model.places.lamp[0], model.places.lamp[1] + 0.05 * Math.sin(time * 0.9), model.places.lamp[2]);
    drop.current?.position.set(model.places.drop[0], model.places.drop[1] + 0.05 * Math.sin(time * 0.8 + 2), model.places.drop[2]);
  });

  return (
    <>
      <group ref={lamp} visible={false}>
        <mesh geometry={wire} material={materials.wire} renderOrder={0} />
        <mesh geometry={model.lamp.base} material={materials.base} renderOrder={1} />
        <mesh geometry={model.lamp.glass} material={materials.depth} renderOrder={2} />
        <mesh geometry={model.lamp.glass} material={materials.lamp} renderOrder={3} />
        <mesh geometry={model.lamp.glass} material={materials.lampHalo} renderOrder={4} />
      </group>
      <group ref={drop} visible={false}>
        <group ref={juice} visible={false}>
          <mesh geometry={model.drop} material={materials.juice} renderOrder={1} />
        </group>
        <mesh geometry={model.drop} material={materials.depth} renderOrder={2} />
        <mesh geometry={model.drop} material={materials.drop} renderOrder={3} />
        <mesh geometry={model.drop} material={materials.dropHalo} renderOrder={4} />
      </group>
    </>
  );
}

/** Draws the neuron, its signals, the messengers and the two signs. */
function Contents({ model, palette, detail }: { model: DopamineModel; palette: StagePalette; detail: 'full' | 'light' }) {
  const { neuron, bulbs, releases, places, turn } = model;
  const train = useMemo(() => createTrainLights(SPIKES, COURSE, neuron.reach.terminals + 0.6), [neuron]);
  const [nucleusLights] = useState(createLights);
  const colors = useSignColors(palette);
  useEffect(() => () => train.dispose(), [train]);
  const hillock = useMemo<Spot>(() => {
    const { x, y, z } = neuron.axonAt(1.5).applyAxisAngle(new Vector3(0, 0, 1), turn);
    return [x, y, z];
  }, [neuron, turn]);

  useMoment((time) => {
    const levels = levelsAt(time);
    setLights(train.lights, { levels, reveal: revealAt(time) });
    train.run(time);
    setLevel(nucleusLights, 0.62 + 0.3 * chargeAt(time));
  });

  /** Sets the lights in the cell body and at the axon hillock, and those of the lamp and the drop. */
  const shine = ([body, spark, lamp, wire, drop]: Sprite[], time: number) => {
    const charge = chargeAt(time);
    const { shining, glowing } = signsAt(time);
    /** Fills in one light. */
    const set = (sprite: Sprite, [x, y, z]: Spot, size: number, color: Color, strength: number) => {
      moveTo(sprite, x, y, z);
      sprite.size = size;
      sprite.color = color;
      sprite.strength = strength;
    };
    set(body!, [0, 0, 0.2], 2.5, palette.signal, charge * 0.55);
    set(spark!, hillock, 1.3, palette.signal, charge * 0.4);
    const [x, y, z] = places.lamp;
    set(lamp!, [x, y + 0.2, z], 3.1, colors.lamp, shining * (palette.glowing ? 0.34 : 0.3));
    set(wire!, [x, y + 0.24, z + 0.3], 0.75, colors.lamp, shining * 0.85);
    set(drop!, [places.drop[0], places.drop[1], places.drop[2] - 0.7], 2.3, colors.juice, glowing * (palette.glowing ? 0.24 : 0.24));
  };

  /** Lets the air around each bulb glow while there is dopamine. */
  const cloud = (sprites: Sprite[], time: number) =>
    sprites.forEach((sprite, index) => {
      const { at, along } = bulbs[index]!;
      moveTo(sprite, at[0], at[1], at[2]);
      sprite.size = 0.95;
      sprite.color = palette.transmitter;
      sprite.strength = dopamineAt(time, along) * (palette.glowing ? 0.42 : 0.3);
    });

  /** Lets messengers leave the bulbs, drift away and fade. */
  const release = (sprites: Sprite[], time: number) => {
    const first = firstFrom(releases, time - RELEASE_SECONDS);
    for (let index = 0; index < sprites.length; index += 1) {
      const sprite = sprites[index]!;
      const item = releases[first + index];
      if (!item || item.time >= time) {
        sprite.strength = 0;
        continue;
      }
      const share = (time - item.time) / RELEASE_SECONDS;
      const away = 1 - (1 - share) ** 2;
      const reach = 0.12 + (0.35 + 0.5 * scatter(item.seed)) * away;
      const angle = scatter(item.seed + 0.3) * Math.PI * 2;
      const height = scatter(item.seed + 0.6) * 2 - 1;
      const flat = Math.sqrt(1 - height * height);
      const { at } = bulbs[item.bulb]!;
      moveTo(sprite, at[0] + Math.cos(angle) * flat * reach, at[1] + Math.sin(angle) * flat * reach, at[2] + height * reach);
      sprite.size = 0.095;
      sprite.color = palette.transmitter;
      sprite.strength = Math.min(1, share * 9) * (1 - share) ** 0.8;
    }
  };

  return (
    <>
      <group rotation={[0, 0, turn]}>
        <NeuronCell model={neuron} lights={train.lights} nucleusLights={nucleusLights} palette={palette} />
      </group>
      <SignThings model={model} palette={palette} colors={colors} />
      <Sprites count={bulbs.length} palette={palette} update={cloud} core={0.01} hideable={false} order={6} />
      <Sprites count={5} palette={palette} update={shine} core={0.05} hideable={false} order={7} />
      <Sprites count={GRAINS[detail]} palette={palette} update={release} core={0.55} order={8} />
    </>
  );
}

/** Renders the scene. */
export default function DopamineStage({ clock, compact, onReady }: Drawing3DProps) {
  const { pick } = useI18n();
  const palette = useStagePalette();
  const model = dopamineModel(compact);
  const script = useMemo<StageScript>(
    () => ({
      camera: (time, aspect) => cameraAt(time, aspect, compact),
      anchors: model.anchors,
      labelStrength: (id, time) => labelStrength(id as LabelId, time, compact),
    }),
    [model, compact],
  );
  const labels = useMemo(
    () => (Object.keys(SIDES) as LabelId[]).map((id) => ({ id, side: SIDES[id], text: pick(dopaminePredictionError.labels[id]) })),
    [pick],
  );
  return (
    <Stage3D
      clock={clock}
      script={script}
      labels={labels}
      name={pick(dopaminePredictionError.title)}
      description={pick(dopaminePredictionError.description)}
      light={compact}
      onReady={onReady}
      overlay={<DopaminePanel clock={clock} compact={compact} />}
    >
      <Backdrop palette={palette} farNeurons={FAR_NEURONS} dust={compact ? 60 : 150} {...DUST} />
      <Contents key={compact ? 'light' : 'full'} model={model} palette={palette} detail={compact ? 'light' : 'full'} />
    </Stage3D>
  );
}
