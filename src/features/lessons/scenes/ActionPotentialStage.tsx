/**
 * Draws the scene "Action potential" in 3D: a glass axon with its front cut away, channels in its membrane, ions on both
 * sides, and the voltage on a panel beside them. Loaded on demand, because it brings Three.js along. What happens when is
 * in actionPotentialStage.ts.
 */
import { useThree } from '@react-three/fiber';
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import {
  BufferAttribute, BufferGeometry, Color, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh, PlaneGeometry, Vector3,
  type PerspectiveCamera,
} from 'three';
import { actionPotential, sceneDuration } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { readToken } from '../../../styles/tokens.ts';
import { Backdrop, type FarNeuron } from '../stage3d/Backdrop.tsx';
import { FIELD_OF_VIEW, type Spot } from '../stage3d/cameraPath.ts';
import { useMoment } from '../stage3d/moment.ts';
import { useStagePalette, type StagePalette } from '../stage3d/palette.ts';
import { project } from '../stage3d/projection.ts';
import { Sprites, type Sprite } from '../stage3d/Sprites.tsx';
import { Stage3D, type StageScript } from '../stage3d/Stage3D.tsx';
import { SymbolBalls, type SymbolBall } from '../stage3d/SymbolBalls.tsx';
import { createMaterials, createWeather } from './actionPotentialGlass.ts';
import { buildChannel, buildMembrane, HALF, RADIUS } from './actionPotentialMembrane.ts';
import { voltage } from './actionPotentialModel.ts';
import {
  CHAIN_BEADS, chargeAt, clearOf, COMPACT, flowAt, labelStrength, levelsAt, openness, placeBead, placeIon, placePlug, PLUG_RADIUS, setWeather, WIDE,
  type ApLayout, type Box, type Kind, type LabelId,
} from './actionPotentialStage.ts';
import styles from './ActionPotentialStage.module.css';
import type { Drawing3DProps } from './types.ts';
import { VoltagePanel, type VoltagePanelHandle } from './VoltagePanel.tsx';

/** Neurons out of focus behind the scene. */
const FAR_NEURONS: readonly FarNeuron[] = [
  { at: [-10, 8, -20], turn: -0.4, size: 1 },
  { at: [16, 7, -24], turn: 2.7, size: 1.2 },
  { at: [4, -13, -22], turn: 0.5, size: 1 },
];
const DUST = { centre: [3, 0, -4], room: [15, 8, 7] } as const;

/** Signs on the balls, in the order of `SIGN`. */
const SYMBOLS = [{ text: 'Na', raised: '+' }, { text: 'K', raised: '+' }, { text: '+' }, { text: '−' }] as const;
const SIGN = { sodium: 0, potassium: 1, '+': 2, '−': 3 } as const;

/** The two sides of the membrane, with a height in the scene at which their names stand. */
const SIDES = [['outside', 4.35], ['inside', -4.4]] as const;

/** Colours of this scene that are not part of the common palette. */
interface Tones {
  sodium: Color;
  potassium: Color;
  charge: Color;
}

/** Returns the colours of the ions and signs in the current theme. */
const useTones = (palette: StagePalette) =>
  useMemo((): Tones => {
    /** Reads a colour the way palette.ts does. */
    const read = (name: `--${string}`) => new Color(readToken(name) || '#808080').convertLinearToSRGB();
    return {
      sodium: read('--scene-sodium'),
      potassium: read('--scene-potassium'),
      charge: palette.glowing ? palette.rim : read('--color-text-muted'),
    };
  }, [palette]);

