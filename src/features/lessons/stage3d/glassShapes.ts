/**
 * Shapes of living glass besides whole neurons: smooth surfaces given by a formula, balls, and star-shaped cells whose
 * arms melt into their body. They carry the attributes that glowMaterials.ts reads:
 * - `zone`: index of the brightness that applies, see `levels`; values in between blend two of them
 * - `along`: how far along the shape a signal is when it passes
 * - `aura`: where the halo swells to
 * - `lane`: not used by these shapes, always 0
 */
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, SphereGeometry, Vector3 } from 'three';
import { clamp01, ease, mix } from '../drawing/motion.ts';
import type { Spot } from './cameraPath.ts';

/** One point of a surface: where it is, and what lights see there. */
export interface SurfacePoint {
  at: Vector3;
  zone: number;
  along: number;
}

/** Adds the attributes that all glass needs and that these shapes leave at their default. */
function complete(geometry: BufferGeometry, zone: Float32Array, along: Float32Array): BufferGeometry {
  geometry.setAttribute('zone', new BufferAttribute(zone, 1));
  geometry.setAttribute('along', new BufferAttribute(along, 1));
  geometry.setAttribute('lane', new BufferAttribute(new Float32Array(zone.length), 1));
  geometry.computeBoundingSphere();
  return geometry;
}

/**
 * Builds a closed tube-like surface from a formula. `down` holds the positions of the rings (any numbers that the formula
 * understands), and `around` runs from 0 to 2π. Normals come from the slope of the formula, so rings may be far apart.
 */
