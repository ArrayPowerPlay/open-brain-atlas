/**
 * Draws the experiment "Wire a network" in 3D: the glass neurons of the lesson "Neurons firing together", strands that
 * grow where the visitor connects them, and buttons on the neurons. Loaded on demand, because it brings Three.js along.
 */
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { BufferAttribute, BufferGeometry, type PerspectiveCamera } from 'three';
import { network, NETWORK_CELLS } from '../../../data/lab/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { clamp01, mix, pulse, ramp } from '../../lessons/drawing/motion.ts';
import { inhibitColor } from '../../lessons/scenes/networkMaterials.ts';
import type { Range } from '../../lessons/scenes/networkShape.ts';
import { Backdrop, type FarNeuron } from '../../lessons/stage3d/Backdrop.tsx';
import { useMoment } from '../../lessons/stage3d/moment.ts';
import { useStagePalette, type StagePalette } from '../../lessons/stage3d/palette.ts';
import { project } from '../../lessons/stage3d/projection.ts';
import { Sprites, type Sprite } from '../../lessons/stage3d/Sprites.tsx';
import { Stage3D, type StageScript } from '../../lessons/stage3d/Stage3D.tsx';
import { createFollower, follow } from '../follow.ts';
import { createStill } from '../stillCamera.ts';
import type { StageProps } from '../view.tsx';
import { TRAVEL, type Wiring } from './live.ts';
import { WiringPad, type WiringPadHandle } from './WiringPad.tsx';
import { createWiringMaterials, PartLights, type PartLight } from './wiringMaterials.ts';
import { SHOTS, strandOf, variantOf, wiringShape, type WiringShape } from './wiringShape.ts';

/** Neurons out of focus behind the network. */
const FAR_NEURONS: readonly FarNeuron[] = [
  { at: [-12, 6.5, -20], turn: -0.5, size: 1.2 },
  { at: [9, -9, -22], turn: 0.5, size: 1.2 },
  { at: [10, 8, -26], turn: 2.7, size: 1.2 },
];
const DUST = { centre: [0, 0, -2], room: [11, 7, 8] } as const;

/** A part that is less visible than this is not drawn at all. */
const UNSEEN = 0.004;
/** A signal that has long left its strand. */
const GONE = 9;
/** Signals of one connection that are drawn. */
const SIGNALS = 2;

/** Lists the parts to draw in the index of a geometry, without creating anything new. */
class Selection {
  readonly geometry = new BufferGeometry();
  private readonly source: BufferAttribute;
  private readonly index: BufferAttribute;
  private length = 0;

  constructor(glass: BufferGeometry) {
    this.source = glass.index!;
    for (const [name, attribute] of Object.entries(glass.attributes)) this.geometry.setAttribute(name, attribute);
    this.index = new BufferAttribute(new Uint32Array(this.source.count), 1);
    this.geometry.setIndex(this.index);
    this.geometry.setDrawRange(0, 0);
  }

  clear() {
    this.length = 0;
  }

  add([start, end]: Range) {
    (this.index.array as Uint32Array).set((this.source.array as Uint32Array).subarray(start, end), this.length);
    this.length += end - start;
  }

  /** Hands the list over. */
  finish() {
    this.geometry.setDrawRange(0, this.length);
    this.index.clearUpdateRanges();
    this.index.addUpdateRange(0, this.length);
    this.index.needsUpdate = true;
  }
}

interface ContentsProps {
  shape: WiringShape;
  palette: StagePalette;
  simulation: Wiring;
  /** The neuron that the visitor has chosen. */
  chosen: RefObject<number | undefined>;
}

