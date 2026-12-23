/**
 * Draws the scene "Crossing a synapse" in 3D: a glass bulb whose front clears away, vesicles that melt into its
 * membrane, molecules that cross the cleft, and the spine of the next neuron. Loaded on demand, because it brings
 * Three.js along. What happens when is in synapseStage.ts, the shapes are in synapseShapes.ts.
 */
import { useThree } from '@react-three/fiber';
import { useEffect, useMemo, useState } from 'react';
import { BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, InstancedMesh, Matrix4, type ShaderMaterial } from 'three';
import { synapse } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { readToken } from '../../../styles/tokens.ts';
import { mix, scatter } from '../drawing/motion.ts';
import { Backdrop, type FarNeuron } from '../stage3d/Backdrop.tsx';
import { Beads, PLAIN, SYMBOL, type Bead } from '../stage3d/Beads.tsx';
import { FIELD_OF_VIEW } from '../stage3d/cameraPath.ts';
import { createBall } from '../stage3d/glassShapes.ts';
import { createDepthMaterial, createGlass, createHalo, createLights, setLights } from '../stage3d/glowMaterials.ts';
import { createCutMaterial, MembraneCut, type CutPoint } from '../stage3d/membraneCut.ts';
import { useMoment } from '../stage3d/moment.ts';
import { useStagePalette, type StagePalette } from '../stage3d/palette.ts';
import { Sprites, type Sprite } from '../stage3d/Sprites.tsx';
import { Stage3D, type StageScript } from '../stage3d/Stage3D.tsx';
import {
  ASTROCYTE, between, RECEIVER_GAPS, receiverFace, RELEASE_SITES, SENDER_GAPS, senderFace, synapseShapes, VESICLE, type SynapseShapes,
} from './synapseShapes.ts';
import {
  calciumAt, cameraAt, createLocator, impulseAt, insideVesicle, labelStrength, levels, LOAD, MOLECULE, moleculeAt, openingOf, openness,
  pocketAt, PROTEINS, receiverCharge, reserveAt, responseAt, revealAt, senderCharge, SIDES, sodiumAt, subunitAt, SUBUNITS,
  type LabelId, type Mote, type Pocket, type ProteinKind,
} from './synapseStage.ts';
import type { Drawing3DProps } from './types.ts';

/** Neurons out of focus behind the scene. */
const FAR_NEURONS: readonly FarNeuron[] = [
  { at: [-13, 6, -20], turn: 0.5, size: 1.1 },
  { at: [12, -6, -19], turn: 2.6, size: 1 },
  { at: [-6, -9, -22], turn: 0.3, size: 1.1 },
  { at: [10, 9, -26], turn: 3.6, size: 1.2 },
];
const DUST = { centre: [0, 0.5, -4], room: [13, 7, 6] } as const;
/** Molecules shown inside each waiting vesicle. */
const STORED = 6;
/** Rings and corners of the glass of a docked vesicle. */
const POCKET = { rings: 14, sides: 22 } as const;
/** Points along each moving piece of the cut membrane. */
const PIECE = 16;
const ARC = 52;

/** Colours of this scene that not every stage needs. */
interface Tones {
  calcium: Color;
  sodium: Color;
  glia: Color;
  receptor: Color;
}

/** Reads a colour token the way the materials calculate, see palette.ts. */
const tone = (name: `--${string}`) => new Color(readToken(name) || '#808080').convertLinearToSRGB();

/** Returns the extra colours. They change together with the palette. */
function readTones(palette: StagePalette): Tones {
  return {
    calcium: tone('--scene-calcium'),
    sodium: tone('--scene-sodium'),
    glia: tone('--scene-glia-edge'),
    receptor: tone('--scene-target-edge').lerp(palette.primary, 0.25),
  };
}

/** Frees things of the graphics card once they are no longer used. */
function useDisposal(things: Readonly<Record<string, { dispose: () => void }>>) {
  useEffect(() => () => Object.values(things).forEach((thing) => thing.dispose()), [things]);
}

interface PartProps {
  shapes: SynapseShapes;
  palette: StagePalette;
  tones: Tones;
}

