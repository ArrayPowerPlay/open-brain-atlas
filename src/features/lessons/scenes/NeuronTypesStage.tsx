/**
 * Draws the scene "Many shapes of neurons" in 3D: five distinct glowing glass neurons standing in one room,
 * plus a soft stylized piece of skin on the left and a muscle bundle on the right.
 * Loaded on demand because it pulls in Three.js. All timing and camera math live in neuronTypesStage.ts.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { BufferGeometry, SphereGeometry, type Group, type IUniform, type Mesh, type ShaderMaterial } from 'three';
import { neuronTypes } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { Backdrop, type FarNeuron } from '../stage3d/Backdrop.tsx';
import { createDepthMaterial, createGlass, createHalo, createLights, setLights, type Lights } from '../stage3d/glowMaterials.ts';
import { useMoment } from '../stage3d/moment.ts';
import { useStagePalette, type StagePalette } from '../stage3d/palette.ts';
import { Stage3D, type StageScript } from '../stage3d/Stage3D.tsx';
import { buildNuclei, type TypeCell } from './neuronTypesShape.ts';
import {
  cameraAt, CELLS, cellShow, labelStrength, levelsAt, locate, muscleContract, muscleShow, purkinjeTurn,
  signalsAt, skinShow, touchAt, typesModel, type CellId, type LabelId, type TypesModel,
} from './neuronTypesStage.ts';
import type { Drawing3DProps } from './types.ts';

/** Blurred background neurons for depth. */
const FAR_NEURONS: readonly FarNeuron[] = [
  { at: [-14, 9, -24], turn: -0.4, size: 1.1 },
  { at: [16, 8, -26], turn: 2.6, size: 1.15 },
  { at: [8, -11, -24], turn: 0.5, size: 1.0 },
  { at: [-15, -8, -28], turn: 1.1, size: 1.2 },
];
const DUST = { centre: [0.5, 0, -4], room: [24, 13, 10] } as const;

/** Which side of the picture each label stands on. */
const SIDES: Record<LabelId, 'above' | 'below'> = {
  met: 'above',
  skin: 'below',
  fibre: 'above',
  sideBody: 'above',
  dendrites: 'above',
  axon: 'above',
  muscle: 'below',
  short: 'above',
  apical: 'above',
  pyramid: 'below',
  fan: 'above',
  sensory: 'above',
  between: 'above',
  motor: 'below',
};

/** Sets a shader uniform value cleanly inside `useMoment`. */
function setUniform<T>(uniform: IUniform<T>, value: T) {
  uniform.value = value;
}

/** Multiplies fragment output by a uniform `show` (0–1) so fading cells never leave a dark silhouette. */
function withShow(material: ShaderMaterial, show: IUniform<number>) {
  material.uniforms.show = show;
  material.fragmentShader = material.fragmentShader
    .replace('void main() {', 'uniform float show;\nvoid main() {')
    .replace(/gl_FragColor = ([^;]+);/g, 'gl_FragColor = ($1) * show;');
  material.needsUpdate = true;
  return material;
}

/** Multiplies nuclei output by per-cell visibility (`shows[zone]`). */
function withZoneShows(material: ShaderMaterial, shows: IUniform<number[]>) {
  material.uniforms.shows = shows;
  material.fragmentShader = material.fragmentShader
    .replace('void main() {', 'uniform float shows[6];\nvoid main() {')
    .replace(/gl_FragColor = ([^;]+);/g, 'gl_FragColor = ($1) * shows[int(floor(vZone + 0.5))];');
  material.needsUpdate = true;
  return material;
}

/** Adds a gentle inward dent to the skin vertex shader when the touch probe presses it. */
function withSkinDent(material: ShaderMaterial, press: IUniform<number>) {
  material.uniforms.press = press;
  material.vertexShader = material.vertexShader
    .replace('void main() {', 'uniform float press;\nvoid main() {')
    .replace(
      'vec3 place = position + aura * swell;',
      'float dentDist = length(position.yz);\n  float dent = press * 0.42 * exp(-dentDist * dentDist * 0.65);\n  vec3 place = position + aura * swell + vec3(dent, 0.0, 0.0);',
    );
  material.needsUpdate = true;
  return material;
}

