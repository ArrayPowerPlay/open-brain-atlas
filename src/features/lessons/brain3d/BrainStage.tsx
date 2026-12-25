/**
 * The 3D stage of every lesson that plays on the brain. A lesson brings its words (`scene`) and its story (`play`);
 * nothing here knows which lesson it is. Loaded on demand, because it brings Three.js along.
 */
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Group, Mesh, SRGBColorSpace, TubeGeometry, Vector3 } from 'three';
import type { LessonScene } from '../../../data/lessons/index.ts';
import { getRegionMeshes, LAYERS, REGION_NAMES, REGIONS, type Layer } from '../../../data/regions/index.ts';
import { useI18n, type Localized } from '../../../i18n/index.ts';
import { readToken } from '../../../styles/tokens.ts';
import { Aura } from '../../brain/scene/aura.ts';
import { createDepthMaterial } from '../../brain/scene/glassMaterial.ts';
import { createSignalPaths, type Anchors } from '../../brain/scene/signalPaths.ts';
import { Signals } from '../../brain/scene/signals.ts';
import { createTissueLight, setScreenColor } from '../../brain/scene/tissueMaterial.ts';
import { ramp } from '../drawing/motion.ts';
import type { Drawing3DProps } from '../scenes/types.ts';
import { Backdrop, type FarNeuron } from '../stage3d/Backdrop.tsx';
import { useMoment } from '../stage3d/moment.ts';
import { useStagePalette, type StagePalette } from '../stage3d/palette.ts';
import { Sprites, type Sprite } from '../stage3d/Sprites.tsx';
import { Stage3D, type StageScript } from '../stage3d/Stage3D.tsx';
import { createCordGlass, createLayerGlass, createLitDepth, createLitGlass, MOST_SPOTS } from './brainGlass.ts';
import { brainShapes, MODEL_FILES, PARTS, surfaceOf, type BrainShapes } from './brainModel3d.ts';
import styles from './BrainStage.module.css';
import { Inset } from './Inset.tsx';
import { Lines } from './Lines.tsx';
import { measureEdge } from './openEdge.ts';
import { SCALE, type BrainPlay, type StoryInset } from './story.ts';

/** Neurons out of focus, all around, because the camera turns further here than in other lessons. */
const FAR_NEURONS: readonly FarNeuron[] = [
  { at: [-9, 6.5, -17], turn: -0.5, size: 1 }, { at: [15, 8, -20], turn: 2.8, size: 1.1 },
  { at: [-20, 5, 8], turn: 0.4, size: 1 }, { at: [-19, -7, -6], turn: 0.9, size: 1.1 },
  { at: [-8, 8, 19], turn: 2.2, size: 1 }, { at: [10, -7, 20], turn: 0.2, size: 1 },
];
/** Phones see less of the surroundings, so one at the front and one at the back are enough. */
const FEWER_NEURONS = [FAR_NEURONS[0]!, FAR_NEURONS[4]!];
const DUST = { centre: [0, 0, 0], room: [11, 6.5, 11] } as const;

/**
 * Drawing order, from the inside out. Every layer has a place for its depth and one for its glass; what is lit comes just
 * before the glass of its own layer. A lit mesh is part of its layer, so its depth hides nothing that was not hidden before,
 * and nothing pops when a light goes on. In a dense layer, or if the story asks for it, it comes after the depth of the layer instead, so that only what
 * lies on the surface is lit, and no stain shines through from behind. The lines are on top: they are what the eye follows.
 */
const ORDER: Record<Layer | 'network' | 'lines' | 'cord' | 'aura', number> = {
  network: 0.2, deep: 1, cord: 3.4, 'brainstem-cerebellum': 4, 'white-matter': 6, cortex: 8, lines: 9.5, aura: 10,
};
/**
 * Light on a dark ground, and coloured glass on a light one. `resting` is how far the outlines step back from what is lit.
 * `thin` below 1 makes faint layers easier to see and leaves clear and dense glass as it is: on a light ground they would vanish.
 */
const LOOKS = {
  dark: { rim: '--glow-primary', low: '--glow-secondary', glassRim: 1.05, resting: 0.5, glow: 1, aura: 0.09, core: '--scene-signal-core', quiet: 0.42, thin: 1 },
  light: { rim: '--glass-rim', low: '--glow-secondary', glassRim: 0.85, resting: 0.3, glow: 0, aura: 0.06, core: '--scene-signal', quiet: 0.42, thin: 0.7 },
} as const;
/** Share of the network of fine lines that is drawn. */
const NETWORK = { full: 1, light: 0.4 } as const;
/** Speed of the signals in the network: slower than those of the story, which must stand out. */
const NETWORK_PACE = 0.7;