/** Draws the network with its signals and signs. */
function Contents({ shape, palette, simulation, chosen }: ContentsProps) {
  const variants = NETWORK_CELLS * 2;
  const [lights] = useState(() => new PartLights(variants + shape.parts.strands.length));
  const [glass] = useState(() => new Selection(shape.glass));
  const [halo] = useState(() => new Selection(shape.glass));
  const [light] = useState((): PartLight => ({ flash: 0, front: GONE, frontBefore: GONE, level: 1, held: 0, grown: 2, shown: 1, root: 0 }));
  const [lifts] = useState(() => Array.from({ length: NETWORK_CELLS }, () => createFollower(1)));
  const last = useRef(0);
  const drawn = useRef(new Uint8Array(variants + shape.parts.strands.length).fill(2));
  const inhibit = useMemo(() => {
    void palette; // The token changes with the theme, as the palette does.
    return inhibitColor();
  }, [palette]);
  const materials = useMemo(() => createWiringMaterials(lights, palette, inhibit, shape), [lights, palette, inhibit, shape]);
  useEffect(() => () => lights.dispose(), [lights]);
  useEffect(() => () => [glass, halo].forEach(({ geometry }) => geometry.dispose()), [glass, halo]);
  useEffect(
    () => () => {
      for (const material of [materials.glass, materials.halo, materials.depth, materials.signs.material]) material.dispose();
      materials.signs.geometry.dispose();
    },
    [materials],
  );

  /** Returns how much a neuron looks like one of its kinds (0–1). */
  const share = (cell: number, kind: 0 | 1) => {
    const value = clamp01(simulation.cells[cell]!.inhibits.value);
    return ramp(kind === 1 ? value : 1 - value, 0.04, 0.96);
  };
  /** Returns the light of a cell body (0–1): of its impulse, or of the signals that it has received. */
  const glow = (cell: number, time: number) => Math.max(simulation.flash(cell, time), 0.4 * simulation.cells[cell]!.charge.value);
  /** Returns how far the signal before the latest by `back` has come along a connection. */
  const frontOf = (sent: readonly number[], time: number, back: number) => {
    const start = sent[sent.length - 1 - back];
    return start === undefined ? GONE : Math.min(GONE, (time - start) / TRAVEL);
  };

  useMoment((time) => {
    const seconds = Math.max(0, time - last.current);
    last.current = time;
    let changed = false;
    /** Sets the light of a part and notices when it comes or goes. */
    const put = (part: number) => {
      lights.set(part, light);
      const isDrawn = light.shown > UNSEEN && light.grown > UNSEEN ? 1 : 0;
      if (drawn.current[part] !== isDrawn) changed = true;
      drawn.current[part] = isDrawn;
    };
    simulation.cells.forEach((cell, index) => {
      const lift = lifts[index]!;
      follow(lift, chosen.current === undefined ? 1 : chosen.current === index ? 1.7 : 0.78, seconds, 12);
      light.flash = glow(index, time);
      light.front = light.frontBefore = GONE;
      light.level = mix(0.15, 1, ramp(time, -0.3 + index * 0.1, 0.9 + index * 0.1)) * lift.value;
      light.held = cell.held.value;
      light.grown = 2;
      light.root = 0;
      for (const kind of [0, 1] as const) {
        light.shown = share(index, kind);
        put(variantOf(index, kind));
      }
    });
    simulation.wires.forEach(({ from, to, sent, grown }, link) => {
      light.flash = glow(from, time);
      light.front = frontOf(sent, time, 0);
      light.frontBefore = frontOf(sent, time, 1);
      light.level = mix(0.15, 1, ramp(time, 0.2, 1.4)) * lifts[from]!.value;
      light.root = shape.roots[link]!;
      light.held = simulation.cells[from]!.held.value;
      light.grown = clamp01(grown.value);
      for (const start of [0, 1] as const) {
        for (const end of [0, 1] as const) {
          light.shown = share(from, start) * share(to, end) * ramp(grown.value, 0, 0.12);
          put(variants + strandOf(link, start, end));
        }
      }
    });
    lights.send();
    if (!changed) return;
    glass.clear();
    halo.clear();
    const { cells, strands, spines } = shape.parts;
    [...cells, ...strands].forEach((range, part) => {
      if (!drawn.current[part]) return;
      glass.add(range);
      halo.add(range);
    });
    // Spines are too small for a halo.
    spines.forEach((range, part) => drawn.current[part] && glass.add(range));
    glass.finish();
    halo.finish();
  });

  /** Returns 1 for a neuron of either kind, and less while it changes, so that its light can take another colour unseen. */
  const dip = (cell: number) => Math.abs(2 * clamp01(simulation.cells[cell]!.inhibits.value) - 1);

  /** Lets every neuron that fires light up its surroundings. */
  const flash = (sprites: Sprite[], time: number) =>
    sprites.forEach((sprite, cell) => {
      sprite.at = shape.places[cell]!;
      sprite.size = shape.radius * 3.6;
      sprite.color = simulation.cells[cell]!.inhibits.value > 0.5 ? inhibit : palette.signal;
      sprite.strength = simulation.flash(cell, time) * 0.42 * dip(cell);
    });

  const [places] = useState(() => Array.from({ length: simulation.wires.length * (SIGNALS + 1) }, (): [number, number, number] => [0, 0, 0]));
  /** Puts a light at a share of the way along a connection. */
  const travelTo = (sprite: Sprite, place: [number, number, number], link: number, way: number, to: number) => {
    const kind = clamp01(simulation.cells[to]!.inhibits.value);
    place.fill(0);
    for (const end of [0, 1] as const) {
      const line = shape.lines[link]![end];
      const part = end === 1 ? kind : 1 - kind;
      const point = clamp01(way) * (line.length - 1);
      const [before, after] = [line[Math.floor(point)]!, line[Math.ceil(point)]!];
      const rest = point - Math.floor(point);
      place[0] += (before.x + (after.x - before.x) * rest) * part;
      place[1] += (before.y + (after.y - before.y) * rest) * part;
      place[2] += (before.z + (after.z - before.z) * rest) * part;
    }
    sprite.at = place;
  };

  /** Moves the points of light of all signals, and the tips of strands that grow. */
  const travel = (sprites: Sprite[], time: number) =>
    simulation.wires.forEach(({ from, to, sent, grown }, link) => {
      const color = simulation.cells[from]!.inhibits.value > 0.5 ? inhibit : palette.signal;
      const there = ramp(grown.value, 0.2, 0.9);
      for (let back = 0; back < SIGNALS; back += 1) {
        const number = link * (SIGNALS + 1) + back;
        const sprite = sprites[number]!;
        const front = frontOf(sent, time, back);
        // A strand that is taken away pulls back past its signal, which must not stay in the air.
        const carried = ramp(grown.value - Math.min(front, 1), -0.08, -0.005);
        sprite.strength = ramp(front, 0.08, 0.26) * (1 - ramp(front, 1, 1.7)) * 0.85 * there * carried * dip(from);
        if (sprite.strength === 0) continue;
        travelTo(sprite, places[number]!, link, front, to);
        sprite.size = shape.radius * (0.62 + 0.6 * pulse(front, 0.85, 1.8, 0.3));
        sprite.color = color;
      }
      const number = link * (SIGNALS + 1) + SIGNALS;
      const tip = sprites[number]!;
      tip.strength = pulse(clamp01(grown.value), 0.03, 0.98, 0.2) * 0.7;
      if (tip.strength === 0) return;
      travelTo(tip, places[number]!, link, grown.value, to);
      tip.size = shape.radius * 0.6;
      tip.color = palette.primary;
    });

  return (
    <>
      <mesh geometry={glass.geometry} material={materials.depth} renderOrder={2} frustumCulled={false} />
      <mesh geometry={glass.geometry} material={materials.glass} renderOrder={3} frustumCulled={false} />
      <mesh geometry={halo.geometry} material={materials.halo} renderOrder={4} frustumCulled={false} />
      <Sprites count={NETWORK_CELLS} palette={palette} update={flash} core={0.1} hideable={false} order={5} />
      <Sprites count={places.length} palette={palette} update={travel} core={0.34} order={6} />
      <mesh geometry={materials.signs.geometry} material={materials.signs.material} renderOrder={7} frustumCulled={false} />
    </>
  );
}