/** Draws one of the two cells: the far wall, a front that can clear away, a soft halo, and the cut membrane. */
function Cells({ shapes, palette, tones }: PartProps) {
  const [sender] = useState(createLights);
  const [receiver] = useState(createLights);
  // The fronts have lights of their own: a signal fades there together with the glass, so that it never veils an ion.
  const [senderFront] = useState(createLights);
  const [receiverFront] = useState(createLights);
  const [glia] = useState(createLights);

  const materials = useMemo(() => {
    const { body, rim, primary, secondary, glowing } = palette;
    const blue = { body: body.clone().lerp(primary, 0.22), rim: rim.clone().lerp(primary, 0.35), tint: secondary };
    const violet = { body: body.clone().lerp(secondary, 0.35), rim: rim.clone().lerp(secondary, 0.45), tint: primary.clone().lerp(secondary, 0.35) };
    const warm = { body: body.clone().lerp(tones.glia, 0.7), rim: rim.clone().lerp(tones.glia, 0.9), tint: tones.glia.clone().lerp(secondary, 0.25) };
    /** Creates the glass of the far wall, whose inner side faces the viewer. */
    const wall = (material: ShaderMaterial) => {
      material.side = 1;
      return material;
    };
    const density = glowing ? 0.3 : 0.42;
    return {
      senderWall: wall(createGlass(sender, palette, { ...blue, density: density * 0.8, gloss: 0 })),
      senderFront: createGlass(senderFront, palette, { ...blue, density: density * 0.55, gloss: 0.7 }),
      senderHalo: createHalo(sender, palette, { color: primary, swell: 0.42, strength: glowing ? 0.1 : 0.06 }),
      senderCut: createCutMaterial(sender, palette, { head: glowing ? rim.clone().lerp(primary, 0.25) : rim.clone(), tail: glowing ? primary : body }),
      receiverWall: wall(createGlass(receiver, palette, { ...violet, density: density * 0.8, gloss: 0 })),
      receiverFront: createGlass(receiverFront, palette, { ...violet, density: density * 0.55, gloss: 0.7 }),
      receiverHalo: createHalo(receiver, palette, { color: secondary, swell: 0.42, strength: glowing ? 0.1 : 0.06 }),
      receiverCut: createCutMaterial(receiver, palette, { head: glowing ? rim.clone().lerp(secondary, 0.4) : secondary.clone().lerp(rim, 0.4), tail: glowing ? secondary : body }),
      depth: createDepthMaterial(),
      glia: createGlass(glia, palette, { ...warm, density: glowing ? 0.44 : 0.55 }),
      gliaHalo: createHalo(glia, palette, { color: tones.glia, swell: 0.34, strength: glowing ? 0.17 : 0.09 }),
      nucleus: createGlass(glia, palette, { body: warm.rim, rim: warm.rim, tint: secondary, density: glowing ? 0.55 : 0.9 }),
    };
  }, [palette, tones, sender, receiver, senderFront, receiverFront, glia]);
  useDisposal(materials);

  const cuts = useMemo(() => {
    const pieces = SENDER_GAPS.length + RELEASE_SITES.length + 1;
    const senderCut = new MembraneCut([
      ...Array.from({ length: pieces }, () => PIECE),
      ...RELEASE_SITES.map(() => ARC),
      ...shapes.senderCut.map(({ length }) => length),
    ]);
    shapes.senderCut.forEach((points, index) => senderCut.set(pieces + RELEASE_SITES.length + index, points));
    const faces = between(RECEIVER_GAPS);
    const receiverCut = new MembraneCut([...faces.map(() => PIECE), ...shapes.receiverCut.map(({ length }) => length)]);
    const points = createPoints(PIECE);
    faces.forEach((span, index) => receiverCut.set(index, layPiece(points, span, receiverFace)));
    shapes.receiverCut.forEach((outline, index) => receiverCut.set(faces.length + index, outline));
    receiverCut.upload();
    const nucleus = createBall(0.34, [28, 20], [ASTROCYTE.at[0] + 0.05, ASTROCYTE.at[1], ASTROCYTE.at[2] + 0.1]);
    return { sender: senderCut, receiver: receiverCut, nucleus, piece: points, arc: createPoints(ARC) };
  }, [shapes]);
  useEffect(
    () => () => {
      cuts.sender.geometry.dispose();
      cuts.receiver.geometry.dispose();
      cuts.nucleus.dispose();
    },
    [cuts],
  );

  useMoment((time) => {
    const clear = mix(1, 0.1, openness(time));
    const [own, next, star] = [levels.sender(time), levels.receiver(time), levels.astrocyte(time)];
    const edge = mix(0.35, 1, openness(time));
    const reveal = revealAt(time);
    const [impulse, response] = [impulseAt(time), responseAt(time)];
    for (const [back, front, level, signals] of [[sender, senderFront, own, impulse], [receiver, receiverFront, next, response]] as const) {
      const cell = { levels: [level * 0.5, level, level * clear, 0, 0, Math.min(1, level * 0.95) * edge], reveal };
      setLights(back, { ...cell, signals });
      setLights(front, { ...cell, signals: signals.map((signal) => ({ ...signal, strength: signal.strength * clear })) });
    }
    setLights(glia, { levels: [star, star, 0, 0, 0, 0], reveal });
    cutSender(cuts.sender, time, cuts.piece, cuts.arc);
  });

  return (
    <>
      <mesh geometry={cuts.nucleus} material={materials.nucleus} renderOrder={-6} />
      <mesh geometry={shapes.astrocyte} material={materials.depth} renderOrder={-5} />
      <mesh geometry={shapes.astrocyte} material={materials.glia} renderOrder={-4} />
      <mesh geometry={shapes.astrocyte} material={materials.gliaHalo} renderOrder={-3} />
      <mesh geometry={shapes.sender} material={materials.senderWall} renderOrder={0} />
      <mesh geometry={shapes.receiver} material={materials.receiverWall} renderOrder={0} />
      <mesh geometry={cuts.receiver.geometry} material={materials.receiverCut} renderOrder={2} frustumCulled={false} />
      <mesh geometry={cuts.sender.geometry} material={materials.senderCut} renderOrder={2} frustumCulled={false} />
      <mesh geometry={shapes.sender} material={materials.senderFront} renderOrder={8} />
      <mesh geometry={shapes.receiver} material={materials.receiverFront} renderOrder={8} />
      <mesh geometry={shapes.sender} material={materials.senderHalo} renderOrder={9} />
      <mesh geometry={shapes.receiver} material={materials.receiverHalo} renderOrder={9} />
    </>
  );
}