/** Returns a colour token the way the screen shows it. */
function screenColor(token: string): Vector3 {
  const result = new Vector3();
  setScreenColor(result, new Color().setStyle(readToken(token as `--${string}`) || '#808080', SRGBColorSpace));
  return result;
}

/** Returns the region that a mesh belongs to, or `white-matter`. */
const ownerOf = (mesh: string) => REGIONS.find(({ meshes }) => meshes.includes(mesh))?.id ?? 'white-matter';

/** Returns fixed places just below the surface of every region, where the lines of the network end. */
function anchorsOf(shapes: BrainShapes): Anchors {
  return new Map(
    REGIONS.map(({ id, meshes }) => {
      const places = (['left', 'right'] as const).flatMap((side) => {
        const all = meshes.flatMap((mesh) => surfaceOf(shapes, mesh, side, 60));
        const middle = all.reduce((sum, place) => sum.add(place), new Vector3()).divideScalar(all.length || 1);
        return Array.from({ length: Math.min(10, all.length) }, (_, index) => all[Math.floor((index * 7.3) % all.length)]!.clone().lerp(middle, 0.1));
      });
      return [id, places] as const;
    }),
  );
}

/** Returns the size of the soft lights around a part. A small one would drown in the lights of a whole lobe. */
function auraSize(places: readonly Vector3[]): number {
  const middle = places.reduce((sum, place) => sum.add(place), new Vector3()).divideScalar(places.length || 1);
  const reach = places.reduce((sum, place) => sum + place.distanceTo(middle), 0) / (places.length || 1);
  return Math.min(0.16, 0.45 * reach);
}

/** Builds the spinal cord: a rod below the medulla that gets a little thinner. The model has none. */
function createCord(): BufferGeometry {
  const course = new CatmullRomCurve3([[0.02, -0.66, -0.165], [0.02, -0.82, -0.175], [0.015, -1.1, -0.2], [0.01, -1.6, -0.2]].map((place) => new Vector3(...place)));
  const tube = new TubeGeometry(course, 40, 0.062, 20, false);
  tube.setAttribute('color', new BufferAttribute(new Float32Array(tube.getAttribute('position').count * 3).fill(1), 3));
  return tube;
}

/** All of the brain as objects of Three.js, set from the state of a story. */
class BrainPicture {
  readonly group = new Group();
  private readonly light = createTissueLight();
  private readonly layers;
  private readonly lit;
  private readonly cord;
  private readonly network;
  private readonly tones = new Map<string, Vector3>();
  private look: (typeof LOOKS)[keyof typeof LOOKS] = LOOKS.dark;

