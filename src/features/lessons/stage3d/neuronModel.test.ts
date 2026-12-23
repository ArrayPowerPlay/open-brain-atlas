/**
 * Tests for the grown neuron: always the same one, with sound geometry and distances that a signal can follow.
 */
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { growNeuron, ZONES } from './neuronModel.ts';

const options = {
  seed: 7,
  axon: [[2.2, -0.1, 0], [5, -0.8, 0.8], [8, -0.5, -0.4], [10.5, -1.2, 0]],
  sleeves: [[2.6, 4.6], [5.1, 7.1]],
  terminals: 5,
} as const;
const neuron = growNeuron({ ...options, detail: 'full' });

describe('growNeuron', () => {
  it('grows the same neuron from the same seed, and another one from another seed', () => {
    const positions = (seed: number) => [...growNeuron({ ...options, seed, detail: 'light' }).cell.getAttribute('position').array.slice(0, 3000)];
    expect(positions(7)).toEqual(positions(7));
    expect(positions(8)).not.toEqual(positions(7));
  });

  it.each(['cell', 'myelin'] as const)('has only real numbers and unit normals in the %s', (name) => {
    const { attributes, index } = neuron[name];
    for (const attribute of Object.values(attributes)) expect([...attribute.array].every(Number.isFinite)).toBe(true);
    const { normal, position } = attributes;
    for (let item = 0; item < normal!.count; item += 7) {
      expect(Math.hypot(normal!.getX(item), normal!.getY(item), normal!.getZ(item))).toBeCloseTo(1, 2);
    }
    expect(Math.max(...index!.array.slice(0, 5000))).toBeLessThan(position!.count);
  });

  it.each(['cell', 'myelin'] as const)('turns the front of nearly all triangles of the %s outwards', (name) => {
    const { attributes, index } = neuron[name];
    const at = (attribute: 'position' | 'normal', item: number) => new Vector3().fromBufferAttribute(attributes[attribute]!, item);
    let outwards = 0;
    for (let corner = 0; corner < index!.count; corner += 3) {
      const [a, b, c] = [0, 1, 2].map((offset) => index!.getX(corner + offset)) as [number, number, number];
      const front = at('position', b).sub(at('position', a)).cross(at('position', c).sub(at('position', a)));
      if (front.dot(at('normal', a).add(at('normal', b)).add(at('normal', c))) >= 0) outwards += 1;
    }
    expect(outwards / (index!.count / 3)).toBeGreaterThan(0.97);
  });

  it('counts the way of a signal: negative in the dendrites, rising along the axon to the terminals', () => {
    const { zone, along } = neuron.cell.attributes;
    for (let item = 0; item < zone!.count; item += 1) {
      if (zone!.getX(item) === ZONES.dendrites) expect(along!.getX(item)).toBeLessThan(0);
      if (zone!.getX(item) === ZONES.axon) expect(along!.getX(item)).toBeGreaterThan(1);
    }
    expect(neuron.reach.dendrites).toBeLessThan(-3);
    expect(neuron.reach.terminals).toBeGreaterThan(neuron.reach.axon);
  });

  it('is much lighter for small devices', () => {
    const light = growNeuron({ ...options, detail: 'light' });
    expect(light.cell.index!.count).toBeLessThan(neuron.cell.index!.count * 0.55);
  });
});
