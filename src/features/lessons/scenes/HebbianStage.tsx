/**
 * Draws the scene about Hebb and STDP in 3D: neuron A and neuron B as living glass, and between them a large synapse that
 * becomes thicker or thinner, with a dashed line that keeps its first size. The graph stands in front. Loaded on demand,
 * because it brings Three.js along. What happens when is in hebbianStage.ts, the shapes are in hebbianShapes.ts.
 */
import { useThree } from '@react-three/fiber';
import { useEffect, useMemo, useState } from 'react';
import {
  BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, InstancedMesh, Matrix4, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, Vector3, type IUniform,
} from 'three';
import { hebbianStdp } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { mix, ramp, scatter } from '../drawing/motion.ts';
import { Backdrop, type FarNeuron } from '../stage3d/Backdrop.tsx';
import { Beads, PLAIN, type Bead } from '../stage3d/Beads.tsx';
import { createBall } from '../stage3d/glassShapes.ts';
import { createDepthMaterial, createGlass, createHalo, createLights, setLights, type TravellingSignal } from '../stage3d/glowMaterials.ts';
import { addGatherings, addGrowth, addVeil, createGatherings, createGrowth, setGathering, type Gatherings } from '../stage3d/hebbianGrowth.ts';
import { createCutMaterial, MembraneCut, type CutPoint } from '../stage3d/membraneCut.ts';
import { useMoment } from '../stage3d/moment.ts';
import { read, useStagePalette, type StagePalette } from '../stage3d/palette.ts';
import { Sprites, type Sprite } from '../stage3d/Sprites.tsx';
import { Stage3D, type StageScript } from '../stage3d/Stage3D.tsx';
import { SymbolBalls, type Symbol, type SymbolBall } from '../stage3d/SymbolBalls.tsx';
import { hebbianShapes, outerCut, RECEPTORS, RELEASE_SITES, STANDS, standMatrix, type HebbianShapes, type Side } from './hebbianShapes.ts';
import {
  cameraAt, createLocator, FIRST_SIZE, insideVesicle, LABEL_IDS, labelStrength, lessonPlay, LOAD, MOLECULE, NARROW_LABELS, revealAt, SIDES, SUBUNITS, TURN,
  type Docked, type Gathering, type HebbianPlay, type LabelId, type Mote,
} from './hebbianStage.ts';
import { FACE_EDGE, receiverFace, senderFace, VESICLE } from './synapseShapes.ts';
import { TimingPanel } from './TimingPanel.tsx';
import type { Drawing3DProps } from './types.ts';

/** Neurons out of focus behind the scene. */
const FAR_NEURONS: readonly FarNeuron[] = [
  { at: [-12, -7, -20], turn: 0.4, size: 1.1 },
  { at: [6, 8, -20], turn: -2.7, size: 1.05 },
  { at: [16, -3, -26], turn: 2.6, size: 1.2 },
  { at: [-3, 11, -28], turn: 3.4, size: 1.2 },
];
const FEW_NEURONS = FAR_NEURONS.slice(0, 2);
const DUST = { centre: [0, 0, -3], room: [15, 9, 8] } as const;
/** The backdrop was made for scenes in which a cell body has a radius of 1. */
const BACKDROP_SCALE = 2;
const SENDER = STANDS.sender;
const RECEIVER = STANDS.receiver;
const LETTERS: readonly Symbol[] = [{ text: 'A' }, { text: 'B' }];
/** Points along each piece of the cut faces. */
const PIECE = 12;

interface PartProps {
  shapes: HebbianShapes;
  /** What happens when. It must stay the same while the picture runs. */
  play: HebbianPlay;
  palette: StagePalette;
}

/** Reused for every copy, so that no picture creates new objects. */
const matrix = new Matrix4();

/** Returns how bright the synapse is while the scene opens (0–1). */
const openingLight = (time: number) => mix(0.35, 1, ramp(time, 0, 2.2));

/** Frees things of the graphics card once they are no longer used. */
function useDisposal(things: Readonly<Record<string, { dispose: () => void }>>) {
  useEffect(() => () => Object.values(things).forEach((thing) => thing.dispose()), [things]);
}