/** Builds a halo sub-geometry that shares buffers with `glass` but stops at `limbs` (leaving out tiny spines). */
function limbHaloGeometry(glass: BufferGeometry, limbs: number): BufferGeometry {
  const halo = new BufferGeometry();
  for (const [name, attribute] of Object.entries(glass.attributes)) halo.setAttribute(name, attribute);
  halo.setIndex(glass.index);
  halo.setDrawRange(0, limbs);
  return halo;
}

/** Draws one cell (glass, halo, optional myelin) with its own `Lights` and `show` uniform. */
function CellMesh({
  id, cell, palette, lights, groupRef,
}: {
  id: CellId;
  cell: TypeCell;
  palette: StagePalette;
  lights: Lights;
  groupRef?: React.RefObject<Group | null>;
}) {
  const [showUniform] = useState<IUniform<number>>(() => ({ value: 1 }));
  const haloGeom = useMemo(() => limbHaloGeometry(cell.glass, cell.limbs), [cell]);
  const materials = useMemo(() => {
    const { body, rim, primary, secondary, glowing } = palette;
    const milk = rim.clone().lerp(secondary, 0.5);
    const depth = createDepthMaterial();
    const glass = withShow(createGlass(lights, palette, {
      body: body.clone().lerp(primary, 0.25),
      rim: rim.clone().lerp(primary, 0.4),
      tint: secondary,
      density: glowing ? 0.34 : 0.5,
    }), showUniform);
    const halo = withShow(createHalo(lights, palette, {
      color: primary,
      swell: 0.22,
      strength: glowing ? 0.095 : 0.07,
    }), showUniform);
    const myelin = cell.myelin
      ? withShow(createGlass(lights, palette, {
        body: glowing ? milk.clone().multiplyScalar(0.8) : milk.clone().lerp(palette.signalCore, 0.45),
        rim: milk,
        tint: secondary,
        density: glowing ? 0.15 : 0.25,
      }), showUniform)
      : undefined;
    return { depth, glass, halo, myelin };
  }, [cell, lights, palette, showUniform]);

  useEffect(() => () => haloGeom.dispose(), [haloGeom]);
  useEffect(() => () => {
    materials.depth.dispose();
    materials.glass.dispose();
    materials.halo.dispose();
    materials.myelin?.dispose();
  }, [materials]);

  const depthRef = useRef<Mesh>(null);
  const glassRef = useRef<Mesh>(null);
  const haloRef = useRef<Mesh>(null);
  const myelinRef = useRef<Mesh>(null);

  useMoment((time) => {
    const show = cellShow(id, time);
    const visible = show > 0.01;
    setUniform(showUniform, show);
    if (depthRef.current) depthRef.current.visible = visible;
    if (glassRef.current) glassRef.current.visible = visible;
    if (haloRef.current) haloRef.current.visible = visible;
    if (myelinRef.current) myelinRef.current.visible = visible;
  });

  const matrix = useMemo(() => cell.place.toArray(), [cell.place]);
  const content = (
    <group matrixAutoUpdate={false} matrix={cell.place} userData={{ cell: id, matrixLength: matrix.length }}>
      <mesh ref={depthRef} geometry={cell.glass} material={materials.depth} renderOrder={2} />
      <mesh ref={glassRef} geometry={cell.glass} material={materials.glass} renderOrder={3} />
      <mesh ref={haloRef} geometry={haloGeom} material={materials.halo} renderOrder={4} />
      {cell.myelin && materials.myelin && (
        <mesh ref={myelinRef} geometry={cell.myelin} material={materials.myelin} renderOrder={5} />
      )}
    </group>
  );

  if (groupRef) {
    return (
      <group ref={groupRef}>
        {content}
      </group>
    );
  }
  return content;
}