/** Builds all shapes that never change. */
function buildShapes(layout: ApLayout, light: boolean) {
  const membrane = buildMembrane(layout.window, layout.channels.map(({ x }) => x), light);
  const plane = new PlaneGeometry(1, 1);
  const heads = new InstancedBufferGeometry();
  heads.index = plane.index;
  heads.setAttribute('position', plane.getAttribute('position'));
  heads.setAttribute('spot', new InstancedBufferAttribute(membrane.heads, 4));
  heads.setAttribute('fade', new InstancedBufferAttribute(membrane.headFade, 1));
  heads.instanceCount = membrane.headFade.length;

  const lobes = buildChannel(light);
  const channels = new InstancedBufferGeometry();
  channels.index = lobes.index;
  for (const [name, attribute] of Object.entries(lobes.attributes)) channels.setAttribute(name, attribute);
  const count = layout.channels.length;
  channels.setAttribute('stand', new InstancedBufferAttribute(new Float32Array(layout.channels.flatMap(({ x }) => [x, 0, 0])), 3));
  const tone = new InstancedBufferAttribute(new Float32Array(count * 3), 3);
  const state = new InstancedBufferAttribute(new Float32Array(count * 3), 3);
  channels.setAttribute('tone', tone);
  channels.setAttribute('state', state);
  channels.instanceCount = count;

  // A soft light along both edges of the cut: strips that are bright in their middle.
  const mist = new BufferGeometry();
  const [reach, width] = [24, 1.7];
  const corners = [1, -1].flatMap((side) => {
    const middle = side > 0 ? 0 : -2 * RADIUS;
    return Array.from({ length: 13 }, (_, step) => step / 6 - 1).flatMap((across) =>
      [-reach, reach].map((x) => ({ at: [x, middle + side * across * width, HALF * 0.3], across })),
    );
  });
  mist.setAttribute('position', new BufferAttribute(new Float32Array(corners.flatMap(({ at }) => at)), 3));
  mist.setAttribute('across', new BufferAttribute(new Float32Array(corners.map(({ across }) => across)), 1));
  mist.setIndex(
    [0, 1].flatMap((strip) =>
      Array.from({ length: 12 }, (_, row) => strip * 26 + row * 2).flatMap((first) =>
        strip === 0
          ? [first, first + 1, first + 2, first + 1, first + 3, first + 2]
          : [first, first + 2, first + 1, first + 1, first + 2, first + 3],
      ),
    ),
  );
  return { membrane, heads, channels, tone, state, mist };
}

/** Writes three numbers for every channel to the graphics card. They depend only on the kind of the channel. */
function write(target: InstancedBufferAttribute, layout: ApLayout, values: (kind: Kind) => readonly number[]) {
  layout.channels.forEach(({ kind }, index) => {
    const [first, second, third] = values(kind);
    target.setXYZ(index, first!, second!, third!);
  });
  target.needsUpdate = true;
}

interface ContentsProps {
  layout: ApLayout;
  light: boolean;
  palette: StagePalette;
  panel: RefObject<VoltagePanelHandle | null>;
  places: RefObject<HTMLDivElement | null>;
}