/** Sets a value that a material reads. */
function setValue(uniform: IUniform<number>, value: number) {
  uniform.value = value;
}

/** Copies of one shape that are placed anew for every picture. The shape belongs to the caller. */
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
    this.mesh.dispose();
  }
}

/** Returns the glass of both cells: A is blue and B is violet, as the two sides of the synapse in "Crossing a synapse". */
function looks({ body, rim, primary, secondary }: StagePalette) {
  return {
    sender: { body: body.clone().lerp(primary, 0.25), rim: rim.clone().lerp(primary, 0.4), tint: secondary },
    receiver: { body: body.clone().lerp(secondary, 0.38), rim: rim.clone().lerp(secondary, 0.48), tint: primary.clone().lerp(secondary, 0.35) },
  };
}

const light: Gathering = { at: new Vector3(), reach: 1, strength: 0 };
/** From places in the scene to places as each neuron sees them. */
const INSIDE = { sender: standMatrix(SENDER).invert(), receiver: standMatrix(RECEIVER).invert() };
/** Hands a light over to the materials of a neuron, or of the bulb and the spine, which have the units of the scene. */
function gather(gatherings: Gatherings, index: number, { at, reach, strength }: Gathering, neuron?: Side) {
  if (neuron) at.applyMatrix4(INSIDE[neuron]);
  setGathering(gatherings, index, [at.x, at.y, at.z], neuron ? reach / STANDS[neuron].scale : reach, strength);
}

/** Draws one neuron in its place. */
function Neuron({ side, shapes, palette, play }: PartProps & { side: Side }) {
  const [lights] = useState(createLights);
  const [gatherings] = useState(createGatherings);
  const model = shapes.neurons[side];
  const { at, turn, scale } = STANDS[side];
  const halo = useMemo(() => {
    // The halo shares the vertices of the cell and leaves out the spines.
    const shape = new BufferGeometry();
    for (const [name, attribute] of Object.entries(model.cell.attributes)) shape.setAttribute(name, attribute);
    shape.setIndex(model.cell.index);
    shape.setDrawRange(0, model.limbs);
    return shape;
  }, [model]);
  useEffect(() => () => halo.dispose(), [halo]);
  const materials = useMemo(() => {
    const { glowing, rim, secondary, primary, signalCore } = palette;
    const milk = rim.clone().lerp(secondary, 0.5);
    return {
      depth: createDepthMaterial(),
      cell: addGatherings(createGlass(lights, palette, { ...looks(palette)[side], density: glowing ? 0.34 : 0.5 }), gatherings),
      halo: addGatherings(createHalo(lights, palette, { color: side === 'sender' ? primary : secondary, swell: 0.22, strength: glowing ? 0.1 : 0.07 }), gatherings),
      myelin: createGlass(lights, palette, { body: glowing ? milk.clone().multiplyScalar(0.8) : milk.clone().lerp(signalCore, 0.45), rim: milk, tint: secondary, density: glowing ? 0.15 : 0.26 }),
    };
  }, [palette, lights, gatherings, side]);
  useDisposal(materials);
  useMoment((time) => {
    const signals: TravellingSignal[] = side === 'sender'
      ? play.senderSignals(time, shapes.courses.sender(senderFace(0)))
      : play.receiverSignals(time, model.reach.terminals);
    gather(gatherings, 0, play.bodyLight(side, time, light), side);
    if (side === 'receiver') gather(gatherings, 1, play.inputLight(time, light), side);
    setLights(lights, { levels: play.levelsAt(side, time), reveal: revealAt(time), signals });
  });
  return (
    <group position={at} rotation={[0, 0, turn]} scale={scale}>
      <mesh geometry={model.cell} material={materials.depth} renderOrder={-5} />
      <mesh geometry={model.cell} material={materials.cell} renderOrder={-4} />
      <mesh geometry={halo} material={materials.halo} renderOrder={-3} />
      <mesh geometry={model.myelin} material={materials.myelin} renderOrder={-2} />
    </group>
  );
}