  /** Prepares everything that the story will ever show. */
  constructor(private readonly shapes: BrainShapes, private readonly play: BrainPlay, compact: boolean) {
    // Nothing here is solid tissue, which would need the moist film.
    this.light.sheen.value = 0;
    this.group.scale.setScalar(SCALE);
    const { lit, spots } = play.stateAt(0);
    const meshes = new Set([...lit.keys()].filter((mesh) => mesh !== 'spinal-cord'));
    for (const { region } of play.spots) if (region) getRegionMeshes(region).slice(0, 1).forEach((mesh) => meshes.add(mesh));

    this.layers = LAYERS.map((layer) => {
      const glass = createLayerGlass(this.light, PARTS.length);
      const fullShape = shapes.layers[layer];
      const depth = this.add(new Mesh(fullShape, createDepthMaterial()), ORDER[layer]);
      // Build a layer glass geometry that omits any mesh in `this.lit`, so lit meshes are never drawn twice in glass.
      const litRanges = [...meshes]
        .filter((id) => (REGIONS.find((region) => region.meshes.includes(id))?.layer ?? 'white-matter') === layer)
        .map((id) => {
          const part = shapes.parts.get(id);
          if (!part) throw new Error(`The brain model has no mesh named "${id}"`);
          return part.drawRange;
        })
        .sort((a, b) => a.start - b.start);
      let staticShape: BufferGeometry | null = fullShape;
      if (litRanges.length > 0) {
        const srcIndex = fullShape.index!;
        const kept: number[] = [];
        let cursor = 0;
        for (const { start, count } of litRanges) {
          for (let i = cursor; i < start; i += 1) kept.push(srcIndex.getX(i));
          cursor = start + count;
        }
        for (let i = cursor; i < srcIndex.count; i += 1) kept.push(srcIndex.getX(i));
        if (kept.length > 0) {
          staticShape = new BufferGeometry();
          for (const [name, attribute] of Object.entries(fullShape.attributes)) staticShape.setAttribute(name, attribute);
          staticShape.setIndex(new BufferAttribute(new Uint32Array(kept), 1));
          staticShape.boundingSphere = fullShape.boundingSphere;
        } else {
          staticShape = null;
        }
      }
      const mesh = this.add(new Mesh(fullShape, glass.material), ORDER[layer] + 1);
      const staticMesh = staticShape && staticShape !== fullShape ? this.add(new Mesh(staticShape, glass.material), ORDER[layer] + 1) : null;
      return { layer, glass, depth, mesh, staticMesh, staticShape };
    });

    this.lit = [...meshes].map((id, number) => {
      const layer = REGIONS.find((region) => region.meshes.includes(id))?.layer ?? 'white-matter';
      const glass = createLitGlass(this.light);
      const shape = shapes.parts.get(id);
      if (!shape) throw new Error(`The brain model has no mesh named "${id}"`);
      const open = measureEdge(shape);
      // Every open sheet is drawn on its own, depth and light together, see `show`.
      const order = ORDER[layer] - 0.4 + (open ? 0.01 * number : 0);
      const depth = this.add(new Mesh(shape, createLitDepth(glass, open)), order);
      const mesh = this.add(new Mesh(shape, glass.material), order);
      // The border of a sheet steps back behind its folds, but it must not vanish behind the parts inside the brain.
      if (open) depth.onBeforeRender = (renderer) => renderer.clearDepth();
      const layerGlass = this.layers.find((entry) => entry.layer === layer)!.glass;
      const fallback = this.add(new Mesh(shape, layerGlass.material), ORDER[layer] + 1);
      const auras = (['left', 'right'] as const).map((side) => {
        const aura = new Aura(ORDER.aura);
        if (lit.has(id)) {
          const places = surfaceOf(shapes, id, side, 240);
          aura.setPlaces(places, auraSize(places));
        }
        this.group.add(aura.mesh);
        return aura;
      });
      const own = play.spots.filter(({ region }) => region && getRegionMeshes(region)[0] === id).slice(0, MOST_SPOTS);
      own.forEach(({ at, radius }, index) => glass.spots.value[index]!.set(...at, radius));
      return { id, layer, open, order, glass, depth, mesh, fallback, auras, spots: own.map(({ ref }) => ref), hasSpots: own.some(({ ref }) => spots.has(ref)) };
    });

    const cordGlass = createCordGlass(this.light, -0.95, -1.5);
    this.cord = { glass: cordGlass, mesh: this.add(new Mesh(createCord(), cordGlass.material), ORDER.cord) };
    this.network = new Signals(createSignalPaths(anchorsOf(shapes)), ORDER.network);
    this.network.setShare(NETWORK[compact ? 'light' : 'full']);
    this.network.show(LAYERS, null);
    // Brings every line to its full strength at once; from here on the scene time rules.
    this.network.tick(60);
    this.group.add(this.network.group);
  }

  /** Adds a mesh at its place in the drawing order. */
  private add<Shape extends Mesh>(mesh: Shape, order: number): Shape {
    mesh.renderOrder = order;
    mesh.frustumCulled = false;
    this.group.add(mesh);
    return mesh;
  }

  /** Reads the colours of the theme. */
  paint(glowing: boolean) {
    this.look = LOOKS[glowing ? 'dark' : 'light'];
    this.light.rimHigh.value.copy(screenColor(this.look.rim));
    this.light.rimLow.value.copy(screenColor(this.look.low));
    this.light.body.value.copy(screenColor('--glass-body'));
    for (const id of [...REGIONS.map((region) => region.id), 'white-matter' as const]) {
      const token = id === 'white-matter' ? '--brain-white-matter' : REGION_NAMES[id].color;
      this.tones.set(id, screenColor(token));
    }
    for (const { glass } of this.lit) {
      glass.glow.value = this.look.glow;
    }
    this.cord.glass.color.value.copy(screenColor('--glow-primary'));
    const { colors, quiet } = this.network;
    colors.coolA.copy(screenColor('--glow-primary'));
    colors.coolB.copy(screenColor('--glow-secondary'));
    colors.signal.copy(screenColor('--scene-signal'));
    colors.core.copy(screenColor(this.look.core));
    quiet.value = this.look.quiet;
  }