/** Draws all 5 cells, their nuclei, the skin + touch probe, and the muscle. */
function Contents({ model, palette, detail }: { model: TypesModel; palette: StagePalette; detail: 'full' | 'light' }) {
  const [cellLights] = useState<Record<CellId, Lights>>(() => ({
    sensory: createLights(),
    motor: createLights(),
    interneurons: createLights(),
    pyramidal: createLights(),
    purkinje: createLights(),
  }));
  const [nucleiLights] = useState(createLights);
  const [skinLights] = useState(createLights);
  const [muscleLights] = useState(createLights);
  const [probeLights] = useState(createLights);

  const nucleiGeom = useMemo(() => buildNuclei(model, detail), [model, detail]);
  const probeGeom = useMemo(() => new SphereGeometry(0.42, 20, 14), []);
  useEffect(() => () => {
    nucleiGeom.dispose();
    probeGeom.dispose();
  }, [nucleiGeom, probeGeom]);

  const [nucleiShows] = useState<IUniform<number[]>>(() => ({ value: [0, 1, 0, 0, 0, 0] }));
  const [skinShowU] = useState<IUniform<number>>(() => ({ value: 0 }));
  const [skinPressU] = useState<IUniform<number>>(() => ({ value: 0 }));
  const [muscleShowU] = useState<IUniform<number>>(() => ({ value: 0 }));
  const [probeShowU] = useState<IUniform<number>>(() => ({ value: 0 }));

  const sharedMats = useMemo(() => {
    const { body, rim, primary, secondary, signal, signalCore, glowing } = palette;
    const violet = secondary.clone().lerp(body, 0.3);
    const nuclei = withZoneShows(createGlass(nucleiLights, palette, {
      body: violet,
      rim: secondary.clone().lerp(signalCore, glowing ? 0.35 : 0),
      tint: secondary,
      density: glowing ? 0.92 : 1,
    }), nucleiShows);
    const skinOuter = withSkinDent(withShow(createGlass(skinLights, palette, {
      body: body.clone().lerp(secondary, 0.32),
      rim: rim.clone().lerp(secondary, 0.35),
      tint: secondary,
      density: glowing ? 0.42 : 0.62,
    }), skinShowU), skinPressU);
    const skinInner = withSkinDent(withShow(createGlass(skinLights, palette, {
      body: body.clone().lerp(primary, 0.22),
      rim: rim.clone().lerp(primary, 0.25),
      tint: secondary,
      density: glowing ? 0.28 : 0.46,
    }), skinShowU), skinPressU);
    const muscle = withShow(createGlass(muscleLights, palette, {
      body: body.clone().lerp(primary, 0.3),
      rim: rim.clone().lerp(primary, 0.38),
      tint: secondary,
      density: glowing ? 0.42 : 0.62,
    }), muscleShowU);
    const probe = withShow(createGlass(probeLights, palette, {
      body: signal.clone().lerp(signalCore, 0.25),
      rim: signalCore,
      tint: signal,
      density: glowing ? 0.68 : 0.82,
    }), probeShowU);
    const depth = createDepthMaterial();
    const skinDepth = withSkinDent(createDepthMaterial(), skinPressU);
    return { nuclei, skinOuter, skinInner, muscle, probe, depth, skinDepth };
  }, [palette, nucleiLights, skinLights, muscleLights, probeLights, nucleiShows, skinShowU, skinPressU, muscleShowU, probeShowU]);

  useEffect(() => () => Object.values(sharedMats).forEach((m) => m.dispose()), [sharedMats]);

  const purkinjePivot = useRef<Group>(null);
  const muscleRef = useRef<Group>(null);
  const probeRef = useRef<Mesh>(null);
  const skinGroupRef = useRef<Group>(null);

  const purkinjeCentre = model.cells.purkinje.nuclei[0]!.at;

  useMoment((time) => {
    const shows = CELLS.map((id) => cellShow(id, time));
    CELLS.forEach((id) => {
      setLights(cellLights[id], { levels: levelsAt(id, time), signals: signalsAt(id, time, model) });
    });
    setLights(nucleiLights, { levels: [...CELLS.map((id) => Math.max(0.28, levelsAt(id, time)[0]! * 0.72)), 0.5] });
    setUniform(nucleiShows, [...shows, 0]);

    // Skin and gentle touch probe.
    const sShow = skinShow(time);
    const touch = touchAt(time);
    const sensoryLevel = levelsAt('sensory', time)[0]!;
    setLights(skinLights, { levels: Array<number>(6).fill(Math.max(0.32, sensoryLevel * 0.85)) });
    setUniform(skinShowU, sShow);
    setUniform(skinPressU, touch.press);
    if (skinGroupRef.current) skinGroupRef.current.visible = sShow > 0.01;

    setLights(probeLights, { levels: Array<number>(6).fill(1.0) });
    setUniform(probeShowU, touch.show);
    if (probeRef.current) {
      probeRef.current.visible = touch.show > 0.01;
      probeRef.current.position.set(model.skin.at[0] - 0.55 - touch.offset, model.skin.at[1], 0.15);
    }

    // Muscle contraction: shorten along Y and bulge in X/Z smoothly.
    const mShow = muscleShow(time);
    const contract = muscleContract(time);
    const motorLevel = levelsAt('motor', time)[0]!;
    setLights(muscleLights, { levels: Array<number>(6).fill(Math.max(0.32, motorLevel * 0.88)) });
    setUniform(muscleShowU, mShow);
    if (muscleRef.current) {
      muscleRef.current.visible = mShow > 0.01;
      muscleRef.current.scale.set(1 + 0.14 * contract, 1 - 0.18 * contract, 1 + 0.12 * contract);
    }

    // Purkinje fan rotation around its vertical body axis.
    if (purkinjePivot.current) {
      purkinjePivot.current.rotation.y = purkinjeTurn(time);
    }
  });

  return (
    <>
      <mesh geometry={nucleiGeom} material={sharedMats.nuclei} renderOrder={1} />
      {CELLS.filter((id) => id !== 'purkinje').map((id) => (
        <CellMesh key={id} id={id} cell={model.cells[id]} palette={palette} lights={cellLights[id]} />
      ))}
      <group ref={purkinjePivot} position={purkinjeCentre}>
        <group position={[-purkinjeCentre[0], -purkinjeCentre[1], -purkinjeCentre[2]]}>
          <CellMesh id="purkinje" cell={model.cells.purkinje} palette={palette} lights={cellLights.purkinje} />
        </group>
      </group>

      <group ref={skinGroupRef} position={model.skin.at}>
        <mesh geometry={model.skin.inner} material={sharedMats.skinDepth} renderOrder={2} />
        <mesh geometry={model.skin.inner} material={sharedMats.skinInner} renderOrder={3} />
        <mesh geometry={model.skin.outer} material={sharedMats.skinDepth} renderOrder={2} />
        <mesh geometry={model.skin.outer} material={sharedMats.skinOuter} renderOrder={4} />
      </group>

      <mesh ref={probeRef} geometry={probeGeom} material={sharedMats.probe} renderOrder={6} />

      <group ref={muscleRef} position={model.muscle.at}>
        <mesh geometry={model.muscle.glass} material={sharedMats.depth} renderOrder={2} />
        <mesh geometry={model.muscle.glass} material={sharedMats.muscle} renderOrder={3} />
      </group>
    </>
  );
}

