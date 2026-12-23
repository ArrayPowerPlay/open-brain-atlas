/**
 * Draws the scene "Neurons firing together" in 3D: a glass network in deep space, with a chart of all spikes on frosted
 * glass beside it. Loaded on demand, because it brings Three.js along. What happens when is in networkStage.ts.
 */
import { useThree } from '@react-three/fiber';
import { useEffect, useMemo, useState } from 'react';
import { BufferGeometry, Vector3 } from 'three';
import { networkFiring } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { clamp01, pulse, ramp } from '../drawing/motion.ts';
import { Backdrop, type FarNeuron } from '../stage3d/Backdrop.tsx';
import type { Spot } from '../stage3d/cameraPath.ts';
import { createDepthMaterial } from '../stage3d/glowMaterials.ts';
import { useMoment } from '../stage3d/moment.ts';
import { useStagePalette, type StagePalette } from '../stage3d/palette.ts';
import { Sprites, type Sprite } from '../stage3d/Sprites.tsx';
import { Stage3D, type StageScript } from '../stage3d/Stage3D.tsx';
import { createNetworkLights, createNetworkMaterials, createSigns, inhibitColor, setNetworkLights } from './networkMaterials.ts';
import { CELL_COUNT, isInhibitory } from './networkModel.ts';
import { networkShape, type NetworkShape } from './networkShape.ts';
import {
  anchorsOf, cameraAt, clearOfChart, flashOf, frontOf, LABELS, labelStrength, levelOf, togetherAt, type LabelId,
} from './networkStage.ts';
import { SpikePanel } from './SpikePanel.tsx';
import type { Drawing3DProps } from './types.ts';

/** Neurons out of focus behind the network. */
const FAR_NEURONS: readonly FarNeuron[] = [
  { at: [-17, 9, -26], turn: -0.5, size: 1.3 },
  { at: [6, -13, -24], turn: 0.4, size: 1.2 },
];
const DUST = { centre: [2, 0, -2], room: [17, 10, 9] } as const;

/** Middle of the light that fills the room. */
const ORIGIN: Spot = [0, 0, -3];

type Place = [x: number, y: number, z: number];

/** Creates places that are changed for every picture instead of being created again. */
const createPlaces = (count: number) => Array.from({ length: count }, (): Place => [0, 0, 0]);

