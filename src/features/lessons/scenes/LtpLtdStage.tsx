/**
 * Draws the scene "Stronger or weaker synapses" in 3D: a synapse cut open, receptors that come to the membrane of the
 * spine and leave it in small bubbles, ions with their symbols, and a chart of the responses. Loaded on demand, because
 * it brings Three.js along. What happens when is in ltpLtdStage.ts, the shapes are in ltpLtdShapes.ts.
 */
import { useThree } from '@react-three/fiber';
import { useEffect, useMemo, useState } from 'react';
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, Matrix4, type Color, type ShaderMaterial } from 'three';
import { ltpLtd } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { mix, scatter } from '../drawing/motion.ts';
import { Backdrop, type FarNeuron } from '../stage3d/Backdrop.tsx';
import { Beads, PLAIN, SYMBOL, type Bead } from '../stage3d/Beads.tsx';
import { FIELD_OF_VIEW } from '../stage3d/cameraPath.ts';
import { createBall } from '../stage3d/glassShapes.ts';
import { createDepthMaterial, createGlass, createGround, createHalo, createLights, setLights } from '../stage3d/glowMaterials.ts';
import { createCutMaterial, MembraneCut, type CutPoint } from '../stage3d/membraneCut.ts';
import { useMoment } from '../stage3d/moment.ts';
import { read, useStagePalette, type StagePalette } from '../stage3d/palette.ts';
import { Sprites, type Sprite } from '../stage3d/Sprites.tsx';
import { Stage3D, type StageScript } from '../stage3d/Stage3D.tsx';
import {
  AMPA_AT, AMPA_ROOM, between, DOCKS, ltpLtdShapes, NMDA_AT, NMDA_ROOM, senderFace, spineFace, VESICLE, type LtpLtdShapes,
} from './ltpLtdShapes.ts';
import {
  ampaLevel, bulbCharge, calciumAt, cameraAt, carrierAt, chargeAt, createLocator, createMote, createPocket, dockAt, impulsesAt, insideVesicle,
  LABEL_IDS, labelStrength, levels, LOAD, magnesiumAt, MOLECULE, moleculeAt, MOLECULES, openness, reserveAt, responsesAt, revealAt, SIDES, SLOTS,
  sodiumAt, SODIUM_IONS, storedAt, subunitAt, SUBUNITS, TRICKLE, trickleAt, veilAt, type LabelId, type Mote, type Pocket, type ReceptorKind,
} from './ltpLtdStage.ts';
import { CALCIUM_ENTRIES } from './plasticityModel.ts';
import { ResponsePanel } from './ResponsePanel.tsx';
import type { Drawing3DProps } from './types.ts';

/** Neurons out of focus behind the scene. */
const FAR_NEURONS: readonly FarNeuron[] = [
  { at: [-12, 7, -20], turn: 0.4, size: 1.1 },
  { at: [11, -7, -19], turn: 2.7, size: 1 },
  { at: [-5, -10, -22], turn: 0.2, size: 1.1 },
  { at: [9, 9, -26], turn: 3.5, size: 1.2 },
];
const DUST = { centre: [0.5, 0, -4], room: [12, 7, 6] } as const;
/** Molecules shown inside each waiting vesicle. */
const STORED = 6;
/** Rings and corners of the glass of a bubble in the membrane. */
const POCKET = { rings: 14, sides: 22 } as const;
/** Points along a stretch of the cut membrane, and along one side of a bubble. */
const PIECE = 14;
const ARC = 30;
/** The AMPA receptors that move, each in a bubble of its own. */
const MOVING = [2, 3, 4, 5] as const;

/** The colours of this scene. */
interface ScenePalette extends StagePalette {
  calcium: Color;
  sodium: Color;
  magnesium: Color;
  receptor: Color;
}

/** Returns the colours for the current theme. */
function useScenePalette(): ScenePalette {
  const palette = useStagePalette();
  return useMemo(
    () => ({
      ...palette,
      calcium: read('--scene-calcium'),
      sodium: read('--scene-sodium'),
      magnesium: read('--scene-magnesium'),
      // The same colour as the receptors of the scene "Crossing a synapse".
      receptor: read('--scene-target-edge').lerp(palette.primary, 0.25),
    }),
    [palette],
  );
}

/** Zones of brightness. The glass takes zones above 4 for myelin, so things that always shine alike share one. */
const pairOf = (site: number) => Math.floor(site / 2);
const ampaZone = (index: number) => Math.max(0, index - 1);