/** Keeps the buttons on their neurons, however the camera turns. */
function ButtonPlacer({ shape, pad }: { shape: WiringShape; pad: RefObject<WiringPadHandle | null> }) {
  const { camera, size } = useThree();
  useFrame(() => {
    shape.places.forEach((place, cell) => {
      const { x, y } = project(place, camera as PerspectiveCamera, size);
      pad.current?.place(cell, x, y);
    });
  });
  return null;
}

/** Renders the picture. */
export default function WiringStage({ clock, compact, onReady, simulation, settings, onChange }: StageProps<Wiring>) {
  const { pick } = useI18n();
  const palette = useStagePalette();
  const detail = compact ? 'light' : 'full';
  const shape = wiringShape(detail);
  const pad = useRef<WiringPadHandle>(null);
  const chosen = useRef<number>(undefined);
  const script = useMemo<StageScript>(() => ({ camera: createStill(SHOTS[compact ? 'compact' : 'wide']), anchors: {}, labelStrength: () => 0 }), [compact]);
  return (
    <Stage3D
      clock={clock}
      script={script}
      labels={NO_LABELS}
      name={pick(network.title)}
      description={pick(network.description)}
      light={compact}
      onReady={onReady}
      overlay={
        <WiringPad
          ref={pad}
          settings={settings}
          onChange={onChange}
          onChoose={(cell) => {
            chosen.current = cell;
          }}
          compact={compact}
        />
      }
    >
      <Backdrop palette={palette} farNeurons={FAR_NEURONS} dust={compact ? 60 : 150} {...DUST} />
      <Contents key={detail} shape={shape} palette={palette} simulation={simulation} chosen={chosen} />
      <ButtonPlacer shape={shape} pad={pad} />
    </Stage3D>
  );
}

/** The buttons carry the names. */
const NO_LABELS = [] as const;