/** Creates points for a strip of the cut membrane, to be filled in for every picture. */
const createPoints = (count: number): CutPoint[] => Array.from({ length: count }, () => ({ x: 0, y: 0, z: 0, reach: 0, along: 0 }));

/** Lays points along a stretch of a face. */
function layPiece(points: CutPoint[], [from, to]: readonly [number, number], face: (y: number) => number): CutPoint[] {
  points.forEach((point, index) => {
    point.y = mix(from, to, index / (points.length - 1));
    point.x = face(point.y);
    point.reach = point.y;
    point.along = point.x;
  });
  return points;
}

const pocket: Pocket = { x: 0, radius: 0, spread: 0, mouth: 0, depth: 0, strength: 0 };

/** Lays the membrane of the bulb for a moment: pieces of its face, and the vesicles that are melting into it. */
function cutSender(cut: MembraneCut, time: number, piece: CutPoint[], arc: CutPoint[]) {
  const mouths = RELEASE_SITES.map((y, site) => [y, pocketAt(site, time, pocket).mouth] as const);
  const spans = between([...SENDER_GAPS, ...mouths]);
  spans.forEach((span, index) => cut.set(index, layPiece(piece, span, senderFace)));
  RELEASE_SITES.forEach((home, site) => {
    const { x, radius, spread } = pocketAt(site, time, pocket);
    const face = senderFace(home);
    arc.forEach((point, index) => {
      const angle = mix(-spread, spread, index / (arc.length - 1));
      point.y = home + Math.sin(angle) * radius;
      point.x = x - Math.cos(angle) * radius + (mouths[site]![1] > 0 ? senderFace(point.y) - face : 0);
      point.reach = angle * radius;
      point.along = point.x;
    });
    cut.set(spans.length + site, arc);
  });
  cut.upload();
}

