/**
 * Draws a grown neuron as living glass: nucleus, cell with a soft halo, and myelin around the axon.
 */
import { useEffect, useMemo } from 'react';
import { BufferAttribute, BufferGeometry, SphereGeometry, type ShaderMaterial } from 'three';
import { createDepthMaterial, createGlass, createHalo, type Lights } from './glowMaterials.ts';
import { NUCLEOLUS, NUCLEUS, ZONES, type NeuronModel } from './neuronModel.ts';
import type { StagePalette } from './palette.ts';

/** Returns a ball that carries the same attributes as a neuron. */
function createBall({ at, radius }: { at: readonly [number, number, number]; radius: number }): BufferGeometry {
  const ball = new SphereGeometry(radius, 36, 24).translate(...at);
  const count = ball.getAttribute('position').count;
  ball.setAttribute('zone', new BufferAttribute(new Float32Array(count).fill(ZONES.soma), 1));
  ball.setAttribute('aura', ball.getAttribute('normal'));
  ball.setAttribute('along', new BufferAttribute(new Float32Array(count), 1));
  ball.setAttribute('lane', new BufferAttribute(new Float32Array(count), 1));
  return ball;
}

interface NeuronCellProps {
  model: NeuronModel;
  lights: Lights;
  /** Lights of the nucleus, which may shine on its own. */
  nucleusLights: Lights;
  palette: StagePalette;
  /** Changes the materials of the cell and its halo before they are first used. Must be stable. */
  adapt?: (material: ShaderMaterial) => void;
}

/** Renders the neuron at the origin. All changes over time come from the lights. */
export function NeuronCell({ model, lights, nucleusLights, palette, adapt }: NeuronCellProps) {
  const shapes = useMemo(() => {
    // The halo shares the vertices of the cell and leaves out the spines.
    const halo = new BufferGeometry();
    for (const [name, attribute] of Object.entries(model.cell.attributes)) halo.setAttribute(name, attribute);
    halo.setIndex(model.cell.index);
    halo.setDrawRange(0, model.limbs);
    return { halo, nucleus: createBall(NUCLEUS), nucleolus: createBall(NUCLEOLUS) };
  }, [model]);

  const materials = useMemo(() => {
    const { body, rim, primary, secondary, signalCore, glowing } = palette;
    const violet = secondary.clone().lerp(body, 0.3);
    const milk = rim.clone().lerp(secondary, 0.5);
    const made = {
      depth: createDepthMaterial(),
      cell: createGlass(lights, palette, { body: body.clone().lerp(primary, 0.25), rim: rim.clone().lerp(primary, 0.4), tint: secondary, density: glowing ? 0.34 : 0.5 }),
      halo: createHalo(lights, palette, { color: primary, swell: 0.24, strength: glowing ? 0.1 : 0.075 }),
      nucleus: createGlass(nucleusLights, palette, { body: violet, rim: secondary.clone().lerp(signalCore, glowing ? 0.35 : 0), tint: secondary, density: glowing ? 0.95 : 1 }),
      nucleolus: createGlass(nucleusLights, palette, { body: glowing ? signalCore : secondary, rim: glowing ? signalCore : secondary, tint: secondary, density: glowing ? 0.8 : 1 }),
      myelin: createGlass(lights, palette, { body: glowing ? milk.clone().multiplyScalar(0.8) : milk.clone().lerp(signalCore, 0.45), rim: milk, tint: secondary, density: glowing ? 0.15 : 0.26 }),
      myelinHalo: createHalo(lights, palette, { color: secondary, swell: 0.16, strength: glowing ? 0.045 : 0.04 }),
    };
    adapt?.(made.cell);
    adapt?.(made.halo);
    return made;
  }, [palette, lights, nucleusLights, adapt]);

  useEffect(() => () => Object.values(shapes).forEach((shape) => shape.dispose()), [shapes]);
  useEffect(() => () => Object.values(materials).forEach((material) => material.dispose()), [materials]);

  return (
    <>
      <mesh geometry={shapes.nucleus} material={materials.nucleus} renderOrder={0} />
      <mesh geometry={shapes.nucleolus} material={materials.nucleolus} renderOrder={1} />
      <mesh geometry={model.cell} material={materials.depth} renderOrder={2} />
      <mesh geometry={model.cell} material={materials.cell} renderOrder={3} />
      <mesh geometry={shapes.halo} material={materials.halo} renderOrder={4} />
      <mesh geometry={model.myelin} material={materials.myelin} renderOrder={5} />
      <mesh geometry={model.myelin} material={materials.myelinHalo} renderOrder={6} />
    </>
  );
}