/** Frees things of the graphics card once they are no longer used. */
function useDisposal(things: Readonly<Record<string, { dispose: () => void }>>) {
  useEffect(() => () => Object.values(things).forEach((thing) => thing.dispose()), [things]);
}

interface PartProps {
  shapes: LtpLtdShapes;
  palette: ScenePalette;
}

/** Reused for every picture, so that none creates new objects. */
const matrix = new Matrix4();
const mote = createMote();
const pocket = createPocket();

/* ---------------------------------------------------------------- cells */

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

/** Lays points along the wall of a bubble between two angles from its deepest point. `inward` is 1 to the right, -1 to the left. */
function layArc(points: CutPoint[], { x, y, radius, mouth }: Pocket, from: number, to: number, inward: 1 | -1, face: (y: number) => number) {
  points.forEach((point, index) => {
    const angle = mix(from, to, index / (points.length - 1));
    point.y = y + Math.sin(angle) * radius;
    // The membrane is curved, and an open bubble follows it.
    point.x = x + inward * Math.cos(angle) * radius + (mouth > 0 ? face(point.y) - face(y) : 0);
    point.reach = angle * radius;
    point.along = point.x;
  });
  return points;
}

/** The cut membranes of both cells, with points to lay them out anew for every picture. */
class Cuts {
  readonly sender: MembraneCut;
  readonly spine: MembraneCut;
  private readonly piece = createPoints(PIECE);
  private readonly arc = createPoints(ARC);
  private readonly docks = DOCKS.map(createPocket);
  private readonly carriers = MOVING.map(createPocket);

  constructor(shapes: LtpLtdShapes) {
    this.sender = new MembraneCut([...Array<number>(DOCKS.length + 1).fill(PIECE), ...DOCKS.map(() => ARC), ...shapes.senderCut.map(({ length }) => length)]);
    shapes.senderCut.forEach((points, index) => this.sender.set(DOCKS.length * 2 + 1 + index, points));
    const pieces = AMPA_AT.length + NMDA_AT.length + 1;
    this.spine = new MembraneCut([...Array<number>(pieces).fill(PIECE), ...Array<number>(MOVING.length * 2).fill(ARC), ...shapes.spineCut.map(({ length }) => length)]);
    shapes.spineCut.forEach((points, index) => this.spine.set(pieces + MOVING.length * 2 + index, points));
  }

  /** Lays both membranes for a moment. */
  apply(time: number) {
    DOCKS.forEach((_, site) => dockAt(site, time, this.docks[site]!));
    const openings = between(this.docks.map(({ y, mouth }) => [y, mouth] as const));
    openings.forEach((span, index) => this.sender.set(index, layPiece(this.piece, span, senderFace)));
    this.docks.forEach((dock, site) => this.sender.set(openings.length + site, layArc(this.arc, dock, -dock.spread, dock.spread, -1, senderFace)));
    this.sender.upload();

    MOVING.forEach((index, item) => carrierAt(index, time, this.carriers[item]!));
    const faces = between([
      ...NMDA_AT.map((y) => [y, NMDA_ROOM] as const),
      ...[AMPA_AT[0], AMPA_AT[1]].map((y) => [y, AMPA_ROOM] as const),
      ...MOVING.map((index, item) => [AMPA_AT[index], this.carriers[item]!.mouth] as const),
    ]);
    faces.forEach((span, index) => this.spine.set(index, layPiece(this.piece, span, spineFace)));
    this.carriers.forEach((carrier, item) => {
      // The receptor in the deepest point interrupts the wall.
      const hole = Math.min(carrier.spread, (AMPA_ROOM * carrier.scale) / Math.max(carrier.radius, 1e-3));
      this.spine.set(faces.length + item * 2, layArc(this.arc, carrier, hole, carrier.spread, 1, spineFace));
      this.spine.set(faces.length + item * 2 + 1, layArc(this.arc, carrier, -carrier.spread, -hole, 1, spineFace));
    });
    this.spine.upload();
  }

  dispose() {
    this.sender.geometry.dispose();
    this.spine.geometry.dispose();
  }
}

