/**
 * Draws the experiment "Take away myelin" in 3D: two axons made like those of the lesson about myelin, one of which the
 * visitor changes. Loaded on demand, because it brings Three.js along.
 */
import { useEffect, useMemo, useState } from 'react';
import { removeMyelin } from '../../../data/lab/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { mix, ramp } from '../../lessons/drawing/motion.ts';
import { createFibreMaterials, partOf, SHEATH_LIGHT } from '../../lessons/scenes/MyelinStage.tsx';
import { Backdrop, type FarNeuron } from '../../lessons/stage3d/Backdrop.tsx';
import type { Shot, Spot } from '../../lessons/stage3d/cameraPath.ts';
import { around, growFibre, type Detail, type Fibre } from '../../lessons/stage3d/fibreModel.ts';
import { createLights } from '../../lessons/stage3d/glowMaterials.ts';
import { useMoment } from '../../lessons/stage3d/moment.ts';
import { useStagePalette, type StagePalette } from '../../lessons/stage3d/palette.ts';
import { Sprites, type Sprite } from '../../lessons/stage3d/Sprites.tsx';
import { Stage3D, type StageScript } from '../../lessons/stage3d/Stage3D.tsx';
import { createStill } from '../stillCamera.ts';
import type { StageProps } from '../view.tsx';
import { addChange, createChange, RADIUS, setChange, SHEATH } from './changingFibre.ts';
import { alongOf, FIBRES, type Conduction, type FibreId } from './live.ts';
import { PIECES } from './model.ts';

/** Neurons out of focus behind the scene. */
const FAR_NEURONS: readonly FarNeuron[] = [
  { at: [-13, 6, -19], turn: -0.4, size: 1.05 },
  { at: [12, 7.5, -22], turn: 2.9, size: 1.15 },
  { at: [2, -9, -20], turn: 0.3, size: 0.95 },
  { at: [16, -6, -27], turn: 2.2, size: 1.2 },
];
const DUST = { centre: [0, 0, -2], room: [14, 7, 8] } as const;

/** On phones the axons run downwards. */
const TURN = -Math.PI / 2;
const SHOTS: Record<'wide' | 'compact', Shot> = {
  wide: { look: [0.9, 0.1, 0], azimuth: -0.14, elevation: 0.14, width: 18, height: 7.6 },
  compact: { look: [0.1, -1.1, 0], azimuth: -0.08, elevation: 0.05, width: 7, height: 18.6 },
};

/** Width of a node of Ranvier. */
const GAP = 0.46;
const START = -15;
const shapes = new Map<Detail, Record<FibreId, Fibre>>();

/** Returns both axons with all their myelin, grown on the first call. */
function fibreShapes(detail: Detail): Record<FibreId, Fibre> {
  const known = shapes.get(detail);
  if (known) return known;
  const nodes = Array.from({ length: PIECES + 1 }, (_, node) => alongOf(node));
  // One more piece covers what lies before the first node, so the axon does not seem to begin there.
  const spans = nodes.map((node, index) => [index === 0 ? START + 2 : nodes[index - 1]! + GAP / 2, node - GAP / 2] as const);
  const common = { detail, start: START, radius: RADIUS, terminals: 3, sheaths: { spans, radius: SHEATH } };
  const made = {
    reference: growFibre({ ...common, seed: 4, line: [[START, 1.5, -1.2], [-10, 1.65, -0.7], [-5, 2, -0.2], [0, 1.75, 0], [4, 1.5, -0.2], [6.8, 1.75, -0.3]] }),
    yours: growFibre({ ...common, seed: 9, line: [[START, -0.9, 1.2], [-10, -1.25, 0.8], [-5, -1.6, 0.4], [0, -1.35, 0.2], [4, -1.25, 0.3], [6.8, -1.55, 0.3]] }),
  };
  shapes.set(detail, made);
  return made;
}

interface PartProps {
  id: FibreId;
  fibre: Fibre;
  simulation: Conduction;
  palette: StagePalette;
}

