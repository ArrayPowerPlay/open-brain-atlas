/**
 * Draws the scene "Myelin and jumping signals" in 3D: a bare and a myelinated axon of living glass, the cell that makes
 * the myelin, Na⁺ channels that open one after the other, and the signals. Loaded on demand, because it brings Three.js
 * along. What happens when is in myelinStage.ts.
 */
import { useEffect, useMemo, useState } from 'react';
import { BufferAttribute, BufferGeometry, SphereGeometry } from 'three';
import { myelin } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { scatter } from '../drawing/motion.ts';
import { Backdrop, type FarNeuron } from '../stage3d/Backdrop.tsx';
import type { Spot } from '../stage3d/cameraPath.ts';
import { Channels, useSodiumColor, type ChannelState } from '../stage3d/Channels.tsx';
import type { Fibre } from '../stage3d/fibreModel.ts';
import { createDepthMaterial, createGlass, createHalo, createLights, setLights, type Lights } from '../stage3d/glowMaterials.ts';
import { useMoment } from '../stage3d/moment.ts';
import { useStagePalette, type StagePalette } from '../stage3d/palette.ts';
import { Sprites, type Sprite } from '../stage3d/Sprites.tsx';
import { SymbolBalls, type Symbol, type SymbolBall } from '../stage3d/SymbolBalls.tsx';
import { Stage3D, type StageScript } from '../stage3d/Stage3D.tsx';
import { sincePassing, type Axon } from './myelinModel.ts';
import {
  brightness, cameraAt, createSignals, delayOf, flash, gliaBrightness, goalLight, headAt, ionHeight, ionStrength, labelStrength, myelinModel, openness,
  revealAt, setSignals, type LabelId, type MyelinModel,
} from './myelinStage.ts';
import type { Drawing3DProps } from './types.ts';

/** Neurons out of focus behind the scene. */
const FAR_NEURONS: readonly FarNeuron[] = [
  { at: [-13, 6, -19], turn: -0.4, size: 1.05 },
  { at: [12, 7.5, -22], turn: 2.9, size: 1.15 },
  { at: [2, -9, -20], turn: 0.3, size: 0.95 },
  { at: [16, -6, -27], turn: 2.2, size: 1.2 },
];
const DUST = { centre: [0, 0, -2], room: [14, 7, 8] } as const;

/** The sign on the ions. */
const SODIUM: readonly Symbol[] = [{ text: 'Na', raised: '+' }];

/** Which side of the picture each label stands on. */
const SIDES: Record<LabelId, 'above' | 'below'> = {
  bare: 'above', channels: 'above', arrivedBare: 'above', wrapped: 'below', sheath: 'below', node: 'below', glia: 'below', arrivedWrapped: 'below',
};

/** Returns the word of a label. Both arrivals use the same one. */
const wordOf = (id: LabelId) => myelin.labels[id === 'arrivedBare' || id === 'arrivedWrapped' ? 'arrived' : id];

/** Returns a geometry that shares the vertices of another one but draws only some of its triangles. */
export function partOf(whole: BufferGeometry, { start, count }: { start: number; count: number }): BufferGeometry {
  const part = new BufferGeometry();
  for (const [name, attribute] of Object.entries(whole.attributes)) part.setAttribute(name, attribute);
  part.setIndex(whole.index);
  part.setDrawRange(start, count);
  return part;
}

/** Lights a whole shape evenly, as far as `reveal`, without making new objects for every picture. */
function lightUp(lights: Lights, level: number, reveal: number) {
  lights.levels.value.fill(level);
  lights.reveal.value = reveal;
}

/**
 * How bright each layer of myelin is compared with its axon: its own glow, and the light it catches from a signal. The
 * layers lie on top of each other. At full strength their sum would turn the signal white, and nobody could see it
 * weaken on the way to the next node.
 */
export const SHEATH_LIGHT = { level: 0.5, signal: 0.1 } as const;

/** Weakens all signals in some lights to a share of what they were just set to. */
function dimSignals(lights: Lights, share: number) {
  for (const slot of lights.signals.value) slot.z *= share;
}

/** Creates the glass of an axon and of its myelin, each with its halo. */
export function createFibreMaterials(lights: Lights, sheathLights: Lights, palette: StagePalette) {
  const { body, rim, primary, secondary, signalCore, glowing } = palette;
  const milk = rim.clone().lerp(secondary, 0.5);
  return {
    depth: createDepthMaterial(),
    cell: createGlass(lights, palette, { body: body.clone().lerp(primary, 0.25), rim: rim.clone().lerp(primary, 0.4), tint: secondary, density: glowing ? 0.4 : 0.5 }),
    halo: createHalo(lights, palette, { color: primary, swell: 0.26, strength: glowing ? 0.12 : 0.075 }),
    myelin: createGlass(sheathLights, palette, { body: glowing ? milk.clone().multiplyScalar(0.8) : milk.clone().lerp(signalCore, 0.45), rim: milk, tint: secondary, density: glowing ? 0.13 : 0.22 }),
    myelinHalo: createHalo(sheathLights, palette, { color: secondary, swell: 0.2, strength: glowing ? 0.06 : 0.04 }),
  };
}

