/**
 * Sculpts soft closed bodies, such as a hand, from a distance field: a function that tells how far a place is from the
 * surface, negative inside. Parts are melted together with `blend`, and `sculpt` lays an even net over the result
 * ("surface nets"): closed, without seams, with normals from the slope of the field, so nothing shows how it was put
 * together. The geometry carries the attributes that glowMaterials.ts reads.
 */
import { BufferAttribute, BufferGeometry } from 'three';
import { clamp01, keyframes, mix } from '../drawing/motion.ts';
import type { Spot } from './cameraPath.ts';

/** Distance from a place to a surface, negative inside. It must not grow faster than about 1.4 per unit of length. */
export type Field = (x: number, y: number, z: number) => number;

/** Joins two distances so that surfaces closer than `reach` melt together. */
export function blend(first: number, second: number, reach: number): number {
  const overlap = Math.max(reach - Math.abs(first - second), 0);
  return Math.min(first, second) - (overlap * overlap) / (4 * reach);
}

/** A tapering limb through some places, with a radius at each of them. */
export function limb(places: readonly (readonly [...Spot, number])[]): Field {
  // Start, way, radius and its growth of every piece in one row of numbers: this is measured a million times.
  const row = new Float64Array(places.slice(1).flatMap(([tx, ty, tz, end], index) => {
    const [x, y, z, start] = places[index]!;
    const [wx, wy, wz] = [tx - x, ty - y, tz - z];
    return [x, y, z, wx, wy, wz, 1 / (wx * wx + wy * wy + wz * wz), start, end - start];
  }));
  return (x, y, z) => {
    let nearest = Infinity;
    for (let at = 0; at < row.length; at += 9) {
      const px = x - row[at]!;
      const py = y - row[at + 1]!;
      const pz = z - row[at + 2]!;
      const wx = row[at + 3]!;
      const wy = row[at + 4]!;
      const wz = row[at + 5]!;
      const share = Math.min(1, Math.max(0, (px * wx + py * wy + pz * wz) * row[at + 6]!));
      const dx = px - wx * share;
      const dy = py - wy * share;
      const dz = pz - wz * share;
      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz) - row[at + 7]! - row[at + 8]! * share;
      if (distance < nearest) nearest = distance;
    }
    return nearest;
  };
}

/**
 * A straight limb whose radius swells and tapers smoothly: `radii` gives it at shares of the way (0 to 1). Unlike `limb`
 * it has no rings where two pieces meet, which would show as beads in the reflections of a large smooth shape.
 */
export function taper([x, y, z]: Spot, to: Spot, radii: readonly (readonly [share: number, radius: number])[]): Field {
  const [wx, wy, wz] = [to[0] - x, to[1] - y, to[2] - z];
  const square = wx * wx + wy * wy + wz * wz;
  const radiusAt = keyframes(radii);
  const table = Float64Array.from({ length: 257 }, (_, item) => radiusAt(item / 256));
  return (px, py, pz) => {
    const share = clamp01(((px - x) * wx + (py - y) * wy + (pz - z) * wz) / square);
    const dx = px - x - wx * share;
    const dy = py - y - wy * share;
    const dz = pz - z - wz * share;
    const item = Math.min(255, Math.floor(share * 256));
    return Math.sqrt(dx * dx + dy * dy + dz * dz) - mix(table[item]!, table[item + 1]!, share * 256 - item);
  };
}