/** Brightness of an axon while the picture opens. The visitor's own stands out a little. */
const levelOf = (id: FibreId, time: number) => mix(0.35, id === 'yours' ? 1.08 : 0.85, ramp(time, -0.4, 1.6)) + 0.04 * Math.sin(time * 1.6);

/** Draws one axon with its myelin. */
function AxonGlass({ id, fibre, simulation, palette }: PartProps) {
  const [lights] = useState(createLights);
  const [sheathLights] = useState(createLights);
  const [change] = useState(createChange);
  const outer = useMemo(() => partOf(fibre.myelin, fibre.outerLayer), [fibre]);
  const materials = useMemo(() => {
    const made = createFibreMaterials(lights, sheathLights, palette);
    for (const material of [made.depth, made.cell, made.halo]) addChange(material, change);
    for (const material of [made.myelin, made.myelinHalo]) addChange(material, change, true);
    return made;
  }, [palette, lights, sheathLights, change]);
  useEffect(() => () => outer.dispose(), [outer]);
  useEffect(() => () => Object.values(materials).forEach((material) => material.dispose()), [materials]);

  useMoment((time) => {
    const { at, tail, strength } = simulation.signal(id);
    const level = levelOf(id, time);
    lights.levels.value.fill(level);
    sheathLights.levels.value.fill(level * SHEATH_LIGHT.level);
    lights.signals.value[0]!.set(at, tail, strength, 0);
    sheathLights.signals.value[0]!.set(at, tail, strength * SHEATH_LIGHT.signal, 0);
    if (id === 'yours') setChange(change, simulation.girth(), simulation.presence());
  });

  return (
    <>
      <mesh geometry={fibre.axon} material={materials.depth} renderOrder={2} />
      <mesh geometry={fibre.axon} material={materials.cell} renderOrder={3} />
      <mesh geometry={fibre.axon} material={materials.halo} renderOrder={4} />
      <mesh geometry={fibre.myelin} material={materials.myelin} renderOrder={6} />
      <mesh geometry={outer} material={materials.myelinHalo} renderOrder={7} />
    </>
  );
}

/** Returns a place as plain numbers. */
const spot = ({ x, y, z }: { x: number; y: number; z: number }): Spot => [x, y, z];

/** Draws the light at the nodes that fire, in the terminals that a signal has reached, and at the front of each signal. */
function Glows({ fibres, simulation, palette }: { fibres: Record<FibreId, Fibre>; simulation: Conduction; palette: StagePalette }) {
  const spots = useMemo(
    () =>
      FIBRES.flatMap((id) => [
        ...Array.from({ length: PIECES + 1 }, (_, node) => ({ id, node, at: spot(fibres[id].axonAt(alongOf(node))) })),
        ...fibres[id].bulbs.map((bulb) => ({ id, node: undefined, at: spot(bulb) })),
      ]),
    [fibres],
  );
  /** Sets all lights for a moment. */
  const shine = (sprites: Sprite[], time: number) =>
    sprites.forEach((sprite, index) => {
      sprite.color = palette.signal;
      const place = spots[index];
      if (place) {
        sprite.at = place.at;
        sprite.size = place.node === undefined ? 0.62 : 1.05;
        const age = place.node === undefined ? 0 : simulation.sinceNode(place.id, place.node, time);
        // On a bare stretch the node is no special place any more, so its light is weaker.
        sprite.strength = place.node === undefined ? simulation.goal(place.id, time) * 0.7 : ramp(age, 0, 0.12) * (1 - ramp(age, 0.18, 0.6)) * 0.5;
        return;
      }
      const id = FIBRES[index - spots.length]!;
      const { at, strength } = simulation.signal(id);
      const end = fibres[id].reach.axon;
      sprite.at = spot(fibres[id].axonAt(Math.min(at, end)));
      sprite.size = 0.95;
      sprite.strength = strength * 0.34 * (1 - ramp(at, end - 0.4, end));
    });
  return <Sprites count={spots.length + FIBRES.length} palette={palette} update={shine} core={0.22} hideable={false} order={9} />;
}