/** Renders the 3D scene for "Many shapes of neurons". */
export default function NeuronTypesStage({ clock, compact, onReady }: Drawing3DProps) {
  const { pick } = useI18n();
  const palette = useStagePalette();
  const detail = compact ? 'light' : 'full';
  const model = useMemo(() => typesModel(detail), [detail]);
  const script = useMemo<StageScript>(
    () => ({
      camera: (time, aspect) => cameraAt(time, aspect, compact),
      anchors: model.marks,
      locate: (id, time) => locate(id as LabelId, time, model),
      labelStrength: (id, time) => labelStrength(id as LabelId, time),
    }),
    [model, compact],
  );
  const labels = useMemo(
    () => (Object.keys(SIDES) as LabelId[]).map((id) => ({ id, side: SIDES[id], text: pick(neuronTypes.labels[id]) })),
    [pick],
  );

  return (
    <Stage3D
      clock={clock}
      script={script}
      labels={labels}
      name={pick(neuronTypes.title)}
      description={pick(neuronTypes.description)}
      light={compact}
      onReady={onReady}
    >
      <Backdrop palette={palette} farNeurons={FAR_NEURONS} dust={compact ? 55 : 130} {...DUST} />
      <Contents model={model} palette={palette} detail={detail} />
    </Stage3D>
  );
}