/** An egg shape with half axes along x, y and z. */
export const egg = ([cx, cy, cz]: Spot, [rx, ry, rz]: Spot): Field => (x, y, z) => {
  const dx = (x - cx) / rx;
  const dy = (y - cy) / ry;
  const dz = (z - cz) / rz;
  const scaled = Math.sqrt(dx * dx + dy * dy + dz * dz);
  const slope = Math.sqrt((dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2);
  return slope < 1e-6 ? -Math.min(rx, ry, rz) : (scaled * (scaled - 1)) / slope;
};

/** Gives a flat outline thickness: `half` to each side of z = 0, with edges rounded by `round`. */
export function slab(outline: number, z: number, half: number, round: number): number {
  const aside = outline + round;
  const above = Math.abs(z) - half + round;
  return Math.min(Math.max(aside, above), 0) + Math.sqrt(Math.max(aside, 0) ** 2 + Math.max(above, 0) ** 2) - round;
}

/** What the lights see at a place of the surface, see glowMaterials.ts. */
export type Tag = (x: number, y: number, z: number) => { zone?: number; along?: number };

export interface SculptOptions {
  /** Corners of a box that holds the whole body with a little room around it. */
  from: Spot;
  to: Spot;
  /** Width of the net's meshes. */
  cell: number;
  tag?: Tag;
}

/** Cells per side of a block that is skipped as a whole when the surface is far away. */
const BLOCK = 4;
/** Corners of a cell, and of a tetrahedron for measuring a slope. */
const CORNERS = [0, 1, 2, 3, 4, 5, 6, 7].map((bits) => [bits & 1, (bits >> 1) & 1, (bits >> 2) & 1] as const);
const TETRAHEDRON = [[1, -1, -1], [-1, -1, 1], [-1, 1, -1], [1, 1, 1]] as const;
/** The twelve edges of a cell as pairs of corners. */
const EDGES = CORNERS.flatMap((_, corner) => [1, 2, 4].filter((bit) => !(corner & bit)).map((bit) => [corner, corner | bit] as const));

/** Lays a closed smooth net over the surface of a field. This takes a noticeable moment, so do it once. */
export function sculpt(field: Field, { from, to, cell, tag }: SculptOptions): BufferGeometry {
  const cells = [0, 1, 2].map((axis) => Math.ceil((to[axis]! - from[axis]!) / cell / BLOCK) * BLOCK);
  const [nx, ny, nz] = [cells[0]! + 1, cells[1]! + 1, cells[2]! + 1];
  const strides = [1, nx, nx * ny] as const;
  /** Steps from a cell's lowest corner to all its corners. */
  const offsets = CORNERS.map(([x, y, z]) => x * strides[0] + y * strides[1] + z * strides[2]);
  const values = new Float32Array(nx * ny * nz).fill(NaN);
  const position: number[] = [];
  const normal: number[] = [];
  /** Number of the vertex in each cell, by the cell's lowest corner. */
  const vertices = new Map<number, number>();
  const probe = cell * 0.4;
  const slope: [number, number, number] = [0, 0, 0];

  /** Measures the slope of the field at a place into `slope`. */
  const measureSlope = (x: number, y: number, z: number) => {
    slope.fill(0);
    for (const corner of TETRAHEDRON) {
      const distance = field(x + corner[0] * probe, y + corner[1] * probe, z + corner[2] * probe) / (4 * probe);
      slope[0] += corner[0] * distance;
      slope[1] += corner[1] * distance;
      slope[2] += corner[2] * distance;
    }
  };

  /** Puts a vertex into a cell that the surface crosses: between the crossings, then pulled onto the surface. */
  const addVertex = (i: number, j: number, k: number, corner: number) => {
    // Most cells lie wholly inside or outside. Find that out first, without making any object.
    let inside = 0;
    for (const offset of offsets) if (values[corner + offset]! < 0) inside += 1;
    if (inside === 0 || inside === 8) return;
    const middle: [number, number, number] = [0, 0, 0];
    let crossings = 0;
    for (const [a, b] of EDGES) {
      const first = values[corner + offsets[a]!]!;
      const second = values[corner + offsets[b]!]!;
      if (first < 0 === second < 0) continue;
      const share = first / (first - second);
      for (const axis of [0, 1, 2] as const) middle[axis] += mix(CORNERS[a]![axis], CORNERS[b]![axis], share);
      crossings += 1;
    }
    let [x, y, z] = [from[0] + (i + middle[0] / crossings) * cell, from[1] + (j + middle[1] / crossings) * cell, from[2] + (k + middle[2] / crossings) * cell];
    measureSlope(x, y, z);
    const steep = Math.hypot(...slope) || 1;
    const step = Math.max(-0.4 * cell, Math.min(0.4 * cell, field(x, y, z) / Math.max(steep, 0.2))) / steep;
    x -= slope[0] * step;
    y -= slope[1] * step;
    z -= slope[2] * step;
    measureSlope(x, y, z);
    const length = Math.hypot(...slope) || 1;
    vertices.set(corner, position.length / 3);
    position.push(x, y, z);
    normal.push(slope[0] / length, slope[1] / length, slope[2] / length);
  };

  // Measure only near the surface.
  const near: (readonly [number, number, number])[] = [];
  const reach = BLOCK * cell * 0.87 * 1.45;
  for (let k = 0; k < cells[2]!; k += BLOCK) {
    for (let j = 0; j < cells[1]!; j += BLOCK) {
      for (let i = 0; i < cells[0]!; i += BLOCK) {
        const half = BLOCK / 2;
        if (Math.abs(field(from[0] + (i + half) * cell, from[1] + (j + half) * cell, from[2] + (k + half) * cell)) > reach) continue;
        near.push([i, j, k]);
        for (let c = k; c <= k + BLOCK; c += 1) {
          for (let b = j; b <= j + BLOCK; b += 1) {
            for (let a = i; a <= i + BLOCK; a += 1) {
              const item = a + b * strides[1] + c * strides[2];
              if (Number.isNaN(values[item])) values[item] = field(from[0] + a * cell, from[1] + b * cell, from[2] + c * cell);
            }
          }
        }
      }
    }
  }
  const eachCell = (visit: (i: number, j: number, k: number, corner: number) => void) => {
    for (const [i, j, k] of near) {
      for (let c = k; c < k + BLOCK; c += 1) {
        for (let b = j; b < j + BLOCK; b += 1) {
          for (let a = i; a < i + BLOCK; a += 1) visit(a, b, c, a + b * strides[1] + c * strides[2]);
        }
      }
    }
  };
  eachCell(addVertex);

  // Every edge of the grid that crosses the surface becomes a small square between the four cells around it.
  const index: number[] = [];
  eachCell((_i, _j, _k, corner) => {
    const here = values[corner]!;
    for (let axis = 0; axis < 3; axis += 1) {
      if (here < 0 === values[corner + strides[axis]!]! < 0) continue;
      const [u, v] = [strides[(axis + 1) % 3]!, strides[(axis + 2) % 3]!];
      const [a, b, c, d] = [vertices.get(corner - u - v), vertices.get(corner - v), vertices.get(corner), vertices.get(corner - u)];
      if (a === undefined || b === undefined || c === undefined || d === undefined) continue;
      if (here < 0) index.push(a, b, c, a, c, d);
      else index.push(a, c, b, a, d, c);
    }
  });

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3));
  geometry.setAttribute('aura', geometry.getAttribute('normal'));
  geometry.setIndex(index);
  return tagged(geometry, tag);
}

/** Adds what the lights read to a geometry that has positions, normals and `aura`. */
export function tagged(geometry: BufferGeometry, tag: Tag = () => ({})): BufferGeometry {
  const places = geometry.getAttribute('position');
  const [zones, alongs] = [new Float32Array(places.count), new Float32Array(places.count)];
  for (let item = 0; item < places.count; item += 1) {
    const { zone = 0, along = 0 } = tag(places.getX(item), places.getY(item), places.getZ(item));
    zones[item] = zone;
    alongs[item] = along;
  }
  geometry.setAttribute('zone', new BufferAttribute(zones, 1));
  geometry.setAttribute('along', new BufferAttribute(alongs, 1));
  geometry.setAttribute('lane', new BufferAttribute(new Float32Array(places.count).fill(0.5), 1));
  geometry.computeBoundingSphere();
  return geometry;
}