/** Draws the two cells: the far wall, a front that can clear away, a soft halo, and the cut membrane. */
function Cells({ shapes, palette }: PartProps) {
  const [sender] = useState(createLights);
  const [spine] = useState(createLights);
  // The fronts have lights of their own: a signal fades there together with the glass, so that it never veils an ion.
  const [senderFront] = useState(createLights);
  const [spineFront] = useState(createLights);

  const materials = useMemo(() => {
    const { body, rim, primary, secondary, glowing } = palette;
    const blue = { body: body.clone().lerp(primary, 0.22), rim: rim.clone().lerp(primary, 0.35), tint: secondary };
    const violet = { body: body.clone().lerp(secondary, 0.35), rim: rim.clone().lerp(secondary, 0.45), tint: primary.clone().lerp(secondary, 0.35) };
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
      spineWall: wall(createGlass(spine, palette, { ...violet, density: density * 0.8, gloss: 0 })),
      spineFront: createGlass(spineFront, palette, { ...violet, density: density * 0.55, gloss: 0.7 }),
      spineHalo: createHalo(spine, palette, { color: secondary, swell: 0.42, strength: glowing ? 0.1 : 0.06 }),
      spineCut: createCutMaterial(spine, palette, { head: glowing ? rim.clone().lerp(secondary, 0.4) : secondary.clone().lerp(rim, 0.4), tail: glowing ? secondary : body }),
    };
  }, [palette, sender, spine, senderFront, spineFront]);
  useDisposal(materials);
  const cuts = useMemo(() => new Cuts(shapes), [shapes]);
  useEffect(() => () => cuts.dispose(), [cuts]);

  useMoment((time) => {
    const clear = mix(1, 0.1, openness(time));
    const edge = mix(0.35, 1, openness(time));
    const reveal = revealAt(time);
    for (const [back, front, level, signals] of [
      [sender, senderFront, levels.sender(time), impulsesAt(time)],
      [spine, spineFront, levels.spine(time), responsesAt(time)],
    ] as const) {
      const cell = { levels: [level * 0.5, level, level * clear, 0, 0, Math.min(1, level * 0.95) * edge], reveal };
      setLights(back, { ...cell, signals });
      setLights(front, { ...cell, signals: signals.map((signal) => ({ ...signal, strength: signal.strength * clear })) });
    }
    cuts.apply(time);
  });

  return (
    <>
      <mesh geometry={shapes.sender} material={materials.senderWall} renderOrder={0} />
      <mesh geometry={shapes.spine} material={materials.spineWall} renderOrder={0} />
      <mesh geometry={cuts.spine.geometry} material={materials.spineCut} renderOrder={2} frustumCulled={false} />
      <mesh geometry={cuts.sender.geometry} material={materials.senderCut} renderOrder={2} frustumCulled={false} />
      <mesh geometry={shapes.sender} material={materials.senderFront} renderOrder={9} />
      <mesh geometry={shapes.spine} material={materials.spineFront} renderOrder={9} />
      <mesh geometry={shapes.sender} material={materials.senderHalo} renderOrder={10} />
      <mesh geometry={shapes.spine} material={materials.spineHalo} renderOrder={10} />
    </>
  );
}

/* ---------------------------------------------------------------- vesicles and bubbles */

/** The glass of a row of bubbles: balls that turn into flat caps while they melt into a membrane. */
class Bubbles {
  readonly geometry = new BufferGeometry();
  private readonly position: BufferAttribute;
  private readonly normal: BufferAttribute;
  private readonly count: number;
  private readonly inward: 1 | -1;

  /** `inward` tells where the cell lies: 1 to the right of its membrane, -1 to the left. `zoneOf` gives each bubble its brightness, 0 to 4. */
  constructor(count: number, inward: 1 | -1, zoneOf: (site: number) => number) {
    this.count = count;
    this.inward = inward;
    const { rings, sides } = POCKET;
    const each = (rings + 1) * (sides + 1);
    const index: number[] = [];
    for (let site = 0; site < count; site += 1) {
      for (let ring = 0; ring < rings; ring += 1) {
        for (let side = 0; side < sides; side += 1) {
          const item = site * each + ring * (sides + 1) + side;
          const [a, b] = inward < 0 ? [item + sides + 1, item + 1] : [item + 1, item + sides + 1];
          index.push(item, a, b, item + sides + 2, b, a);
        }
      }
    }
    const total = each * count;
    this.position = new BufferAttribute(new Float32Array(total * 3), 3).setUsage(DynamicDrawUsage);
    this.normal = new BufferAttribute(new Float32Array(total * 3), 3).setUsage(DynamicDrawUsage);
    this.geometry.setAttribute('position', this.position);
    this.geometry.setAttribute('normal', this.normal);
    this.geometry.setAttribute('aura', this.normal);
    this.geometry.setAttribute('zone', new BufferAttribute(new Float32Array(total).map((_, item) => zoneOf(Math.floor(item / each))), 1));
    this.geometry.setAttribute('along', new BufferAttribute(new Float32Array(total), 1));
    this.geometry.setAttribute('lane', new BufferAttribute(new Float32Array(total), 1));
    this.geometry.setIndex(index);
  }