/** The glass of the docked vesicles: balls that turn into flat caps while they melt into the membrane. */
class Pockets {
  readonly geometry = new BufferGeometry();
  private readonly position: BufferAttribute;
  private readonly normal: BufferAttribute;
  private readonly zone: BufferAttribute;

  constructor() {
    const { rings, sides } = POCKET;
    const each = (rings + 1) * (sides + 1);
    const count = each * RELEASE_SITES.length;
    const index: number[] = [];
    for (let site = 0; site < RELEASE_SITES.length; site += 1) {
      for (let ring = 0; ring < rings; ring += 1) {
        for (let side = 0; side < sides; side += 1) {
          const item = site * each + ring * (sides + 1) + side;
          index.push(item, item + sides + 1, item + 1, item + 1, item + sides + 1, item + sides + 2);
        }
      }
    }
    this.position = new BufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage);
    this.normal = new BufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage);
    this.zone = new BufferAttribute(new Float32Array(count).map((_, item) => Math.floor(item / each)), 1);
    this.geometry.setAttribute('position', this.position);
    this.geometry.setAttribute('normal', this.normal);
    this.geometry.setAttribute('aura', this.normal);
    this.geometry.setAttribute('zone', this.zone);
    this.geometry.setAttribute('along', new BufferAttribute(new Float32Array(count), 1));
    this.geometry.setAttribute('lane', new BufferAttribute(new Float32Array(count), 1));
    this.geometry.setIndex(index);
  }

  /** Shapes all three for a moment. */
  apply(time: number) {
    const { rings, sides } = POCKET;
    let item = 0;
    RELEASE_SITES.forEach((home, site) => {
      const { x, radius, spread } = pocketAt(site, time, pocket);
      for (let ring = 0; ring <= rings; ring += 1) {
        const angle = (ring / rings) * spread;
        for (let side = 0; side <= sides; side += 1) {
          const around = (side / sides) * Math.PI * 2;
          const [nx, ny, nz] = [-Math.cos(angle), Math.sin(angle) * Math.cos(around), Math.sin(angle) * Math.sin(around)];
          this.position.setXYZ(item, x + nx * radius, home + ny * radius, nz * radius);
          this.normal.setXYZ(item, nx, ny, nz);
          item += 1;
        }
      }
    });
    this.position.needsUpdate = true;
    this.normal.needsUpdate = true;
  }
}

/** Copies of one shape that are placed anew for every picture. */
class Copies {
  readonly mesh: InstancedMesh;

  constructor(geometry: BufferGeometry, count: number, order: number) {
    this.mesh = new InstancedMesh(geometry, undefined, count);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = order;
  }