/** Renders an axon with its myelin and terminals. */
function AxonGlass({ axon, model, palette }: { axon: Axon; model: MyelinModel; palette: StagePalette }) {
  const fibre: Fibre = model.axons[axon];
  const [lights] = useState(createLights);
  const [sheathLights] = useState(createLights);
  const [signals] = useState(createSignals);
  const now = useMemo(() => ({ levels: lights.levels.value, signals }), [lights, signals]);
  const sheathNow = useMemo(() => ({ levels: sheathLights.levels.value, signals }), [sheathLights, signals]);
  useMoment((time) => {
    setSignals(signals, axon, model, time);
    lightUp(lights, brightness(axon, time), revealAt(time));
    setLights(lights, now);
    lightUp(sheathLights, brightness(axon, time) * SHEATH_LIGHT.level, revealAt(time));
    setLights(sheathLights, sheathNow);
    dimSignals(sheathLights, SHEATH_LIGHT.signal);
  });

  const outer = useMemo(() => (axon === 'wrapped' ? partOf(fibre.myelin, fibre.outerLayer) : undefined), [axon, fibre]);
  const materials = useMemo(() => createFibreMaterials(lights, sheathLights, palette), [palette, lights, sheathLights]);
  useEffect(() => () => outer?.dispose(), [outer]);
  useEffect(() => () => Object.values(materials).forEach((material) => material.dispose()), [materials]);

  return (
    <>
      <mesh geometry={fibre.axon} material={materials.depth} renderOrder={2} />
      <mesh geometry={fibre.axon} material={materials.cell} renderOrder={3} />
      <mesh geometry={fibre.axon} material={materials.halo} renderOrder={4} />
      {outer && (
        <>
          <mesh geometry={fibre.myelin} material={materials.myelin} renderOrder={6} />
          <mesh geometry={outer} material={materials.myelinHalo} renderOrder={7} />
        </>
      )}
    </>
  );
}

/** Returns a ball that carries the same attributes as a grown cell. */
function createBall(at: Spot, radius: number): BufferGeometry {
  const ball = new SphereGeometry(radius, 28, 18).translate(...at);
  const { count } = ball.getAttribute('position');
  ball.setAttribute('aura', ball.getAttribute('normal'));
  for (const name of ['zone', 'along', 'lane']) ball.setAttribute(name, new BufferAttribute(new Float32Array(count), 1));
  return ball;
}

/** How far from the subject the arms of the cell that makes the myelin fade into the dark. */
const ARMS_FADE = 3.6;

/** Renders the cell that makes the myelin, in the violet of its myelin. */
function Glia({ glia, palette }: { glia: MyelinModel['glia']; palette: StagePalette }) {
  const [lights] = useState(createLights);
  useMoment((time) => lightUp(lights, gliaBrightness(time), ARMS_FADE * Math.min(1, revealAt(time) / 12)));
  const nucleus = useMemo(() => createBall([glia.at[0] - 0.05, glia.at[1] + 0.02, glia.at[2] + 0.1], glia.size * 0.42), [glia]);
  const materials = useMemo(() => {
    const { body, rim, secondary, signalCore, glowing } = palette;
    const violet = secondary.clone().lerp(body, 0.35);
    return {
      depth: createDepthMaterial(),
      cell: createGlass(lights, palette, { body: violet, rim: secondary.clone().lerp(rim, 0.35), tint: secondary, density: glowing ? 0.28 : 0.42 }),
      halo: createHalo(lights, palette, { color: secondary, swell: 0.2, strength: glowing ? 0.1 : 0.06 }),
      nucleus: createGlass(lights, palette, { body: violet, rim: secondary.clone().lerp(signalCore, glowing ? 0.35 : 0), tint: secondary, density: glowing ? 0.95 : 1 }),
    };
  }, [palette, lights]);
  useEffect(() => () => nucleus.dispose(), [nucleus]);
  useEffect(() => () => Object.values(materials).forEach((material) => material.dispose()), [materials]);
  return (
    <>
      <mesh geometry={nucleus} material={materials.nucleus} renderOrder={0} />
      <mesh geometry={glia.shape} material={materials.depth} renderOrder={2} />
      <mesh geometry={glia.shape} material={materials.cell} renderOrder={3} />
      <mesh geometry={glia.shape} material={materials.halo} renderOrder={4} />
    </>
  );
}