const [towards, middle, FORWARD] = [new Vector3(), new Vector3(), new Vector3(0, 0, 1)];

/** Draws both nuclei, and the letters of the neurons in front of them. */
function Middles({ shapes, palette, play, compact }: PartProps & { compact: boolean }) {
  const [lights] = useState(createLights);
  const ink = useMemo(() => read(palette.glowing ? '--scene-signal-core' : '--color-text'), [palette]);
  const materials = useMemo(() => {
    const { body, secondary, signalCore, glowing } = palette;
    return {
      nuclei: createGlass(lights, palette, {
        body: secondary.clone().lerp(body, 0.3), rim: secondary.clone().lerp(signalCore, glowing ? 0.35 : 0), tint: secondary, density: glowing ? 0.9 : 0.8,
      }),
    };
  }, [palette, lights]);
  useDisposal(materials);
  useMoment((time) => {
    const [first, second] = [0.55 - 0.2 * play.firingAt('sender', time), 0.55 - 0.2 * play.firingAt('receiver', time)];
    setLights(lights, { levels: [first, first * 1.2, second, second * 1.2, 0, 0] });
  });
  const { camera } = useThree();
  /** Places the letters in front of the cell bodies, on the line from their middle to the viewer. */
  const write = (balls: SymbolBall[]) =>
    balls.forEach((ball, index) => {
      const { at, scale } = index === 0 ? SENDER : RECEIVER;
      towards.copy(camera.position);
      if (compact) towards.applyAxisAngle(FORWARD, -TURN);
      towards.sub(middle.set(at[0], at[1], at[2])).setLength(scale * 1.15).add(middle);
      const { x, y, z } = towards;
      Object.assign(ball, { x, y, z, radius: scale * 0.5, color: ink, symbol: index, level: 1, strength: 1, bare: true });
    });
  return (
    <>
      <mesh geometry={shapes.nuclei} material={materials.nuclei} renderOrder={-6} />
      <SymbolBalls count={2} palette={palette} symbols={LETTERS} update={write} order={12} />
    </>
  );
}

/** Creates points for a strip of the cut membrane, to be filled in for every picture. */
const createPoints = (count: number): CutPoint[] => Array.from({ length: count }, () => ({ x: 0, y: 0, z: 0, reach: 0, along: 0 }));

/** The cut edges of bulb and spine. Both are laid anew whenever the synapse changes its size. */
class Cuts {
  readonly sides: Record<Side, { cut: MembraneCut; outer: CutPoint[] }>;
  private readonly piece = createPoints(PIECE);
  private readonly shapes: HebbianShapes;
  private readonly play: HebbianPlay;
  private readonly spots = [...RECEPTORS.keys()].sort((a, b) => RECEPTORS[a]! - RECEPTORS[b]!);

  constructor(shapes: HebbianShapes, play: HebbianPlay) {
    this.shapes = shapes;
    this.play = play;
    const count = { sender: 1, receiver: RECEPTORS.length + 1 };
    /** Creates the strips of one side: its face in pieces between the receptors, and the edge above and below. */
    const create = (side: Side) => {
      const outer = this.outside(side).length;
      return { cut: new MembraneCut([...Array<number>(count[side]).fill(PIECE), outer, outer]), outer: createPoints(outer) };
    };
    this.sides = { sender: create('sender'), receiver: create('receiver') };
  }

  /** Returns the outline beyond the face. */
  private outside(side: Side) {
    const points = this.shapes.outlines[side];
    return points.slice(points.findIndex(({ radius }) => radius > FACE_EDGE), points.findIndex(({ x }) => Math.abs(x) > 5));
  }

