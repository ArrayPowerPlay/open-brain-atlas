/**
 * Draws the "Glia" scene in 3D using the shared glowing glass materials of stage3d/.
 * Renders distinct unclipped 3D beads for nutrients (spheres) and K⁺ ions (octahedra) in separate lanes.
 * Loaded lazily because it brings Three.js along. What happens when is in gliaStage.ts.
 */
import { useMemo, useRef, useState } from 'react';
import { BufferAttribute, Color, Matrix4, OctahedronGeometry, Quaternion, SphereGeometry, Vector3, type BufferGeometry, type Group, type InstancedMesh } from 'three';
import { glia } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { Backdrop, type FarNeuron } from '../stage3d/Backdrop.tsx';
import { createDepthMaterial, createGlass, createHalo, createLights, setLights, type Lights } from '../stage3d/glowMaterials.ts';
import { useMoment } from '../stage3d/moment.ts';
import { useStagePalette, type StagePalette } from '../stage3d/palette.ts';
import { Stage3D, type StageScript } from '../stage3d/Stage3D.tsx';
import { NUTRIENT_COUNT, POTASSIUM_COUNT, SPILLOVER_COUNT } from './gliaModel.ts';
import {
  cameraAt, debrisScaleAt, gliaModel, labelStrength, levelsAt, locateAnchor, microgliaOffsetAt,
  nutrientBeadsAt, potassiumBeadsAt, revealAt, signalsAt, spilloverBeadsAt,
  type BeadState, type GliaModel, type LabelId,
} from './gliaStage.ts';
import type { Drawing3DProps } from './types.ts';

const FAR_NEURONS: readonly FarNeuron[] = [
  { at: [-10, 6.2, -18], turn: -0.45, size: 1.0 },
  { at: [14, 7.5, -22], turn: 2.7, size: 1.1 },
  { at: [5.5, -9.2, -20], turn: 0.35, size: 0.9 },
  { at: [-13, -7.2, -25], turn: 0.9, size: 1.15 },
];
const DUST = { centre: [0.5, 0, -2.5], room: [16, 8, 9] } as const;

const SIDES: Record<LabelId, 'above' | 'below'> = {
  neuron: 'above',
  oligodendrocyte: 'below',
  myelin: 'above',
  astrocyte: 'above',
  vessel: 'above',
  nutrients: 'below',
  potassium: 'below',
  synapse: 'above',
  microglia: 'below',
  debris: 'above',
};

/** Draws a glowing glass piece with depth pass, glass pass, and soft halo. */
function GlassPiece({
  geometry, lights, palette, body, rim, tint, density = 0.5, halo = 0.08, gloss = 1,
}: {
  geometry: GliaModel['oligo'];
  lights: Lights;
  palette: StagePalette;
  body: StagePalette['body'];
  rim: StagePalette['rim'];
  tint: StagePalette['primary'];
  density?: number;
  halo?: number;
  gloss?: number;
}) {
  const depthMat = useMemo(() => createDepthMaterial(), []);
  const glassMat = useMemo(
    () => createGlass(lights, palette, { body, rim, tint, density, gloss }),
    [lights, palette, body, rim, tint, density, gloss],
  );
  const haloMat = useMemo(
    () => createHalo(lights, palette, { color: rim, swell: halo, strength: palette.glowing ? 0.24 : 0.14 }),
    [lights, palette, rim, halo],
  );
  return (
    <>
      <mesh geometry={geometry} material={depthMat} renderOrder={0} />
      <mesh geometry={geometry} material={glassMat} renderOrder={2} />
      <mesh geometry={geometry} material={haloMat} renderOrder={3} />
    </>
  );
}

/** Reusable scratch objects for InstancedMesh bead updates (no per-frame allocations). */
const scratchMatrix = new Matrix4();
const scratchPos = new Vector3();
const scratchScale = new Vector3();
const scratchQuat = new Quaternion();
const SPIN_AXIS = new Vector3(0.4, 0.8, 0.2).normalize();