  /** Shows a moment. `distance` is how far away the camera is. */
  show(time: number, distance: number) {
    const state = this.play.stateAt(time);
    // The brain lights up when the lesson opens, and steps back while a part of it is in the spotlight.
    const reveal = 0.2 + 0.8 * ramp(time, -0.4, 1.8);
    const { look } = this;
    this.light.glassRim.value = look.glassRim * reveal * (1 - look.resting * state.spotlight);
    for (const { layer, glass, depth, mesh } of this.layers) {
      const { density } = state.layers[layer];
      const opacity = state.layers[layer].opacity ** look.thin;
      depth.visible = mesh.visible = opacity > 0.001;
      glass.material.opacity = opacity;
      glass.levels.density.value = density * reveal;
      for (const [id, [left, right]] of state.lit) {
        const part = PARTS.indexOf(id);
        if (part >= 0) {
          const [darkLeft, darkRight] = state.dim.get(id)!;
          glass.lit.value[part]!.set(Math.max(right, darkRight), Math.max(left, darkLeft));
        }
      }
    }
    const combinedLayers = new Set<Layer>();
    for (const { id, layer, open, order, glass, depth, mesh, fallback, auras, spots } of this.lit) {
      const [left, right] = state.lit.get(id) ?? [0, 0];
      glass.levels.own.value.copy(this.tones.get(state.tones.get(id) ?? ownerOf(id))!);
      glass.halves.value.set(right, left);
      const [darkLeft, darkRight] = state.dim.get(id) ?? [0, 0];
      glass.lossHalves.value.set(darkRight, darkLeft);
      const whole = Math.max(left, right, darkLeft, darkRight);
      let most = whole;
      spots.forEach((ref, index) => {
        glass.spotLevels.value[index] = state.spots.get(ref) ?? 0;
        glass.spotLosses.value[index] = state.dimSpots.get(ref) ?? 0;
        most = Math.max(most, glass.spotLevels.value[index], glass.spotLosses.value[index]);
      });
      const surface = state.surface.get(id) ?? false;
      const layerState = state.layers[layer];
      const layerVisible = layerState.opacity > 0.001;
      // When the layer is visible and this part is drawn on its surface, combine layer glass and lit colour into one pass.
      const combined = surface && layerVisible && most > 0.001;
      if (combined) combinedLayers.add(layer);
      glass.sheet.value = open && !surface ? 1 : 0;
      glass.combineLayer.value = combined ? 1 : 0;
      glass.layerDensity.value = layerState.density * reveal;
      glass.layerOpacity.value = layerState.opacity ** look.thin;
      glass.layerWhole.value = whole > 0 ? 1 : 0;
      mesh.visible = most > 0.001;
      depth.visible = mesh.visible && !surface;
      fallback.visible = false;
      // The glass clears over a lit mesh, but not over a small place on it: that has to lie on top of the glass.
      mesh.renderOrder = surface ? ORDER[layer] + (whole > 0 ? 0.5 : 1.5) : order + (open ? 0.005 : 0.1);
      // Around a lit surface the soft light stays behind its layer: it would blur the border to the next part.
      for (const { mesh: halo } of auras) halo.renderOrder = surface ? ORDER[layer] - 0.6 : ORDER.aura;
      auras[0]!.setLight(glass.levels.own.value, look.aura * left * (1 - darkLeft));
      auras[1]!.setLight(glass.levels.own.value, look.aura * right * (1 - darkRight));
    }
    for (const { layer, depth, mesh, staticMesh } of this.layers) {
      const layerVisible = state.layers[layer].opacity > 0.001;
      depth.visible = layerVisible;
      const useSplit = layerVisible && combinedLayers.has(layer);
      mesh.visible = layerVisible && !useSplit;
      if (staticMesh) staticMesh.visible = useSplit;
      if (useSplit) {
        for (const item of this.lit) {
          if (item.layer === layer) item.fallback.visible = item.glass.combineLayer.value < 0.5;
        }
      }
    }
    this.cord.mesh.visible = state.cord > 0.001;
    this.cord.glass.material.opacity = state.cord;
    const [left, right] = state.lit.get('spinal-cord') ?? [0, 0];
    this.cord.glass.lit.value = Math.max(left, right);
    this.network.group.visible = state.network > 0.001;
    this.network.setMoment(time * NETWORK_PACE, state.network * reveal * (1 - 0.35 * state.spotlight));
    this.network.setDepth(distance - 0.7 * SCALE, distance + 0.8 * SCALE);
  }