/** Draws axon, channels and ions, and tells the panel and the names of both sides which moment is shown. */
function Contents({ layout, light, palette, panel, places }: ContentsProps) {
  const tones = useTones(palette);
  const [weather] = useState(createWeather);
  const shapes = useMemo(() => buildShapes(layout, light), [layout, light]);
  const materials = useMemo(() => createMaterials(weather, palette), [weather, palette]);
  const tails = useMemo(() => {
    const { tail, tails: all } = shapes.membrane;
    const mesh = new InstancedMesh(tail, materials.tails, all.length);
    all.forEach((matrix, index) => mesh.setMatrixAt(index, matrix));
    mesh.frustumCulled = false;
    mesh.renderOrder = 1;
    return mesh;
  }, [shapes, materials]);
  useEffect(
    () => () => {
      shapes.membrane.tail.dispose();
      shapes.membrane.walls.dispose();
      shapes.heads.dispose();
      shapes.channels.dispose();
      shapes.mist.dispose();
    },
    [shapes],
  );
  useEffect(() => () => Object.values(materials).forEach((material) => material.dispose()), [materials]);
  useEffect(() => () => void tails.dispose(), [tails]);
  useEffect(() => {
    write(shapes.tone, layout, (kind) => tones[kind].toArray());
  }, [layout, shapes, tones]);

  const { camera, size, invalidate } = useThree();
  const [place] = useState(() => new Vector3());
  const [plug] = useState(() => new Vector3());

  // Where the names of both sides and, last, the panel are on the screen. They are measured only when their size changes.
  const [boxes] = useState(() => [...SIDES, 'panel'].map((): Box => ({ left: 0, right: 0, top: 0, bottom: 0 })));
  useEffect(() => {
    const names = places.current;
    const sheet = names?.parentElement?.querySelector<HTMLElement>('[data-panel]');
    if (!names || !sheet) return;
    const elements = [...(names.children as HTMLCollectionOf<HTMLElement>), sheet];
    /** Notes where each element is and asks for a new picture. */
    const measure = () => {
      elements.forEach((element, index) => {
        const box = boxes[index]!;
        box.left = element.offsetLeft;
        box.right = box.left + element.offsetWidth;
        box.top = element.offsetTop;
        box.bottom = box.top + element.offsetHeight;
      });
      invalidate();
    };
    measure();
    const observer = new ResizeObserver(measure);
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [boxes, places, invalidate]);
  /** Moves the boxes of the names to the height of both sides. They stay in the picture, also after the visitor has come closer. */
  const locateNames = () =>
    SIDES.forEach(([, height], index) => {
      const box = boxes[index]!;
      const half = (box.bottom - box.top) / 2;
      const { y } = project([0, height, 0] satisfies Spot, camera as PerspectiveCamera, size);
      const middle = Math.min(size.height - half - 6, Math.max(half + 6, y));
      box.top = middle - half;
      box.bottom = middle + half;
    });

  useMoment((time) => {
    const levels = levelsAt(time);
    setWeather(weather, time, layout);
    write(shapes.state, layout, (kind) => [openness(kind, time), levels.channel[kind], flowAt(kind, time)]);

    panel.current?.show(time);
    locateNames();
    SIDES.forEach((_, index) => {
      const { top } = boxes[index]!;
      const name = places.current?.children[index];
      if (name instanceof HTMLElement) name.style.transform = `translateY(${top.toFixed(1)}px)`;
    });
  });

  const gates = layout.channels.filter(({ kind }) => kind === 'sodium');
  const chargeCount = layout.charges.length * 2;

  /** Sets all ions, the plugs with their chains, and the charges along the membrane. */
  const update = (balls: SymbolBall[], time: number) => {
    const levels = levelsAt(time);
    locateNames();
    let next = 0;
    for (const ion of layout.ions) {
      const ball = balls[next++]!;
      const { x, y, z } = placeIon(ion, time, place);
      ball.x = x;
      ball.y = y;
      ball.z = z;
      ball.radius = layout.radius[ion.kind];
      ball.color = tones[ion.kind];
      ball.symbol = SIGN[ion.kind];
      // Ions farther back are a little darker.
      ball.level = levels.ion[ion.kind] * (1 + Math.min(0, z) * 0.13);
      const seen = project([x, y, z], camera as PerspectiveCamera, size);
      const pixels = (ball.radius * size.height) / (2 * Math.tan((FIELD_OF_VIEW * Math.PI) / 360) * camera.position.distanceTo(place));
      ball.strength = boxes.reduce((least, box) => Math.min(least, clearOf(box, seen.x, seen.y, pixels)), 1);
    }
    placePlug(time, plug);
    for (const { x } of gates) {
      for (let bead = 0; bead <= CHAIN_BEADS; bead += 1) {
        const ball = balls[next++]!;
        const last = bead === CHAIN_BEADS;
        const at = last ? plug : placeBead(bead, plug, place);
        ball.x = x + at.x;
        ball.y = at.y;
        ball.z = at.z;
        ball.radius = last ? PLUG_RADIUS : 0.095;
        ball.color = tones.sodium;
        ball.level = Math.min(1, levels.channel.sodium) * 0.78;
        ball.strength = 1;
      }
    }
    const { inside, strength } = chargeAt(time);
    layout.charges.forEach((x) => {
      for (const side of [1, -1]) {
        const ball = balls[next++]!;
        ball.x = x;
        ball.y = side * (HALF + 0.42);
        ball.z = 0.15;
        ball.radius = 0.3;
        ball.color = tones.charge;
        ball.symbol = SIGN[(side < 0) === (inside === '+') ? '+' : '−'];
        ball.strength = strength * 0.95;
        ball.bare = true;
      }
    });
  };

  /** Lights up the pores through which ions stream, and the place where the stimulus arrives. */
  const shine = (sprites: Sprite[], time: number) =>
    layout.channels.forEach(({ kind, x }, index) => {
      const sprite = sprites[index]!;
      sprite.at = [x, 0, 0.1];
      sprite.size = 2;
      sprite.color = tones[kind];
      sprite.strength = flowAt(kind, time) * (palette.glowing ? 0.42 : 0.3);
    });

  return (
    <>
      <mesh geometry={shapes.membrane.walls} material={materials.walls} renderOrder={0} frustumCulled={false} />
      <primitive object={tails} />
      <mesh geometry={shapes.heads} material={materials.heads} renderOrder={2} frustumCulled={false} />
      <mesh geometry={shapes.mist} material={materials.mist} renderOrder={3} frustumCulled={false} />
      <SymbolBalls
        count={layout.ions.length + gates.length * (CHAIN_BEADS + 1) + chargeCount}
        palette={palette}
        symbols={SYMBOLS}
        update={update}
        order={4}
      />
      <mesh geometry={shapes.channels} material={materials.proteinDepth} renderOrder={5} frustumCulled={false} />
      <mesh geometry={shapes.channels} material={materials.protein} renderOrder={6} frustumCulled={false} />
      <Sprites count={layout.channels.length} palette={palette} update={shine} core={0.001} hideable={false} order={7} />
    </>
  );
}

const duration = sceneDuration(actionPotential);

/** Renders the scene. */
export default function ActionPotentialStage({ clock, compact, onReady }: Drawing3DProps) {
  const { pick } = useI18n();
  const palette = useStagePalette();
  const layout = compact ? COMPACT : WIDE;
  const panel = useRef<VoltagePanelHandle>(null);
  const places = useRef<HTMLDivElement>(null);
  const script = useMemo<StageScript>(
    () => ({ camera: layout.camera, anchors: layout.anchors, labelStrength: (id, time) => labelStrength(id as LabelId, time) }),
    [layout],
  );
  const texts = actionPotential.labels;
  const labels = useMemo(
    () =>
      ([['sodiumChannel', 'above'], ['potassiumChannel', 'above'], ['stimulus', 'below']] as const).map(([id, side]) => ({
        id, side, text: pick(texts[id]),
      })),
    [pick, texts],
  );
  const graphTexts = useMemo(() => ({ title: pick(texts.voltage), threshold: pick(texts.threshold), time: pick(texts.time) }), [pick, texts]);
  const refresh = useCallback(() => panel.current?.show(clock.getTime()), [clock]);
  return (
    <div className={`${styles.scene} ${compact ? styles.compact : ''}`}>
      <Stage3D
        clock={clock}
        script={script}
        labels={labels}
        name={pick(actionPotential.title)}
        description={pick(actionPotential.description)}
        light={compact}
        onReady={onReady}
      >
        <Backdrop palette={palette} farNeurons={FAR_NEURONS} dust={compact ? 40 : 110} {...DUST} />
        <Contents key={String(compact)} layout={layout} light={compact} palette={palette} panel={panel} places={places} />
      </Stage3D>
      <div ref={places} aria-hidden="true">
        {SIDES.map(([id]) => (
          <span key={id} className={styles.place} data-place={id}>
            {pick(texts[id])}
          </span>
        ))}
      </div>
      <VoltagePanel ref={panel} voltage={voltage} duration={duration} compact={compact} labels={graphTexts} onResize={refresh} />
    </div>
  );
}