  /** Lays all strips for a moment. */
  apply(time: number) {
    const size = this.play.sizeAt(time);
    const edge = FACE_EDGE * size;
    for (const side of ['sender', 'receiver'] as const) {
      const { cut, outer } = this.sides[side];
      const face = side === 'sender' ? senderFace : receiverFace;
      let strip = 0;
      let from = -edge;
      /** Lays the next piece of the face. */
      const lay = (to: number) => {
        this.piece.forEach((point, index) => {
          point.y = mix(from, Math.max(from, to), index / (PIECE - 1));
          point.x = face(point.y);
          point.reach = point.y;
          point.along = this.shapes.courses[side](point.x);
        });
        cut.set(strip, this.piece);
        strip += 1;
      };
      if (side === 'receiver') {
        for (const index of this.spots) {
          const half = 0.27 * this.play.receptorPresence(index, time);
          const y = Math.min(edge, Math.max(-edge, RECEPTORS[index]!));
          lay(y - half);
          from = Math.min(edge, y + half);
        }
      }
      lay(edge);
      for (const upper of [true, false]) {
        cut.set(strip, outerCut(this.outside(side), side, upper, size, this.shapes.courses[side], outer));
        strip += 1;
      }
      cut.upload();
    }
  }
}

/** Share of a passing signal that the front of bulb and spine shows, so that it never hides what is inside. */
const VEIL = { value: 0.3 };

/** Draws bulb and spine: the far wall, a front that has cleared away, a soft halo, and the cut membrane. */
function Heads({ shapes, palette, play }: PartProps) {
  const [growth] = useState(createGrowth);
  const [gatherings] = useState(createGatherings);
  const [lights] = useState(() => ({ senderBack: createLights(), senderFront: createLights(), receiverBack: createLights(), receiverFront: createLights() }));
  const materials = useMemo(() => {
    const { glowing, rim, primary, secondary, body } = palette;
    const look = looks(palette);
    /** Creates the four materials of one side. */
    const create = (side: Side) => {
      const [back, front] = [lights[`${side}Back`], lights[`${side}Front`]];
      const wall = addGrowth(createGlass(back, palette, { ...look[side], density: glowing ? 0.26 : 0.36, gloss: 0 }), growth);
      wall.side = 1;
      const [head, tail] = side === 'sender' ? [rim.clone().lerp(primary, 0.25), primary] : [rim.clone().lerp(secondary, 0.4), secondary];
      return {
        wall,
        front: addVeil(addGrowth(createGlass(front, palette, { ...look[side], density: glowing ? 0.34 : 0.5, gloss: 0.8 }), growth), VEIL),
        halo: addVeil(addGrowth(createHalo(front, palette, { color: side === 'sender' ? primary : secondary, swell: 0.45, strength: glowing ? 0.13 : 0.07 }), growth), VEIL),
        cut: createCutMaterial(back, palette, { head: glowing || side === 'receiver' ? head : rim.clone(), tail: glowing ? tail : body }),
      };
    };
    const receiver = create('receiver');
    for (const material of [receiver.wall, receiver.front, receiver.halo]) addGatherings(material, gatherings);
    return { sender: create('sender'), receiver, plug: addGrowth(createDepthMaterial(), growth) };
  }, [palette, lights, growth, gatherings]);
  useEffect(
    () => () => {
      materials.plug.dispose();
      for (const side of [materials.sender, materials.receiver]) Object.values(side).forEach((material) => material.dispose());
    },
    [materials],
  );
  const cuts = useMemo(() => new Cuts(shapes, play), [shapes, play]);
  /** The necks alone, which hide the ends of the axon and of the dendrite's stub that they cover. */
  const necks = useMemo(
    () =>
      (['sender', 'receiver'] as const).map((side) => {
        const neck = new BufferGeometry();
        for (const [name, attribute] of Object.entries(shapes.heads[side].attributes)) neck.setAttribute(name, attribute);
        neck.setIndex(shapes.heads[side].index);
        neck.setDrawRange(shapes.neck[side], Infinity);
        return neck;
      }),
    [shapes],
  );
  useEffect(() => () => necks.forEach((neck) => neck.dispose()), [necks]);
  useEffect(() => () => Object.values(cuts.sides).forEach(({ cut }) => cut.geometry.dispose()), [cuts]);

  useMoment((time) => {
    setValue(growth, play.growthAt(time));
    cuts.apply(time);
    gather(gatherings, 0, play.inputLight(time, light));
    gather(gatherings, 1, play.spineLight(time, light));
    const level = play.synapseLevel(time) * openingLight(time);
    const clear = mix(1, 0.08, play.openness(time));
    for (const side of ['sender', 'receiver'] as const) {
      const signals = side === 'sender' ? play.senderSignals(time, shapes.courses.sender(senderFace(0))) : [];
      const neck = play.levelsAt(side, time)[side === 'sender' ? 3 : 0]!;
      setLights(lights[`${side}Back`], { levels: [0, level, level * 0.45, 0, 0, Math.min(1, level) * mix(0.4, 1, play.openness(time))], signals });
      setLights(lights[`${side}Front`], { levels: [neck, level, level * clear, 0, 0, 0], signals });
    }
  });

  return (
    <>
      {necks.map((neck, index) => (
        <mesh key={index} geometry={neck} material={materials.plug} renderOrder={-7} frustumCulled={false} />
      ))}
      {(['sender', 'receiver'] as const).map((side) => (
        <group key={side}>
          <mesh geometry={shapes.heads[side]} material={materials[side].wall} renderOrder={0} frustumCulled={false} />
          <mesh geometry={cuts.sides[side].cut.geometry} material={materials[side].cut} renderOrder={2} frustumCulled={false} />
          <mesh geometry={shapes.heads[side]} material={materials[side].front} renderOrder={8} frustumCulled={false} />
          <mesh geometry={shapes.heads[side]} material={materials[side].halo} renderOrder={9} frustumCulled={false} />
        </group>
      ))}
    </>
  );
}