  /** Lets `where` fill in the place of every copy. */
  apply(where: (index: number, matrix: Matrix4) => void) {
    for (let index = 0; index < this.mesh.count; index += 1) {
      where(index, matrix);
      this.mesh.setMatrixAt(index, matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.dispose();
  }
}

/** Reused for every copy and every small thing, so that no picture creates new objects. */
const matrix = new Matrix4();
const mote: Mote = { x: 0, y: 0, z: 0, strength: 0 };

/** Draws the vesicles: those that wait, and the three at the membrane. */
function Vesicles({ shapes, palette }: Omit<PartProps, 'tones'>) {
  const [waiting] = useState(createLights);
  const [docked] = useState(createLights);
  const [pockets] = useState(() => new Pockets());
  const materials = useMemo(() => {
    const { rim, secondary, transmitter, body, glowing } = palette;
    const look = { body: body.clone().lerp(transmitter, 0.35), rim: glowing ? rim : rim.clone().lerp(secondary, 0.4), tint: secondary, density: glowing ? 0.2 : 0.3 };
    return { waiting: createGlass(waiting, palette, look), docked: createGlass(docked, palette, { ...look, density: look.density * 0.7 }) };
  }, [palette, waiting, docked]);
  useDisposal(materials);
  const copies = useMemo(() => new Copies(createBall(VESICLE, shapes.vesicle), shapes.reserve.length, 1), [shapes]);
  useEffect(() => () => copies.dispose(), [copies]);
  useEffect(() => () => pockets.geometry.dispose(), [pockets]);

  useMoment((time) => {
    const level = levels.reserve(time);
    setLights(waiting, { levels: [level, level, 0, 0, 0, 0] });
    const bright = Math.min(1.1, levels.sender(time) + 0.15);
    setLights(docked, { levels: [...RELEASE_SITES.map((_, site) => pocketAt(site, time, pocket).strength * bright), 0, 0, 0] });
    pockets.apply(time);
    copies.apply((index, place) => {
      const { x, y, z } = reserveAt(shapes.reserve[index]!, index, time, mote);
      place.makeTranslation(x, y, z);
    });
  });
  return (
    <>
      <primitive object={copies.mesh} material={materials.waiting} />
      <mesh geometry={pockets.geometry} material={materials.docked} renderOrder={3} frustumCulled={false} />
    </>
  );
}

/** Radius of an ion in pixels on small screens, so that its symbol can be read, and its limits in scene units. */
const ION = { pixels: 17, least: 0.21, most: 0.36 } as const;

/** Draws all molecules and ions: those stored in vesicles, the released ones, and the ions with their symbols on top. */
function Particles({ shapes, palette, tones }: PartProps) {
  const { size, camera } = useThree();
  const stored = shapes.reserve.length * STORED;
  const released = RELEASE_SITES.length * LOAD;

  const update = (beads: Bead[], time: number) => {
    const quiet = Math.min(1, levels.reserve(time)) * 0.85;
    /** Hands a mote over to a ball. */
    const show = (bead: Bead, radius: number, color: Color, strength: number, symbol: number = PLAIN) => {
      bead.x = mote.x;
      bead.y = mote.y;
      bead.z = mote.z;
      bead.radius = radius;
      bead.color = color;
      bead.strength = strength;
      bead.symbol = symbol;
    };
    for (let index = 0; index < stored; index += 1) {
      const vesicle = Math.floor(index / STORED);
      reserveAt(shapes.reserve[vesicle]!, vesicle, time, mote);
      // Each vesicle holds its molecules turned a little differently.
      const [x, y, z] = insideVesicle(index % STORED, STORED);
      const roll = scatter(vesicle + 400) * Math.PI * 2 + time * 0.12 * (vesicle % 2 === 0 ? 1 : -1);
      mote.x += x * Math.cos(roll) - y * Math.sin(roll);
      mote.y += x * Math.sin(roll) + y * Math.cos(roll);
      mote.z += z;
      show(beads[index]!, MOLECULE * 0.92, palette.transmitter, quiet);
    }
    for (let index = 0; index < released; index += 1) {
      moleculeAt(Math.floor(index / LOAD), index % LOAD, time, mote);
      show(beads[stored + index]!, MOLECULE, palette.transmitter, mote.strength);
    }
    // On a small picture ions are drawn larger, or nobody could read what they are.
    const perPixel = (2 * Math.tan((FIELD_OF_VIEW * Math.PI) / 360) * camera.position.length()) / size.height;
    const radius = Math.min(ION.most, Math.max(ION.least, ION.pixels * perPixel));
    for (let index = 0; index < 12; index += 1) {
      const calcium = index < 6;
      if (calcium) calciumAt(index, time, mote);
      else sodiumAt(index - 6, time, mote);
      show(beads[stored + released + index]!, radius, calcium ? tones.calcium : tones.sodium, mote.strength, calcium ? SYMBOL.calcium : SYMBOL.sodium);
    }
  };
  return <Beads count={stored + released + 12} palette={palette} update={update} order={4} />;
}

/** Draws all proteins of one kind. */
function Proteins({ kind, shapes, palette, color }: { kind: ProteinKind; shapes: SynapseShapes; palette: StagePalette; color: Color }) {
  const [lights] = useState(createLights);
  const count = PROTEINS[kind].at.length * SUBUNITS;
  // The same subunits are drawn twice: first only their depth, then their nearest surface.
  const { depth, glass } = useMemo(() => {
    const geometry = shapes.subunit.clone();
    const points = geometry.getAttribute('position').count;
    geometry.setAttribute('aura', geometry.getAttribute('normal'));
    for (const name of ['zone', 'along', 'lane']) geometry.setAttribute(name, new BufferAttribute(new Float32Array(points), 1));
    return { depth: new Copies(geometry, count, 5), glass: new Copies(geometry, count, 6) };
  }, [shapes, count]);
  useEffect(
    () => () => {
      depth.dispose();
      glass.dispose();
    },
    [depth, glass],
  );
  const materials = useMemo(() => {
    const { rim, glowing, signalCore } = palette;
    return {
      depth: createDepthMaterial(),
      glass: createGlass(lights, palette, { body: color, rim: glowing ? color.clone().lerp(signalCore, 0.45) : color.clone().lerp(rim, 0.3), tint: color, density: glowing ? 0.6 : 0.9 }),
    };
  }, [palette, lights, color]);
  useDisposal(materials);
  useMoment((time) => {
    const level = levels[kind](time);
    setLights(lights, { levels: [level, level, 0, 0, 0, 0] });
    for (const copies of [depth, glass]) {
      copies.apply((index, place) => {
        const protein = Math.floor(index / SUBUNITS);
        subunitAt(kind, protein, index % SUBUNITS, openingOf(kind, protein, time), place);
      });
    }
  });
  return (
    <>
      <primitive object={depth.mesh} material={materials.depth} />
      <primitive object={glass.mesh} material={materials.glass} />
    </>
  );
}

/** Draws the warm light inside the two cells. It is only soft: a bright middle would look like a thing of its own. */
function Glows({ palette }: { palette: StagePalette }) {
  const update = ([bulb, face, spine]: Sprite[], time: number) => {
    const [sent, received] = [senderCharge(time), receiverCharge(time)];
    Object.assign(bulb!, { at: [-3, 0, 0], size: 3.4, color: palette.signal, strength: sent * 0.3 });
    Object.assign(face!, { at: [-1.5, 0, 0], size: 2.4, color: palette.signal, strength: sent * 0.24 });
    Object.assign(spine!, { at: [2, 0, 0], size: 3, color: palette.signal, strength: received * 0.34 });
  };
  return <Sprites count={3} palette={palette} update={update} core={0.001} hideable={false} order={-1} />;
}

/** Renders the scene. */
export default function SynapseStage({ clock, compact, onReady }: Drawing3DProps) {
  const { pick } = useI18n();
  const palette = useStagePalette();
  const tones = useMemo(() => readTones(palette), [palette]);
  const shapes = synapseShapes(compact ? 'light' : 'full');
  const script = useMemo<StageScript>(
    () => ({
      camera: (time, aspect) => cameraAt(time, aspect, compact),
      anchors: {},
      locate: createLocator(shapes),
      labelStrength: (id, time) => labelStrength(id as LabelId, time),
    }),
    [shapes, compact],
  );
  const labels = useMemo(
    () => (Object.keys(SIDES) as LabelId[]).map((id) => ({ id, side: SIDES[id], text: pick(synapse.labels[id]) })),
    [pick],
  );
  const parts = { shapes, palette, tones };
  return (
    <Stage3D
      clock={clock}
      script={script}
      labels={labels}
      name={pick(synapse.title)}
      description={pick(synapse.description)}
      light={compact}
      onReady={onReady}
    >
      <Backdrop palette={palette} farNeurons={FAR_NEURONS} dust={compact ? 60 : 150} {...DUST} />
      <Cells {...parts} />
      <Vesicles key={`vesicles-${shapes.reserve.length}`} shapes={shapes} palette={palette} />
      <Particles key={`particles-${shapes.reserve.length}`} {...parts} />
      <Proteins kind="calciumChannel" shapes={shapes} palette={palette} color={tones.calcium} />
      <Proteins kind="receptor" shapes={shapes} palette={palette} color={tones.receptor} />
      <Proteins kind="reuptake" shapes={shapes} palette={palette} color={palette.primary} />
      <Glows palette={palette} />
    </Stage3D>
  );
}