  /** Shapes all bubbles. `shape` works out the state of one. One that cannot be seen shrinks to a point. */
  apply(shape: (site: number) => Pocket) {
    const { rings, sides } = POCKET;
    let item = 0;
    for (let site = 0; site < this.count; site += 1) {
      const { x, y, radius, spread, strength } = shape(site);
      const size = strength > 0 ? radius : 0;
      for (let ring = 0; ring <= rings; ring += 1) {
        const angle = (ring / rings) * spread;
        for (let side = 0; side <= sides; side += 1) {
          const around = (side / sides) * Math.PI * 2;
          const [nx, ny, nz] = [this.inward * Math.cos(angle), Math.sin(angle) * Math.cos(around), Math.sin(angle) * Math.sin(around)];
          this.position.setXYZ(item, x + nx * size, y + ny * size, nz * size);
          this.normal.setXYZ(item, nx, ny, nz);
          item += 1;
        }
      }
    }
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

/** Draws the vesicles of the bulb, waiting and docked, and the bubbles that carry receptors in the spine. */
function Vesicles({ shapes, palette }: PartProps) {
  const [waiting] = useState(createLights);
  const [docked] = useState(createLights);
  const [carrying] = useState(createLights);
  const [docks] = useState(() => new Bubbles(DOCKS.length, -1, pairOf));
  const [carriers] = useState(() => new Bubbles(MOVING.length, 1, (item) => item));
  const materials = useMemo(() => {
    const { rim, secondary, transmitter, receptor, body, glowing } = palette;
    const look = { body: body.clone().lerp(transmitter, 0.35), rim: glowing ? rim : rim.clone().lerp(secondary, 0.4), tint: secondary, density: glowing ? 0.2 : 0.3 };
    return {
      waiting: createGlass(waiting, palette, look),
      docked: createGlass(docked, palette, { ...look, density: look.density * 0.7 }),
      carrying: createGlass(carrying, palette, { body: body.clone().lerp(receptor, 0.5), rim: rim.clone().lerp(receptor, 0.35), tint: secondary, density: glowing ? 0.22 : 0.3 }),
    };
  }, [palette, waiting, docked, carrying]);
  useDisposal(materials);
  const copies = useMemo(() => new Copies(createBall(VESICLE, shapes.vesicle), shapes.reserve.length, 1), [shapes]);
  useEffect(() => () => copies.dispose(), [copies]);
  useEffect(
    () => () => {
      docks.geometry.dispose();
      carriers.geometry.dispose();
    },
    [docks, carriers],
  );

  useMoment((time) => {
    const level = levels.reserve(time);
    setLights(waiting, { levels: [level, level, 0, 0, 0, 0] });
    const bright = Math.min(1.1, levels.sender(time) + 0.15);
    setLights(docked, { levels: [...[0, 2, 4].map((site) => dockAt(site, time, pocket).strength * bright), 0, 0, 0] });
    docks.apply((site) => dockAt(site, time, pocket));
    setLights(carrying, { levels: [...MOVING.map((index) => carrierAt(index, time, pocket).strength * 1.25), 0, 0] });
    carriers.apply((item) => carrierAt(MOVING[item]!, time, pocket));
    copies.apply((index, place) => {
      const { x, y, z } = reserveAt(shapes.reserve[index]!, index, time, mote);
      place.makeTranslation(x, y, z);
    });
  });
  return (
    <>
      <primitive object={copies.mesh} material={materials.waiting} />
      <mesh geometry={docks.geometry} material={materials.docked} renderOrder={3} frustumCulled={false} />
      <mesh geometry={carriers.geometry} material={materials.carrying} renderOrder={7} frustumCulled={false} />
    </>
  );
}

/* ---------------------------------------------------------------- molecules and ions */

/** Radius of an ion in pixels on small screens, so that its symbol can be read, and its limits in scene units. */
const ION = { pixels: 17, least: 0.25, most: 0.34 } as const;

/** Hands a mote over to a ball. */
function show(bead: Bead, { x, y, z, strength }: Mote, radius: number, color: Color, symbol: number = PLAIN) {
  bead.x = x;
  bead.y = y;
  bead.z = z;
  bead.radius = radius;
  bead.color = color;
  bead.strength = strength;
  bead.symbol = symbol;
}

/** Draws all molecules and ions. Mg²⁺ has a group of its own, because it sits in front of the receptors that it plugs. */
function Particles({ shapes, palette }: PartProps) {
  const { size, camera } = useThree();
  const inReserve = shapes.reserve.length * STORED;
  const docked = DOCKS.length * LOAD;
  const released = SLOTS * MOLECULES;

  /** Returns the radius of an ion. On a small picture ions are drawn larger, or nobody could read what they are. */
  const ionRadius = () => {
    const perPixel = (2 * Math.tan((FIELD_OF_VIEW * Math.PI) / 360) * camera.position.length()) / size.height;
    return Math.min(ION.most, Math.max(ION.least, ION.pixels * perPixel));
  };
  const update = (beads: Bead[], time: number) => {
    let next = 0;
    const { transmitter, sodium, calcium } = palette;
    const quiet = Math.min(1, levels.reserve(time)) * 0.85;
    for (let index = 0; index < inReserve; index += 1) {
      const vesicle = Math.floor(index / STORED);
      reserveAt(shapes.reserve[vesicle]!, vesicle, time, mote);
      // Each vesicle holds its molecules turned a little differently.
      const [x, y, z] = insideVesicle(index % STORED, STORED);
      const roll = scatter(vesicle + 400) * Math.PI * 2 + time * 0.12 * (vesicle % 2 === 0 ? 1 : -1);
      mote.x += x * Math.cos(roll) - y * Math.sin(roll);
      mote.y += x * Math.sin(roll) + y * Math.cos(roll);
      mote.z += z;
      mote.strength = quiet;
      show(beads[next++]!, mote, MOLECULE * 0.92, transmitter);
    }
    for (let index = 0; index < docked; index += 1) show(beads[next++]!, storedAt(Math.floor(index / LOAD), index % LOAD, time, mote), MOLECULE, transmitter);
    for (let index = 0; index < released; index += 1) show(beads[next++]!, moleculeAt(Math.floor(index / MOLECULES), index % MOLECULES, time, mote), MOLECULE, transmitter);
    for (let index = 0; index < TRICKLE; index += 1) show(beads[next++]!, trickleAt(index, time, mote), 0.1, sodium);
    const radius = ionRadius();
    for (let index = 0; index < SODIUM_IONS; index += 1) show(beads[next++]!, sodiumAt(index, time, mote), radius, sodium, SYMBOL.sodium);
    for (let ion = 0; ion < CALCIUM_ENTRIES.length; ion += 1) show(beads[next++]!, calciumAt(ion, time, mote), radius, calcium, SYMBOL.calcium);
  };
  const updatePlugs = (beads: Bead[], time: number) => {
    for (const door of NMDA_AT.keys()) show(beads[door]!, magnesiumAt(door, time, mote), ionRadius(), palette.magnesium, SYMBOL.magnesium);
  };
  return (
    <>
      <Beads count={inReserve + docked + released + TRICKLE + SODIUM_IONS + CALCIUM_ENTRIES.length} palette={palette} update={update} order={4} />
      <Beads count={NMDA_AT.length} palette={palette} update={updatePlugs} order={8} />
    </>
  );
}

/* ---------------------------------------------------------------- receptors */

/** Draws all receptors of one kind. Each has a brightness of its own. */
function Receptors({ kind, shapes, palette, color }: PartProps & { kind: ReceptorKind; color: Color }) {
  const [lights] = useState(createLights);
  const count = (kind === 'ampa' ? AMPA_AT : NMDA_AT).length * SUBUNITS;
  // The same subunits are drawn twice: first only their depth, then their nearest surface.
  const { depth, glass } = useMemo(() => {
    const geometry = shapes.subunit.clone();
    const points = geometry.getAttribute('position').count;
    geometry.setAttribute('aura', geometry.getAttribute('normal'));
    for (const name of ['along', 'lane']) geometry.setAttribute(name, new BufferAttribute(new Float32Array(points), 1));
    geometry.setAttribute('zone', new InstancedBufferAttribute(new Float32Array(count).map((_, index) => (kind === 'ampa' ? ampaZone(Math.floor(index / SUBUNITS)) : 0)), 1));
    return { depth: new Copies(geometry, count, 5), glass: new Copies(geometry, count, 6) };
  }, [shapes, kind, count]);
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
    setLights(lights, { levels: kind === 'ampa' ? [...[0, 2, 3, 4, 5].map((index) => ampaLevel(index, time)), 0] : Array<number>(6).fill(levels.nmda(time)) });
    for (const copies of [depth, glass]) copies.apply((index, place) => subunitAt(kind, Math.floor(index / SUBUNITS), index % SUBUNITS, time, place));
  });
  return (
    <>
      <primitive object={depth.mesh} material={materials.depth} />
      <primitive object={glass.mesh} material={materials.glass} />
    </>
  );
}