type LabelId = 'reference' | 'yours' | 'arrivedReference' | 'arrivedYours' | 'lost';
const SIDES: Record<LabelId, 'above' | 'below'> = { reference: 'above', yours: 'below', arrivedReference: 'above', arrivedYours: 'below', lost: 'below' };
/** With the axons running downwards, the names stand at the top and what happens at the end below. */
const NARROW_SIDES: Record<LabelId, 'above' | 'below'> = { reference: 'above', yours: 'above', arrivedReference: 'below', arrivedYours: 'below', lost: 'below' };
const IDS = Object.keys(SIDES) as LabelId[];

/** Returns true only when the compact layout is portrait (e.g. phone upright), not landscape (e.g. 740×360). */
export function isVerticalFrame(compact: boolean, width: number, height: number): boolean {
  return compact && height > width * 1.05;
}

/** Renders the picture. */
export default function ConductionStage({ clock, compact, onReady, simulation }: StageProps<Conduction>) {
  const { pick } = useI18n();
  const palette = useStagePalette();
  const [vertical, setVertical] = useState(() =>
    typeof window === 'undefined' ? compact : isVerticalFrame(compact, window.innerWidth, window.innerHeight),
  );
  useEffect(() => {
    const update = () => setVertical(isVerticalFrame(compact, window.innerWidth, window.innerHeight));
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [compact]);
  const fibres = fibreShapes(compact ? 'light' : 'full');
  const script = useMemo<StageScript>(() => {
    /** Returns the spot of a label before the picture is turned. */
    const find = (id: LabelId, time: number): Spot => {
      const axon = id === 'reference' || id === 'arrivedReference' ? fibres.reference : fibres.yours;
      if (id === 'lost') return spot(axon.axonAt(alongOf(simulation.lost(time).at)));
      if (id === 'arrivedReference' || id === 'arrivedYours') return spot(axon.axonAt(axon.reach.axon - 0.04));
      const way = alongOf(vertical ? 0.35 : 0.5);
      return spot(axon.axonAt(way).addScaledVector(around(axon.axonAt, way).front, RADIUS * 0.8));
    };
    return {
      camera: createStill(SHOTS[vertical ? 'compact' : 'wide']),
      anchors: {},
      locate: (id, time) => {
        const [x, y, z] = find(id as LabelId, time);
        return vertical ? [y, -x, z] : [x, y, z];
      },
      labelStrength: (id, time) => {
        if (id === 'lost') return simulation.lost(time).strength;
        if (id === 'arrivedReference') return simulation.goal('reference', time);
        if (id === 'arrivedYours') return simulation.goal('yours', time);
        return ramp(time, 0.6, 1.2);
      },
    };
  }, [fibres, simulation, vertical]);
  const labels = useMemo(() => {
    const { arrived, ...words } = removeMyelin.labels;
    return IDS.map((id) => ({ id, side: (vertical ? NARROW_SIDES : SIDES)[id], text: pick(id === 'arrivedReference' || id === 'arrivedYours' ? arrived : words[id]) }));
  }, [pick, vertical]);
  return (
    <Stage3D
      clock={clock}
      script={script}
      labels={labels}
      name={pick(removeMyelin.title)}
      description={pick(removeMyelin.description)}
      light={compact}
      onReady={onReady}
    >
      <Backdrop palette={palette} farNeurons={FAR_NEURONS} dust={compact ? 60 : 150} {...DUST} />
      <group key={`${vertical ? 'down' : 'across'}-${compact ? 'light' : 'full'}`} rotation={[0, 0, vertical ? TURN : 0]}>
        {FIBRES.map((id) => (
          <AxonGlass key={id} id={id} fibre={fibres[id]} simulation={simulation} palette={palette} />
        ))}
        <Glows fibres={fibres} simulation={simulation} palette={palette} />
      </group>
    </Stage3D>
  );
}