/** Draws both axons, the cell, the channels with their ions, and the lights. */
function Contents({ model, palette, compact }: { model: MyelinModel; palette: StagePalette; compact: boolean }) {
  const sodium = useSodiumColor(palette);
  const { channels, sites, axons } = model;
  const bulbs = useMemo(() => (['bare', 'wrapped'] as const).flatMap((axon) => axons[axon].bulbs.map(({ x, y, z }) => ({ axon, at: [x, y, z] as const }))), [axons]);
  // At a node the channels stand so close that only every other one gets an ion; more would hide the node.
  const ions = useMemo(
    () => channels.map((channel, index) => ({ ...channel, delay: delayOf(index), phase: scatter(index + 70) * 6.28 })).filter(({ axon }, index) => axon === 'bare' || index % 2 === 0),
    [channels],
  );
  const [heads] = useState(() => (['bare', 'wrapped'] as const).map((axon) => ({ axon, signals: createSignals() })));

  /** Opens and lights the channels. */
  const gate = (states: ChannelState[], time: number) => {
    states.forEach((state, index) => {
      const { axon, place } = channels[index]!;
      state.open = openness(sincePassing(axon, place, time) - delayOf(index));
      state.level = Math.min(1, brightness(axon, time));
    });
  };

  /** Moves the ions: each waits outside its channel and rushes in while that is open. */
  const move = (balls: SymbolBall[], time: number) => {
    balls.forEach((ball, index) => {
      const { axon, place, at, outward, delay, phase } = ions[index]!;
      const age = sincePassing(axon, place, time) - delay;
      const height = ionHeight(age);
      // Waiting ions tremble a little; one that passes a channel must not, and is small enough to fit.
      const free = Math.min(1, Math.max(0, (height - 0.12) / 0.15));
      const calm = 0.035 * free;
      ball.x = at.x + outward.x * height + Math.sin(time * 1.3 + phase) * calm;
      ball.y = at.y + outward.y * height + Math.sin(time * 1.7 + phase * 2) * calm;
      ball.z = at.z + outward.z * height + Math.cos(time * 1.1 + phase * 3) * calm;
      ball.radius = 0.05 + 0.045 * free;
      ball.color = sodium;
      ball.symbol = 0;
      ball.level = Math.min(1, brightness(axon, time));
      ball.strength = ionStrength(age);
    });
  };

  /** Lights up each group of channels that opens, the bulbs that a signal has reached, and the fronts of the signals. */
  const shine = (sprites: Sprite[], time: number) => {
    sprites.forEach((sprite, index) => {
      const site = sites[index];
      sprite.color = palette.signal;
      if (site) {
        const atNode = site.axon === 'wrapped';
        sprite.at = site.at;
        sprite.size = atNode ? 1.15 : 0.8;
        sprite.strength = flash(sincePassing(site.axon, site.place, time)) * (atNode ? 0.55 : 0.2);
      } else {
        const bulb = bulbs[index - sites.length];
        if (!bulb) return;
        sprite.at = bulb.at;
        sprite.size = 0.62;
        sprite.strength = goalLight(bulb.axon, time) * 0.7;
      }
    });
    heads.forEach(({ axon, signals }, group) => {
      setSignals(signals, axon, model, time);
      signals.forEach(({ at, strength }, index) => {
        const sprite = sprites[sites.length + bulbs.length + group * signals.length + index]!;
        sprite.size = 0.95;
        sprite.strength = strength * (axon === 'bare' ? 0.42 : 0.16) * headAt(sprite.at as [number, number, number], model, axon, at);
      });
    });
  };

  return (
    <>
      <AxonGlass axon="bare" model={model} palette={palette} />
      <AxonGlass axon="wrapped" model={model} palette={palette} />
      <Glia glia={model.glia} palette={palette} />
      <Channels spots={channels} palette={palette} update={gate} order={5} light={compact} />
      <SymbolBalls count={ions.length} palette={palette} symbols={SODIUM} update={move} order={8} />
      <Sprites count={sites.length + bulbs.length + 2 * heads[0]!.signals.length} palette={palette} update={shine} core={0.22} hideable={false} order={9} />
    </>
  );
}

/** Renders the scene. */
export default function MyelinStage({ clock, compact, onReady }: Drawing3DProps) {
  const { pick } = useI18n();
  const palette = useStagePalette();
  const model = myelinModel(compact ? 'light' : 'full');
  const script = useMemo<StageScript>(
    () => ({
      camera: (time, aspect) => cameraAt(time, aspect, compact),
      anchors: model.anchors,
      labelStrength: (id, time) => labelStrength(id as LabelId, time),
    }),
    [model, compact],
  );
  const labels = useMemo(() => (Object.keys(SIDES) as LabelId[]).map((id) => ({ id, side: SIDES[id], text: pick(wordOf(id)) })), [pick]);
  return (
    <Stage3D
      clock={clock}
      script={script}
      labels={labels}
      name={pick(myelin.title)}
      description={pick(myelin.description)}
      light={compact}
      onReady={onReady}
    >
      <Backdrop palette={palette} farNeurons={FAR_NEURONS} dust={compact ? 60 : 150} {...DUST} />
      <Contents model={model} palette={palette} compact={compact} />
    </Stage3D>
  );
}