const mote: Mote = { x: 0, y: 0, z: 0, size: 1, strength: 0 };
const docked: Docked = { ...mote, flat: 0 };
/** A size that cannot be seen. A matrix without any size could not be drawn. */
const GONE = 1e-4;

/** Draws all vesicles, and the messengers inside them and in the cleft. */
function Vesicles({ shapes, palette, play }: PartProps) {
  const [lights] = useState(createLights);
  const { waiting } = shapes;
  const materials = useMemo(() => {
    const { rim, secondary, transmitter, body, glowing } = palette;
    return { glass: createGlass(lights, palette, { body: body.clone().lerp(transmitter, 0.35), rim: glowing ? rim : rim.clone().lerp(secondary, 0.4), tint: secondary, density: glowing ? 0.2 : 0.3 }) };
  }, [palette, lights]);
  useDisposal(materials);
  const ball = useMemo(() => createBall(VESICLE, shapes.vesicle), [shapes]);
  const copies = useMemo(() => new Copies(ball, waiting.length + RELEASE_SITES.length, 1), [ball, waiting]);
  useEffect(() => () => ball.dispose(), [ball]);
  useEffect(() => () => copies.dispose(), [copies]);
  useMoment((time) => {
    const level = play.synapseLevel(time) * openingLight(time) * 0.95;
    setLights(lights, { levels: [level, level, 0, 0, 0, 0] });
    copies.apply((index, to) => {
      if (index < waiting.length) {
        const { x, y, z, size } = play.waitingAt(waiting[index]!, index, time, mote);
        const seen = Math.max(GONE, size);
        to.makeScale(seen, seen, seen).setPosition(x, y, z);
      } else {
        const { x, y, z, size, flat, strength } = play.dockedAt(index - waiting.length, time, docked);
        const seen = strength > 0 ? Math.max(GONE, size) : GONE;
        // While it melts in, it becomes flat and a little wider.
        to.makeScale(Math.max(GONE, seen * (1 - flat)), seen * (1 + 0.35 * flat), seen * (1 + 0.35 * flat)).setPosition(x, y, z);
      }
    });
  });

  const stored = waiting.length * LOAD;
  /** Hands all messengers over to the balls. */
  const fill = (beads: Bead[], time: number) => {
    const level = Math.min(1, play.synapseLevel(time) * openingLight(time)) * 0.9;
    beads.forEach((bead, index) => {
      if (index < stored) {
        const vesicle = Math.floor(index / LOAD);
        play.waitingAt(waiting[vesicle]!, vesicle, time, mote);
        // Each vesicle holds its messengers turned a little differently.
        const [x, y, z] = insideVesicle(index % LOAD);
        const roll = scatter(vesicle + 400) * Math.PI * 2 + time * 0.12 * (vesicle % 2 === 0 ? 1 : -1);
        mote.x += (x * Math.cos(roll) - y * Math.sin(roll)) * mote.size;
        mote.y += (x * Math.sin(roll) + y * Math.cos(roll)) * mote.size;
        mote.z += z;
        mote.strength *= level;
      } else {
        play.moleculeAt(Math.floor((index - stored) / LOAD), (index - stored) % LOAD, time, mote);
        mote.strength *= openingLight(time);
      }
      bead.x = mote.x;
      bead.y = mote.y;
      bead.z = mote.z;
      bead.radius = MOLECULE * Math.max(GONE, mote.size);
      bead.color = palette.transmitter;
      bead.strength = mote.strength;
      bead.symbol = PLAIN;
    });
  };
  return (
    <>
      <primitive object={copies.mesh} material={materials.glass} />
      <Beads count={stored + RELEASE_SITES.length * LOAD} palette={palette} update={fill} order={4} />
    </>
  );
}