/** Writes BeadState[] into an InstancedMesh cleanly. */
function updateInstances(mesh: InstancedMesh | null, beads: readonly BeadState[], spin = 0) {
  if (!mesh) return;
  const count = mesh.count;
  for (let i = 0; i < count; i += 1) {
    const b = beads[i];
    if (!b || b.strength <= 0.01) {
      scratchScale.setScalar(0);
      scratchPos.set(0, -999, 0);
    } else {
      const s = b.size * (0.45 + 0.55 * b.strength);
      scratchScale.setScalar(s);
      scratchPos.set(b.at[0], b.at[1], b.at[2]);
    }
    scratchQuat.setFromAxisAngle(SPIN_AXIS, spin + i * 0.7);
    scratchMatrix.compose(scratchPos, scratchQuat, scratchScale);
    mesh.setMatrixAt(i, scratchMatrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
}

/** Adds the default attributes expected by glowMaterials.ts (`zone`, `along`, `lane`, `aura`). */
function withGlassAttrs(geo: BufferGeometry): BufferGeometry {
  const count = geo.getAttribute('position').count;
  geo.setAttribute('zone', new BufferAttribute(new Float32Array(count), 1));
  geo.setAttribute('along', new BufferAttribute(new Float32Array(count), 1));
  geo.setAttribute('lane', new BufferAttribute(new Float32Array(count), 1));
  geo.setAttribute('aura', geo.getAttribute('normal'));
  return geo;
}

/** Renders the living glial neighbourhood and distinct 3D beads. */
function Contents({ model, palette }: { model: GliaModel; palette: StagePalette }) {
  const [lights] = useState(createLights);
  const microRef = useRef<Group>(null);
  const debrisRef = useRef<Group>(null);
  const nutrientRef = useRef<InstancedMesh>(null);
  const potassiumRef = useRef<InstancedMesh>(null);
  const spilloverRef = useRef<InstancedMesh>(null);

  const sphereGeo = useMemo(() => withGlassAttrs(new SphereGeometry(1, 14, 10)), []);
  const diamondGeo = useMemo(() => withGlassAttrs(new OctahedronGeometry(1.15, 0)), []);

  // Use a separate always-lit lights object for the beads so they stay vivid in both astrocyte and together steps.
  const [beadLights] = useState(() => {
    const l = createLights();
    l.levels.value = [1.85, 1.85, 1.85, 1.85, 1.85, 1.85];
    l.reveal.value = 1000;
    return l;
  });

  const nutrientMat = useMemo(
    () => createGlass(beadLights, palette, {
      // convertLinearToSRGB matches palette.ts read() so light-mode teal stays vibrant instead of near-black.
      body: new Color(palette.glowing ? '#2dd4bf' : '#14b8a6').convertLinearToSRGB(),
      rim: new Color(palette.glowing ? '#ccfbf1' : '#0f766e').convertLinearToSRGB(),
      tint: palette.rim,
      density: palette.glowing ? 0.85 : 0.88,
      gloss: 1.35,
    }),
    [beadLights, palette],
  );
  const potassiumMat = useMemo(
    () => createGlass(beadLights, palette, {
      body: new Color(palette.glowing ? '#818cf8' : '#6366f1').convertLinearToSRGB(),
      rim: new Color(palette.glowing ? '#e0e7ff' : '#4338ca').convertLinearToSRGB(),
      tint: palette.secondary,
      density: palette.glowing ? 0.85 : 0.88,
      gloss: 1.25,
    }),
    [beadLights, palette],
  );
  const spilloverMat = useMemo(
    () => createGlass(beadLights, palette, {
      body: palette.transmitter,
      rim: palette.signal,
      tint: palette.transmitter,
      density: palette.glowing ? 0.88 : 0.95,
      gloss: 1.3,
    }),
    [beadLights, palette],
  );

  useMoment((time) => {
    setLights(lights, { levels: levelsAt(time), reveal: revealAt(time), signals: signalsAt(time) });
    if (microRef.current) {
      const off = microgliaOffsetAt(time);
      microRef.current.position.set(
        model.microgliaBase[0] + off[0],
        model.microgliaBase[1] + off[1],
        model.microgliaBase[2] + off[2],
      );
    }
    if (debrisRef.current) {
      const scale = debrisScaleAt(time);
      const s = Math.max(0.01, scale);
      debrisRef.current.visible = scale > 0.02;
      debrisRef.current.scale.setScalar(s);
      debrisRef.current.position.set(
        model.debrisAt[0] * (1 - s),
        model.debrisAt[1] * (1 - s),
        model.debrisAt[2] * (1 - s),
      );
    }
    updateInstances(nutrientRef.current, nutrientBeadsAt(time), time * 0.4);
    updateInstances(potassiumRef.current, potassiumBeadsAt(time), time * 1.1);
    updateInstances(spilloverRef.current, spilloverBeadsAt(time), time * 0.6);
  });

  return (
    <>
      {/* Main neuron + pre/post synapse bulbs + extra axons (merged to reduce draw calls) */}
      <GlassPiece geometry={model.allNeuron} lights={lights} palette={palette} body={palette.body} rim={palette.rim} tint={palette.primary} density={0.48} halo={0.06} />

      {/* Myelin sheaths (merged) */}
      <GlassPiece geometry={model.allMyelin} lights={lights} palette={palette} body={palette.secondary} rim={palette.primary} tint={palette.rim} density={0.28} halo={0.06} />

      {/* Oligodendrocyte */}
      <GlassPiece geometry={model.oligo} lights={lights} palette={palette} body={palette.secondary} rim={palette.rim} tint={palette.primary} density={0.42} halo={0.07} />

      {/* Blood vessel (cool glass tube, no blood red) */}
      <GlassPiece geometry={model.vessel} lights={lights} palette={palette} body={palette.body} rim={palette.secondary} tint={palette.primary} density={0.34} halo={0.07} />

      {/* Star-shaped astrocyte */}
      <GlassPiece geometry={model.astrocyte} lights={lights} palette={palette} body={palette.body} rim={palette.rim} tint={palette.secondary} density={0.42} halo={0.07} />

      {/* Moving ramified microglia (higher density/rim so it has strong volume on both dark & light themes) */}
      <group ref={microRef} position={model.microgliaBase}>
        <GlassPiece
          geometry={model.microglia}
          lights={lights}
          palette={palette}
          body={palette.secondary}
          rim={palette.rim}
          tint={palette.primary}
          density={palette.glowing ? 0.62 : 0.72}
          halo={0.09}
          gloss={1.2}
        />
      </group>

      {/* Cellular debris cluster (scaled smoothly around debrisAt) */}
      <group ref={debrisRef}>
        <GlassPiece geometry={model.debris} lights={lights} palette={palette} body={palette.transmitter} rim={palette.signal} tint={palette.transmitter} density={0.62} halo={0.05} />
      </group>

      {/* Distinct 3D instanced beads: round teal spheres (nutrients), indigo octahedra (K⁺), pink spheres (spillover).
          frustumCulled={false} is essential because the base geometry sits at origin while instances travel across the scene. */}
      <instancedMesh ref={nutrientRef} args={[sphereGeo, nutrientMat, NUTRIENT_COUNT]} frustumCulled={false} renderOrder={6} />
      <instancedMesh ref={potassiumRef} args={[diamondGeo, potassiumMat, POTASSIUM_COUNT]} frustumCulled={false} renderOrder={6} />
      <instancedMesh ref={spilloverRef} args={[sphereGeo, spilloverMat, SPILLOVER_COUNT]} frustumCulled={false} renderOrder={7} />
    </>
  );
}

/** Renders the 3D glia stage. */
export default function GliaStage({ clock, compact, onReady }: Drawing3DProps) {
  const { pick } = useI18n();
  const palette = useStagePalette();
  const model = gliaModel(compact ? 'light' : 'full');
  const script = useMemo<StageScript>(
    () => ({
      camera: (time, aspect) => cameraAt(time, aspect, compact),
      anchors: { ...model.anchors, microglia: model.microgliaBase },
      locate: (id, time) => locateAnchor(model, id as LabelId, time),
      labelStrength: (id, time) => labelStrength(id as LabelId, time),
    }),
    [model, compact],
  );
  const labels = useMemo(
    () => (Object.keys(SIDES) as LabelId[]).map((id) => ({ id, side: SIDES[id], text: pick(glia.labels[id]) })),
    [pick],
  );
  return (
    <Stage3D
      clock={clock}
      script={script}
      labels={labels}
      name={pick(glia.title)}
      description={pick(glia.description)}
      light={compact}
      onReady={onReady}
    >
      <Backdrop palette={palette} farNeurons={FAR_NEURONS} dust={compact ? 55 : 130} {...DUST} />
      <Contents model={model} palette={palette} />
    </Stage3D>
  );
}
