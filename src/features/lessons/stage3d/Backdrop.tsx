/**
 * What lies behind a scene: the deep ground, blurred neurons far away, and a little drifting dust.
 */
import { useEffect, useMemo, useState } from 'react';
import { Euler, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import type { Spot } from './cameraPath.ts';
import { createGround, createHalo, createLights } from './glowMaterials.ts';
import { growNeuron } from './neuronModel.ts';
import type { StagePalette } from './palette.ts';
import { createRandom } from './random.ts';
import { Sprites, type Sprite } from './Sprites.tsx';

/** A neuron in the distance: place, turn around the line of sight, and size. */
export interface FarNeuron {
  at: Spot;
  turn: number;
  size: number;
}

/** Paints the ground over the whole picture. */
function Ground({ palette }: { palette: StagePalette }) {
  const material = useMemo(() => createGround(palette), [palette]);
  useEffect(() => () => material.dispose(), [material]);
  return (
    <mesh material={material} renderOrder={-10} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
}

/** Draws neurons that are out of focus: only their halo, without an edge. */
function FarNeurons({ places, palette }: { places: readonly FarNeuron[]; palette: StagePalette }) {
  const [lights] = useState(createLights);
  const mesh = useMemo(() => {
    const { cell, myelin } = growNeuron({ seed: 21, detail: 'far', axon: [[2.4, 0.2, 0], [6, 1, 0.5], [11, 0.2, 0]], terminals: 3 });
    myelin.dispose();
    const material = createHalo(lights, palette, { color: palette.glowing ? palette.primary : palette.rim, swell: 0.34, strength: palette.glowing ? 0.06 : 0.09 });
    const instances = new InstancedMesh(cell, material, places.length);
    places.forEach(({ at, turn, size }, index) => {
      instances.setMatrixAt(index, new Matrix4().compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(0.3 * index, 0, turn)), new Vector3(size, size, size)));
    });
    instances.renderOrder = -9;
    instances.frustumCulled = false;
    return instances;
  }, [places, palette, lights]);
  useEffect(
    () => () => {
      mesh.geometry.dispose();
      (mesh.material as { dispose: () => void }).dispose();
      mesh.dispose();
    },
    [mesh],
  );
  return <primitive object={mesh} />;
}

interface BackdropProps {
  palette: StagePalette;
  farNeurons: readonly FarNeuron[];
  /** Number of dust specks. */
  dust: number;
  /** Half the size of the space in which dust floats, around `centre`. */
  centre: Spot;
  room: Spot;
}

/** Draws the background of a stage. */
export function Backdrop({ palette, farNeurons, dust, centre, room }: BackdropProps) {
  const specks = useMemo(() => {
    const random = createRandom(5);
    return Array.from({ length: dust }, () => ({
      home: [0, 1, 2].map((axis) => centre[axis]! + random.between(-1, 1) * room[axis]!) as unknown as Spot,
      phase: random.between(0, 6.28),
      size: random.between(0.03, 0.09) * (random.next() < 0.12 ? 2.4 : 1),
      strength: random.between(0.12, 0.5),
      violet: random.next() < 0.3,
    }));
  }, [dust, centre, room]);

  /** Lets every speck float around its home. */
  const float = (sprites: Sprite[], time: number) =>
    specks.forEach(({ home, phase, size, strength, violet }, index) => {
      const sprite = sprites[index]!;
      sprite.at = [home[0] + Math.sin(time * 0.21 + phase) * 0.4, home[1] + Math.sin(time * 0.16 + phase * 2) * 0.35 + time * 0.012, home[2]];
      sprite.size = size;
      sprite.strength = strength * (0.75 + 0.25 * Math.sin(time * 0.8 + phase * 3)) * (palette.glowing ? 1 : 0.5);
      sprite.color = violet ? palette.secondary : palette.primary;
    });

  return (
    <>
      <Ground palette={palette} />
      <FarNeurons places={farNeurons} palette={palette} />
      <Sprites key={dust} count={dust} palette={palette} update={float} core={0.3} order={-8} />
    </>
  );
}