/* ---------------------------------------------------------------- light and veil */

/** Draws the warm light inside the two cells. It is only soft: a bright middle would look like a thing of its own. */
function Glows({ palette }: { palette: ScenePalette }) {
  const update = ([bulb, face, spine, heart]: Sprite[], time: number) => {
    const [sent, received] = [bulbCharge(time), chargeAt(time)];
    Object.assign(bulb!, { at: [-3, 0, 0], size: 3.8, color: palette.signal, strength: sent * 0.22 });
    Object.assign(face!, { at: [-1.7, 0, 0], size: 2.8, color: palette.signal, strength: sent * 0.16 });
    Object.assign(spine!, { at: [2.1, 0, -0.4], size: 4, color: palette.signal, strength: received * 0.42 });
    Object.assign(heart!, { at: [1.6, 0, -0.4], size: 2.6, color: palette.signal, strength: received * 0.22 });
  };
  return <Sprites count={4} palette={palette} update={update} core={0.001} hideable={false} order={-1} />;
}

/** Creates the ground once more, as a cover for the whole picture, and a function that sets how much it covers. */
function createVeil(palette: StagePalette) {
  const material = createGround(palette);
  const solid = 'gl_FragColor = vec4(color + noise / 180.0, 1.0);';
  if (!material.fragmentShader.includes(solid)) throw new Error('The shader of the ground has changed');
  material.fragmentShader = `uniform float cover;\n${material.fragmentShader.replace(solid, solid.replace('1.0);', 'cover);'))}`;
  const cover = { value: 0 };
  material.uniforms.cover = cover;
  material.transparent = true;
  return {
    material,
    set: (share: number) => {
      cover.value = share;
      // Most of the time there is nothing to cover, and nothing to draw.
      material.visible = share > 0;
    },
  };
}

