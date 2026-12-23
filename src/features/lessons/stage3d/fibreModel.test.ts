/**
 * Tests for the axon seen from close by and the cell that wraps it: always the same shapes, sound geometry, myelin that
 * leaves the nodes free, and a wrapping arm that lies on the myelin.
 */
import { Vector3, type BufferGeometry } from 'three';
import { describe, expect, it } from 'vitest';
import { growFibre, growWrappingCell } from './fibreModel.ts';
import { ZONES } from './neuronModel.ts';

const options = {
  seed: 5, start: -4, radius: 0.25, terminals: 3,
  line: [[-4, 0, 0], [0, 0.4, 0.2], [4, 0, 0]],
  sheaths: { spans: [[-3, -0.2], [0.2, 3]], radius: 0.55 },
} as const;
const fibre = growFibre({ ...options, detail: 'full' });
const wraps = { axonAt: fibre.axonAt, from: 1, to: 2, radius: 0.55 };
const cell = growWrappingCell({ seed: 2, detail: 'full', at: [1, -2.4, -1], size: 0.6, wraps, others: [[-1, -0.3, 0], [1, 0, -0.4]] });

/** Returns the share of triangles whose front looks the same way as their normals. */
function outwardShare({ attributes: { position, normal }, index }: BufferGeometry): number {
  const read = (attribute: typeof position, item: number) => new Vector3().fromBufferAttribute(attribute!, item);
  let outwards = 0;
  for (let corner = 0; corner < index!.count; corner += 3) {
    const [a, b, c] = [0, 1, 2].map((offset) => index!.getX(corner + offset)) as [number, number, number];
    const front = read(position, b).sub(read(position, a)).cross(read(position, c).sub(read(position, a)));
    if (front.dot(read(normal, a).add(read(normal, b)).add(read(normal, c))) >= 0) outwards += 1;
  }
  return outwards / (index!.count / 3);
}

describe.each([['axon', fibre.axon], ['myelin', fibre.myelin], ['wrapping cell', cell]] as const)('the %s', (_, shape) => {
  it('has only real numbers, unit normals, and triangles that face outwards', () => {
    for (const attribute of Object.values(shape.attributes)) expect([...attribute.array].every(Number.isFinite)).toBe(true);
    const { normal } = shape.attributes;
    for (let item = 0; item < normal!.count; item += 5) {
      expect(Math.hypot(normal!.getX(item), normal!.getY(item), normal!.getZ(item))).toBeCloseTo(1, 2);
    }
    expect(outwardShare(shape)).toBeGreaterThan(0.97);
  });
});

describe('growFibre', () => {
  it('grows the same axon every time, and a much lighter one for small devices', () => {
    const light = growFibre({ ...options, detail: 'light' });
    expect([...growFibre({ ...options, detail: 'light' }).axon.getAttribute('position').array]).toEqual([...light.axon.getAttribute('position').array]);
    expect(light.axon.index!.count + light.myelin.index!.count).toBeLessThan((fibre.axon.index!.count + fibre.myelin.index!.count) * 0.55);
  });

  it('counts the way of a signal from the start through to the bulbs', () => {
    const { zone, along, position } = fibre.axon.attributes;
    for (let item = 0; item < zone!.count; item += 1) {
      if (zone!.getX(item) !== ZONES.axon) continue;
      expect(Math.abs(along!.getX(item) - position!.getX(item))).toBeLessThan(0.6);
    }
    expect(fibre.reach.terminals).toBeGreaterThan(fibre.reach.axon + 1);
    expect(fibre.bulbs).toHaveLength(6);
  });

  it('leaves the gap between two pieces of myelin free', () => {
    const { along } = fibre.myelin.attributes;
    for (let item = 0; item < along!.count; item += 1) expect(Math.abs(along!.getX(item))).toBeGreaterThanOrEqual(0.199);
  });

  it('keeps the outermost layer of myelin together, for the halo', () => {
    const { start, count } = fibre.outerLayer;
    for (let item = start; item < start + count; item += 1) expect(fibre.myelin.getAttribute('lane').getX(fibre.myelin.index!.getX(item))).toBe(1);
  });
});

describe('growWrappingCell', () => {
  it('winds an arm all the way around the myelin, close to its surface', () => {
    const { position } = cell.attributes;
    const sides = new Set<number>();
    for (let item = 0; item < position!.count; item += 1) {
      const point = new Vector3().fromBufferAttribute(position!, item);
      if (point.x < 1.1 || point.x > 1.9) continue;
      const outward = point.clone().sub(fibre.axonAt(point.x));
      const distance = Math.hypot(outward.y, outward.z);
      if (distance > 0.72) continue;
      expect(distance).toBeGreaterThan(0.4);
      sides.add(Math.floor(((Math.atan2(outward.y, outward.z) + Math.PI) / (Math.PI * 2)) * 7.999));
    }
    expect(sides.size).toBe(8);
  });
});