/** Draws the network, its signals and its signs. */
function Contents({ shape, palette, compact }: { shape: NetworkShape; palette: StagePalette; compact: boolean }) {
  const camera = useThree((state) => state.camera);
  const [lights] = useState(() => createNetworkLights(compact));
  const [screen] = useState(() => new Vector3());
  const [places] = useState(() => createPlaces(shape.strands.length));
  const inhibit = useMemo(() => {
    void palette; // The token changes with the theme, as the palette does.
    return inhibitColor();
  }, [palette]);

  const halo = useMemo(() => {
    // The halo shares the vertices of the glass and leaves out the spines.
    const geometry = new BufferGeometry();
    for (const [name, attribute] of Object.entries(shape.glass.attributes)) geometry.setAttribute(name, attribute);
    geometry.setIndex(shape.glass.index);
    geometry.setDrawRange(0, shape.limbs);
    return geometry;
  }, [shape]);
  const materials = useMemo(() => ({ depth: createDepthMaterial(), ...createNetworkMaterials(lights, palette, inhibit) }), [lights, palette, inhibit]);
  const signs = useMemo(() => createSigns(lights, palette, inhibit, shape), [lights, palette, inhibit, shape]);
  useEffect(() => () => halo.dispose(), [halo]);
  useEffect(() => () => Object.values(materials).forEach((material) => material.dispose()), [materials]);
  useEffect(
    () => () => {
      signs.geometry.dispose();
      signs.material.dispose();
    },
    [signs],
  );

  useMoment((time) => setNetworkLights(lights, time));

  /** Returns how much of a light is left beside the chart. */
  const clear = (place: Spot) => clearOfChart(screen.set(...place).project(camera).x, compact);

  /** Lets every cell that fires light up its surroundings, and the whole room when many fire at once. */
  const flash = (sprites: Sprite[], time: number) =>
    sprites.forEach((sprite, number) => {
      if (number === CELL_COUNT) {
        sprite.at = ORIGIN;
        sprite.size = 15;
        sprite.color = palette.signal;
        sprite.strength = togetherAt(time) * (palette.glowing ? 0.2 : 0.1);
        return;
      }
      sprite.at = shape.cells[number]!;
      sprite.size = shape.radius * 4;
      sprite.color = isInhibitory(number) ? inhibit : palette.signal;
      sprite.strength = flashOf(number, time) * 0.5 * clear(sprite.at);
    });

  /** Moves a point of light along every strand with a signal, and lets it burst softly at the end. */
  const travel = (sprites: Sprite[], time: number) =>
    shape.strands.forEach(({ from, points }, number) => {
      const front = frontOf(from, time);
      const point = clamp01(front) * (points.length - 1);
      const [before, after] = [points[Math.floor(point)]!, points[Math.ceil(point)]!];
      const share = point - Math.floor(point);
      const place = places[number]!;
      place[0] = before.x + (after.x - before.x) * share;
      place[1] = before.y + (after.y - before.y) * share;
      place[2] = before.z + (after.z - before.z) * share;
      const arrived = pulse(front, 0.85, 2, 0.35);
      const sprite = sprites[number]!;
      sprite.at = place;
      sprite.size = shape.radius * (0.75 + 0.75 * arrived);
      sprite.color = isInhibitory(from) ? inhibit : palette.signal;
      sprite.strength = ramp(front, 0.1, 0.3) * (1 - ramp(front, 1, 2)) * 0.8 * Math.max(0.7, levelOf(from, time)) * clear(place);
    });

  return (
    <>
      <mesh geometry={shape.glass} material={materials.depth} renderOrder={2} frustumCulled={false} />
      <mesh geometry={shape.glass} material={materials.glass} renderOrder={3} frustumCulled={false} />
      <mesh geometry={halo} material={materials.halo} renderOrder={4} frustumCulled={false} />
      <Sprites count={CELL_COUNT + 1} palette={palette} update={flash} core={0.1} hideable={false} order={5} />
      <Sprites count={shape.strands.length} palette={palette} update={travel} core={0.34} order={6} />
      <mesh geometry={signs.geometry} material={signs.material} renderOrder={7} frustumCulled={false} />
    </>
  );
}

/** Renders the scene. */
export default function NetworkStage({ clock, compact, onReady }: Drawing3DProps) {
  const { pick } = useI18n();
  const palette = useStagePalette();
  const shape = networkShape(compact ? 'light' : 'full');
  const script = useMemo<StageScript>(
    () => ({
      camera: (time, aspect) => cameraAt(time, aspect, compact),
      anchors: anchorsOf(shape),
      labelStrength: (id, time) => labelStrength(id as LabelId, time),
    }),
    [shape, compact],
  );
  const labels = useMemo(
    () => (Object.keys(LABELS) as LabelId[]).map((id) => ({ id, side: LABELS[id].side, text: pick(networkFiring.labels[LABELS[id].text]) })),
    [pick],
  );
  return (
    <Stage3D
      clock={clock}
      script={script}
      labels={labels}
      name={pick(networkFiring.title)}
      description={pick(networkFiring.description)}
      light={compact}
      onReady={onReady}
      overlay={<SpikePanel clock={clock} compact={compact} />}
    >
      <Backdrop palette={palette} farNeurons={FAR_NEURONS} dust={compact ? 60 : 140} {...DUST} />
      <Contents key={compact ? 'light' : 'full'} shape={shape} palette={palette} compact={compact} />
    </Stage3D>
  );
}