export function createSurface(down: readonly number[], sides: number, formula: (down: number, around: number) => SurfacePoint): BufferGeometry {
  const row = sides + 1;
  const count = down.length * row;
  const [position, normal, zone, along] = [new Float32Array(count * 3), new Float32Array(count * 3), new Float32Array(count), new Float32Array(count)];
  const index: number[] = [];
  const [one, other] = [new Vector3(), new Vector3()];
  const [first, last] = [down[0]!, down.at(-1)!];
  const reach = 1e-3;
  down.forEach((place, ring) => {
    for (let side = 0; side < row; side += 1) {
      const angle = (side / sides) * Math.PI * 2;
      const item = ring * row + side;
      const point = formula(place, angle);
      point.at.toArray(position, item * 3);
      zone[item] = point.zone;
      along[item] = point.along;
      // At the very tip the ring is a single point, where the slope is taken a little further on.
      const inside = Math.min(last - reach, Math.max(first + reach * 4, place));
      one.subVectors(formula(inside + reach, angle).at, formula(inside - reach, angle).at);
      other.subVectors(formula(inside, angle + reach).at, formula(inside, angle - reach).at);
      one.cross(other).normalize().toArray(normal, item * 3);
      if (ring > 0 && side > 0) {
        const [a, b, c, d] = [item - row - 1, item - row, item - 1, item];
        index.push(a, c, b, b, c, d);
      }
    }
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('normal', new BufferAttribute(normal, 3));
  geometry.setAttribute('aura', geometry.getAttribute('normal'));
  geometry.setIndex(index);
  return complete(geometry, zone, along);
}

/** Creates a ball of glass around the origin. */
export function createBall(radius: number, [across, down]: readonly [number, number], centre: Spot = [0, 0, 0]): BufferGeometry {
  const ball = new SphereGeometry(radius, across, down).translate(...centre);
  const count = ball.getAttribute('position').count;
  ball.setAttribute('aura', ball.getAttribute('normal'));
  return complete(ball, new Float32Array(count), new Float32Array(count));
}

/** An arm of a star-shaped cell: the places it passes, and how thick it is at its start and at its end. */
export interface Arm {
  places: readonly Spot[];
  from: number;
  to: number;
  /** Extra thickness at the very end, for a foot that rests on something. */
  foot?: number;
}

/** A straight piece of an arm. */
interface Piece {
  from: Vector3;
  to: Vector3;
  start: number;
  end: number;
}

/** How far apart two surfaces may be to melt together. */
const MELT = 0.34;

/** Joins two distances so that the surfaces melt together where they are close. */
function melt(first: number, second: number): number {
  const overlap = Math.max(MELT - Math.abs(first - second), 0) / MELT;
  return Math.min(first, second) - (overlap * overlap * MELT) / 4;
}

/** Corners of a tetrahedron, to measure a slope with four samples. */
const CORNERS = [[1, -1, -1], [-1, -1, 1], [-1, 1, -1], [1, 1, 1]] as const;

/** Grows a star-shaped cell: a round body with tapering arms that melt into it and into one another. */
export function growStar(body: { at: Spot; radius: number }, arms: readonly Arm[], { sides, step, ball }: { sides: number; step: number; ball: readonly [number, number] }): BufferGeometry {
  const centre = new Vector3(...body.at);
  const lines = arms.map(({ places, from, to, foot = 0 }) => {
    const line = new CatmullRomCurve3(places.map((place) => new Vector3(...place)), false, 'centripetal');
    const points = line.getSpacedPoints(Math.max(4, Math.ceil(line.getLength() / step)));
    const radii = points.map((_, item) => {
      const share = item / (points.length - 1);
      return mix(from, to, share ** 0.7) * (1 + 0.08 * Math.sin(item * 1.3 + from * 60)) + foot * ease(clamp01((share - 0.72) / 0.28));
    });
    return { points, radii };
  });
  const chains: Piece[][] = lines.map(({ points, radii }) =>
    points.slice(1).map((to, item) => ({ from: points[item]!, to, start: radii[item]!, end: radii[item + 1]! })),
  );

  /** Returns a function that gives the distance to the common surface near a place. */
  const near = (place: Vector3, size: number) => {
    const close = chains
      .map((chain) => chain.filter(({ from, to, start }) => from.distanceTo(place) < size + start + MELT + from.distanceTo(to)))
      .filter((chain) => chain.length > 0);
    return ({ x, y, z }: Vector3): number => {
      // This runs very often while a cell grows, so it makes no objects.
      let result = Math.sqrt((x - centre.x) ** 2 + (y - centre.y) ** 2 + (z - centre.z) ** 2) - body.radius;
      for (const chain of close) {
        let nearest = Infinity;
        for (const { from, to, start, end } of chain) {
          const [dx, dy, dz] = [to.x - from.x, to.y - from.y, to.z - from.z];
          const [px, py, pz] = [x - from.x, y - from.y, z - from.z];
          const share = clamp01((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz));
          nearest = Math.min(nearest, Math.sqrt((px - dx * share) ** 2 + (py - dy * share) ** 2 + (pz - dz * share) ** 2) - mix(start, end, share));
        }
        result = melt(result, nearest);
      }
      return result;
    };
  };

  const [position, normals, along, index] = [[] as number[], [] as number[], [] as number[], [] as number[]];
  const probe = new Vector3();
  /** Pulls a point onto the common surface and adds it with its normal. */
  const settle = (measure: (point: Vector3) => number, point: Vector3, outward: Vector3) => {
    const normal = outward.clone();
    for (let round = 0; round < 3 && measure(point) > -0.5; round += 1) {
      normal.set(0, 0, 0);
      for (const [x, y, z] of CORNERS) {
        const distance = measure(probe.set(point.x + x * 0.01, point.y + y * 0.01, point.z + z * 0.01));
        normal.set(normal.x + x * distance, normal.y + y * distance, normal.z + z * distance);
      }
      normal.normalize();
      if (round < 2) point.addScaledVector(normal, -measure(point));
    }
    position.push(point.x, point.y, point.z);
    normals.push(normal.x, normal.y, normal.z);
    along.push(point.distanceTo(centre));
  };

  const source = new SphereGeometry(1, ...ball);
  const places = source.getAttribute('position');
  for (let item = 0; item < places.count; item += 1) {
    const outward = new Vector3().fromBufferAttribute(places, item);
    const point = centre.clone().addScaledVector(outward, body.radius);
    settle(near(point, 0.3), point, outward);
  }
  index.push(...source.index!.array);
  source.dispose();

  for (const { points, radii } of lines) {
    const axis = new Vector3(0.31, 0.2, 0.93);
    let previous: number | undefined;
    /** Adds one ring around the middle line. */
    const ring = (at: Vector3, tangent: Vector3, radius: number) => {
      axis.addScaledVector(tangent, -axis.dot(tangent)).normalize();
      const second = new Vector3().crossVectors(tangent, axis);
      const measure = near(at, radius + 0.1);
      const start = position.length / 3;
      for (let side = 0; side < sides; side += 1) {
        const angle = (side / sides) * Math.PI * 2;
        const outward = axis.clone().multiplyScalar(Math.cos(angle)).addScaledVector(second, Math.sin(angle));
        settle(measure, at.clone().addScaledVector(outward, radius), outward);
      }
      if (previous !== undefined) {
        for (let side = 0; side < sides; side += 1) {
          const next = (side + 1) % sides;
          index.push(previous + side, previous + next, start + side, start + side, previous + next, start + next);
        }
      }
      previous = start;
    };
    const tangent = new Vector3();
    points.forEach((point, item) => {
      tangent.subVectors(points[Math.min(points.length - 1, item + 1)]!, points[Math.max(0, item - 1)]!).normalize();
      ring(point, tangent, radii[item]!);
    });
    const [tip, radius] = [points.at(-1)!, radii.at(-1)!];
    for (const share of [0.5, 0.86, 0.995]) ring(tip.clone().addScaledVector(tangent, radius * share), tangent, radius * Math.sqrt(1 - share ** 2));
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3));
  geometry.setAttribute('aura', geometry.getAttribute('normal'));
  geometry.setIndex(index);
  return complete(geometry, new Float32Array(along.length), new Float32Array(along));
}