/** Covers the picture with its own ground while the scene changes to another synapse. */
function Veil({ palette }: { palette: ScenePalette }) {
  const veil = useMemo(() => createVeil(palette), [palette]);
  useEffect(() => () => veil.material.dispose(), [veil]);
  useMoment((time) => veil.set(veilAt(time)));
  return (
    <mesh material={veil.material} renderOrder={20} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
}

/** Renders the scene. */
export default function LtpLtdStage({ clock, compact, onReady }: Drawing3DProps) {
  const { pick } = useI18n();
  const palette = useScenePalette();
  const shapes = ltpLtdShapes(compact ? 'light' : 'full');
  const script = useMemo<StageScript>(
    () => ({
      camera: (time, aspect) => cameraAt(time, aspect, compact),
      anchors: {},
      locate: createLocator(shapes),
      labelStrength: (id, time) => labelStrength(id as LabelId, time),
    }),
    [shapes, compact],
  );
  const { labels: texts } = ltpLtd;
  const labels = useMemo(() => LABEL_IDS.map((id) => ({ id, side: SIDES[id], text: pick(texts[id]) })), [pick, texts]);
  const parts = { shapes, palette };
  return (
    <Stage3D
      clock={clock}
      script={script}
      labels={labels}
      name={pick(ltpLtd.title)}
      description={pick(ltpLtd.description)}
      light={compact}
      onReady={onReady}
      overlay={<ResponsePanel clock={clock} compact={compact} />}
    >
      <Backdrop palette={palette} farNeurons={FAR_NEURONS} dust={compact ? 60 : 150} {...DUST} />
      <Glows palette={palette} />
      <Cells {...parts} />
      <Vesicles key={`vesicles-${shapes.reserve.length}`} {...parts} />
      <Particles key={`particles-${shapes.reserve.length}`} {...parts} />
      <Receptors kind="ampa" {...parts} color={palette.receptor} />
      <Receptors kind="nmda" {...parts} color={palette.calcium} />
      <Veil palette={palette} />
    </Stage3D>
  );
}
