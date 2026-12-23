/**
 * An axon that branches again and again into a wide crown, as that of a neuron that speaks to many others at once.
 * Pass the result to `growNeuron` as `ending`. Small bulbs, from which messengers leave, sit at the tips and, like beads
 * on a string, along the outer branches.
 */
import { Vector3 } from 'three';
import { clamp01, ease, mix } from '../drawing/motion.ts';
import { distances, smoothLine, tangentAt, ZONES, type AxonEnd, type Bulb, type GrowEnding, type Limb } from './neuronModel.ts';

/** These thin limbs bend little, so their rings may stand farther apart than those of the rest. */
const COARSER = 1.5;

export interface ArborLook {
  /** Angles, in radians, at which the main branches leave the axon, up being positive. */
  boughs: readonly number[];
  /** Length of a limb at each level of branching. The number of entries is the number of levels. */
  lengths: readonly number[];
  /** Angle between the two limbs of a fork at each level, starting with the second. */
  forks: readonly number[];
}

/** Returns a function that grows such a crown. The axon should end roughly along x; the crown spreads mostly in height. */
export function createArbor({ boughs, lengths, forks }: ArborLook): GrowEnding {
  return ({ random, at, radius, along, step }: AxonEnd) => {
    const limbs: Limb[] = [];
    const bulbs: Bulb[] = [];
    const last = lengths.length - 1;

    /** Grows one limb and all that branch off it. `angle` is its direction in the plane of the picture. */
    const grow = (start: Vector3, heading: Vector3, angle: number, depth: number, level: number, from: number, way: number) => {
      const length = lengths[level]! * random.between(0.85, 1.15);
      const direction = new Vector3(Math.cos(angle), Math.sin(angle), depth).normalize();
      const current = heading.clone();
      const places = [start.clone()];
      for (let piece = 0; piece < 5; piece += 1) {
        current.lerp(direction, 0.45).addScaledVector(random.direction(), 0.13).normalize();
        places.push(places.at(-1)!.clone().addScaledVector(current, length / 5));
      }
      const points = smoothLine(places, step * COARSER);
      const ways = distances(points, way);
      const to = level === last ? 0.034 : from * 0.74;
      limbs.push({
        points,
        radii: ways.map((distance) => mix(from, to, ((distance - way) / (ways.at(-1)! - way)) ** 0.7)),
        along: ways,
        zones: ways.map((distance) => mix(ZONES.axon, ZONES.terminals, ease(clamp01((distance - along) / 1.6)))),
        lane: 0.5,
      });
      const end = points.at(-1)!;
      const bulbHere = (item: number, size: number) => bulbs.push({ centre: points[item]!, radius: size, along: ways[item]! });
      if (level === last) {
        bulbHere(points.length - 1, random.between(0.12, 0.16));
        return;
      }
      if (level === last - 1) bulbHere(Math.floor(points.length * random.between(0.45, 0.65)), random.between(0.1, 0.125));
      const next = tangentAt(points, points.length - 1);
      const apart = forks[level]! * random.between(0.8, 1.2);
      const lean = random.between(-0.12, 0.12);
      const deep = random.between(0.2, 0.45) * (random.next() < 0.5 ? 1 : -1);
      grow(end, next, angle + apart / 2 + lean, depth * 0.6 + deep, level + 1, to * 0.92, ways.at(-1)!);
      grow(end, next, angle - apart / 2 + lean, depth * 0.6 - deep, level + 1, to * 0.92, ways.at(-1)!);
    };

    const heading = new Vector3(1, 0, 0);
    boughs.forEach((angle, item) => grow(at, heading, angle, item % 2 === 0 ? 0.25 : -0.25, 0, radius * 0.72, along));
    return { limbs, bulbs };
  };
}