/** Draws the receptors in the face of the spine. */
function Receptors({ shapes, palette, play }: PartProps) {
  const [lights] = useState(createLights);
  // The same subunits are drawn twice: first only their depth, then their nearest surface.
  const { depth, glass } = useMemo(() => {
    const count = RECEPTORS.length * SUBUNITS;
    return { depth: new Copies(shapes.subunit, count, 5), glass: new Copies(shapes.subunit, count, 6) };
  }, [shapes]);
  useEffect(
    () => () => {
      depth.dispose();
      glass.dispose();
    },
    [depth, glass],
  );
  const materials = useMemo(() => {
    const { rim, glowing, signalCore, primary } = palette;
    const color = read('--scene-target-edge').lerp(primary, 0.25);
    return {
      depth: createDepthMaterial(),
      glass: createGlass(lights, palette, { body: color, rim: glowing ? color.clone().lerp(signalCore, 0.45) : color.clone().lerp(rim, 0.3), tint: color, density: glowing ? 0.6 : 0.9 }),
    };
  }, [palette, lights]);
  useDisposal(materials);
  useMoment((time) => {
    const level = play.synapseLevel(time) * openingLight(time) * 1.2;
    setLights(lights, { levels: [level, level, 0, 0, 0, 0] });
    for (const copies of [depth, glass]) copies.apply((index, to) => play.subunitAt(Math.floor(index / SUBUNITS), index % SUBUNITS, time, to));
  });
  return (
    <>
      <primitive object={depth.mesh} material={materials.depth} />
      <primitive object={glass.mesh} material={materials.glass} />
    </>
  );
}

/** Width of the dashed line, and the length of a dash with its gap, in scene units. */
const DASH = { width: 0.085, period: 0.52 } as const;