  /** Frees everything on the graphics card. The shapes stay in memory for the next lesson. */
  dispose() {
    for (const { layer, glass, depth, staticShape } of this.layers) {
      glass.material.dispose();
      (depth.material as { dispose: () => void }).dispose();
      if (staticShape && staticShape !== this.shapes.layers[layer]) staticShape.dispose();
    }
    for (const { glass, depth } of this.lit) {
      glass.material.dispose();
      (depth.material as { dispose: () => void }).dispose();
    }
    this.lit.forEach(({ auras }) => auras.forEach((aura) => aura.dispose()));
    this.cord.mesh.geometry.dispose();
    this.cord.glass.material.dispose();
    this.network.dispose();
    this.shapes.dispose();
  }
}

/** Puts the brain on the stage and sets it for every moment. */
function Brain({ shapes, play, palette, compact }: { shapes: BrainShapes; play: BrainPlay; palette: StagePalette; compact: boolean }) {
  const [picture] = useState(() => new BrainPicture(shapes, play, compact));
  const distance = useRef(20);
  useMemo(() => picture.paint(palette.glowing), [picture, palette]);
  useEffect(() => () => picture.dispose(), [picture]);
  useFrame(({ camera }) => {
    distance.current = camera.position.length();
  });
  useMoment((time) => picture.show(time, distance.current));

  /** Puts a soft light around every named place. Those that belong to no region have nothing else to show them. */
  const glow = (sprites: Sprite[], time: number) => {
    const { spots, dimSpots } = play.stateAt(time);
    play.spots.forEach(({ ref, at: [x, y, z], radius, region }, index) => {
      const sprite = sprites[index]!;
      sprite.at = [x * SCALE, y * SCALE, z * SCALE];
      sprite.size = radius * SCALE * (region ? 1.5 : 1.1);
      sprite.color = palette.primary;
      sprite.strength = (spots.get(ref) ?? 0) * (1 - (dimSpots.get(ref) ?? 0)) * (region ? 0.35 : 0.9);
    });
  };

  return (
    <>
      <primitive object={picture.group} />
      {play.spots.length > 0 && <Sprites count={play.spots.length} palette={palette} update={glow} core={0.25} hideable={false} order={ORDER.aura} />}
    </>
  );
}

export interface BrainStageProps extends Drawing3DProps {
  scene: LessonScene;
  play: BrainPlay;
  inset?: StoryInset<string> | undefined;
  caption?: Localized | undefined;
}

/** Renders the lesson. While the model is on its way it suspends; without the model the flat stand-in takes over. */
export default function BrainStage({ scene, play, inset, caption, clock, compact, onReady }: BrainStageProps) {
  const { pick } = useI18n();
  const palette = useStagePalette();
  const { scene: model } = useGLTF(`${import.meta.env.BASE_URL}${MODEL_FILES[compact ? 'light' : 'full']}`, false, true);
  const shapes = useMemo(() => brainShapes(model), [model]);
  const script = useMemo<StageScript>(
    () => ({
      camera: (time, aspect) => play.cameraAt(time, aspect, compact),
      anchors: Object.fromEntries(play.labels.map(({ id, at: [x, y, z] }) => [id, [x * SCALE, y * SCALE, z * SCALE] as const])),
      labelStrength: (id, time) => play.labelAt(id, time, compact),
      labelRows: 'edge',
    }),
    [play, compact],
  );
  const labels = useMemo(() => play.labels.map(({ id, side }) => ({ id, side, text: pick(scene.labels[id]!) })), [play, scene, pick]);
  return (
    <Stage3D
      clock={clock} script={script} labels={labels} name={pick(scene.title)} description={pick(scene.description)} light={compact} onReady={onReady}
      overlay={
        <>
          {inset && <Inset clock={clock} play={play} Drawing={inset.Drawing} compact={compact} />}
          {caption && <p className={styles.caption}>{pick(caption)}</p>}
        </>
      }
    >
      <Backdrop palette={palette} farNeurons={compact ? FEWER_NEURONS : FAR_NEURONS} dust={compact ? 60 : 150} {...DUST} />
      <Brain key={compact ? 'light' : 'full'} shapes={shapes} play={play} palette={palette} compact={compact} />
      <Lines play={play} palette={palette} order={ORDER.lines} />
    </Stage3D>
  );
}