/** Draws the outline that bulb and spine had at first, as a dashed line on top of everything. */
function FirstOutline({ shapes, palette, play }: PartProps) {
  const geometry = useMemo(() => {
    const [position, reach, index] = [[] as number[], [] as number[], [] as number[]];
    for (const side of ['sender', 'receiver'] as const) {
      const points = shapes.outlines[side].filter(({ radius, x }) => radius > FACE_EDGE || Math.abs(x) > 1.4).filter(({ x }) => Math.abs(x) < 5.4);
      for (const upper of [true, false]) {
        const line = outerCut(points, side, upper, FIRST_SIZE, shapes.courses[side], createPoints(points.length));
        line.forEach(({ x, y, reach: way }, item) => {
          const [before, after] = [line[Math.max(0, item - 1)]!, line[Math.min(line.length - 1, item + 1)]!];
          const across = new Vector3(before.y - after.y, after.x - before.x, 0).setLength(DASH.width / 2);
          const start = reach.length;
          position.push(x + across.x, y + across.y, 0.02, x - across.x, y - across.y, 0.02);
          reach.push(way, way);
          if (item > 0) index.push(start - 2, start - 1, start, start, start - 1, start + 1);
        });
      }
    }
    const shape = new BufferGeometry();
    shape.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
    shape.setAttribute('reach', new BufferAttribute(new Float32Array(reach), 1));
    shape.setIndex(index);
    return shape;
  }, [shapes]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const [strength] = useState(() => ({ value: 0 }));
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: 'attribute float reach; varying float vReach; void main() { vReach = reach; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `uniform float strength; uniform vec3 color; varying float vReach;
          void main() {
            float place = abs(fract(vReach / ${DASH.period}) - 0.5);
            float soft = fwidth(vReach) / ${DASH.period};
            float cover = (1.0 - smoothstep(0.3 - soft, 0.3 + soft, place)) * strength;
            gl_FragColor = vec4(color * cover, cover);
          }`,
        uniforms: { strength, color: { value: read(palette.glowing ? '--scene-signal-core' : '--color-text') } },
        transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, side: DoubleSide,
        blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
      }),
    [palette, strength],
  );
  useEffect(() => () => material.dispose(), [material]);
  useMoment((time) => {
    setValue(strength, play.firstLineAt(time) * 0.85);
  });
  return <mesh geometry={geometry} material={material} renderOrder={10} frustumCulled={false} />;
}

/** Draws the warm light around the two cell bodies while they fire. */
function Glows({ palette, play }: Pick<PartProps, 'palette' | 'play'>) {
  const update = (sprites: Sprite[], time: number) =>
    sprites.forEach((sprite, index) => {
      const { at, scale } = index === 0 ? SENDER : RECEIVER;
      sprite.at = at;
      sprite.size = scale * 2.8;
      sprite.color = palette.signal;
      sprite.strength = play.firingAt(index === 0 ? 'sender' : 'receiver', time) * (palette.glowing ? 0.42 : 0.35);
    });
  return <Sprites count={2} palette={palette} update={update} core={0.001} hideable={false} order={-6.5} />;
}

/** Renders everything that can be seen in the picture, for the lesson and for the experiment in the lab. */
export function HebbianWorld({ compact, ...parts }: PartProps & { compact: boolean }) {
  const { palette, play } = parts;
  return (
    <>
      <group scale={BACKDROP_SCALE}>
        <Backdrop palette={palette} farNeurons={compact ? FEW_NEURONS : FAR_NEURONS} dust={compact ? 60 : 150} {...DUST} />
      </group>
      <group rotation={[0, 0, compact ? TURN : 0]}>
        <Middles {...parts} compact={compact} />
        <Neuron side="sender" {...parts} />
        <Neuron side="receiver" {...parts} />
        <Glows palette={palette} play={play} />
        <Heads {...parts} />
        <Vesicles {...parts} />
        <Receptors {...parts} />
        <FirstOutline {...parts} />
      </group>
    </>
  );
}

/** Renders the scene. */
export default function HebbianStage({ clock, compact, onReady }: Drawing3DProps) {
  const { pick } = useI18n();
  const palette = useStagePalette();
  const detail = compact ? 'light' : 'full';
  const shapes = hebbianShapes(detail);
  const script = useMemo<StageScript>(
    () => ({
      camera: (time, aspect) => cameraAt(time, aspect, compact),
      anchors: {},
      locate: createLocator(compact),
      labelStrength: (id, time) => labelStrength(id as LabelId, time),
    }),
    [compact],
  );
  const labels = useMemo(
    () => (compact ? NARROW_LABELS : LABEL_IDS).map((id) => ({ id, side: SIDES[compact ? 'compact' : 'wide'][id], text: `${{ stronger: '↑ ', weaker: '↓ ' }[id as string] ?? ''}${pick(hebbianStdp.labels[id])}` })),
    [pick, compact],
  );
  return (
    <Stage3D
      clock={clock}
      script={script}
      labels={labels}
      name={pick(hebbianStdp.title)}
      description={pick(hebbianStdp.description)}
      light={compact}
      onReady={onReady}
      overlay={<TimingPanel clock={clock} compact={compact} />}
    >
      <HebbianWorld key={detail} shapes={shapes} palette={palette} play={lessonPlay} compact={compact} />
    </Stage3D>
  );
}
