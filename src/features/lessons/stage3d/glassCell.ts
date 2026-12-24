/**
 * Builds a glass cell of any shape from a plan: a body of any proportions, and tapering strands that melt into it. It is
 * the light-weight sister of `growNeuron`: that one always makes the same textbook neuron, this one turns whatever
 * middle lines it is given into a surface, and spends few triangles on thin twigs. That makes it fit for several cells in
 * one picture and for crowns with hundreds of twigs.
 *
 * The geometry carries the attributes of neuronModel.ts (`zone`, `along`, `aura`, `lane`). Several plans can be written
 * into one mesh, which is then drawn at once.
 */
import { SphereGeometry, Vector3 } from 'three';
import { clamp01, ease, mix } from '../drawing/motion.ts';
import { crossAxes, melt, settle, tangentAt, ZONES, type Mesh } from './neuronModel.ts';
import type { Random } from './random.ts';

/** A tapering tube with what a signal sees at each of its points. */
export interface Strand {
  points: readonly Vector3[];
  radii: readonly number[];
  along: readonly number[];
  zones: readonly number[];
  /** Radius of a ball at the end; without it the end is simply round. */
  bulb?: number;
}

/** The body: the common hull of two balls. Two equal balls close together make a round one, a small one on top a cone. */
export interface Body {
  from: Vector3;
  to: Vector3;
  start: number;
  end: number;
  /** Value of `along` everywhere on the body. */
  along: number;
}

export interface CellPlan {
  body?: Body;
  strands: readonly Strand[];
}

/** How fine the surface is. */
export interface Fineness {
  /** Points around and down the body. */
  body: readonly [across: number, down: number];
  /** Corners of the thinnest and of the thickest strands. */
  sides: readonly [thin: number, thick: number];
}

/** How far around the body surfaces melt together, and how deep inside a strand the surface of the body is not needed. */
const BODY_MELT = 0.5;
const COVERED = 0.24;
/** Strands thinner than this simply stick in each other: at that size nobody sees the seam. */
const THIN = 0.055;

/** A straight piece of a strand, laid out for speed: distances are measured very often. */
interface Piece {
  strand: number;
  from: Vector3;
  x: number;
  y: number;
  z: number;
  inverse: number;
  start: number;
  end: number;
  /** Radius of a ball around `from` that holds the whole piece. */
  size: number;
}

/** Cuts a strand into pieces. */
const cut = ({ points, radii }: Pick<Strand, 'points' | 'radii'>, strand: number): Piece[] =>
  points.slice(1).map((to, index) => {
    const from = points[index]!;
    const [x, y, z] = [to.x - from.x, to.y - from.y, to.z - from.z];
    const squared = Math.max(1e-9, x * x + y * y + z * z);
    const [start, end] = [radii[index]!, radii[index + 1]!];
    return { strand, from, x, y, z, inverse: 1 / squared, start, end, size: Math.sqrt(squared) + Math.max(start, end) };
  });

/** Returns the distance from a point to a piece, negative inside. Makes no objects. */
function toPiece(point: Vector3, piece: Piece): number {
  const px = point.x - piece.from.x;
  const py = point.y - piece.from.y;
  const pz = point.z - piece.from.z;
  const share = Math.min(1, Math.max(0, (px * piece.x + py * piece.y + pz * piece.z) * piece.inverse));
  const x = px - piece.x * share;
  const y = py - piece.y * share;
  const z = pz - piece.z * share;
  return Math.sqrt(x * x + y * y + z * z) - piece.start - (piece.end - piece.start) * share;
}

/** Writes a planned cell into a mesh. */
export function addCell(mesh: Mesh, { body, strands }: CellPlan, { body: [across, down], sides: [thin, thick] }: Fineness) {
  const pieces = strands.flatMap(cut);
  const hull = body && cut({ points: [body.from, body.to], radii: [body.start, body.end] }, -1)[0]!;

  /** Returns the pieces of strands that matter near a place. */
  const around = (place: Vector3, room: number) => pieces.filter(({ from, size }) => from.distanceToSquared(place) < (size + room) ** 2);

  /** Returns a function that measures the distance to the common surface near a place. Strands melt within `reach`. */
  const near = (place: Vector3, size: number, reach: number) => {
    const withBody = hull !== undefined && toPiece(place, hull) < size + BODY_MELT;
    const close = around(place, size + (withBody ? BODY_MELT : reach));
    return (point: Vector3) => {
      let result = Infinity;
      let nearest = Infinity;
      let strand = -1;
      for (const piece of close) {
        // Of a strand only the nearest piece counts.
        if (piece.strand !== strand) {
          if (nearest !== Infinity) result = melt(result, nearest, reach);
          nearest = Infinity;
          strand = piece.strand;
        }
        nearest = Math.min(nearest, toPiece(point, piece));
      }
      if (nearest !== Infinity) result = melt(result, nearest, reach);
      return withBody ? melt(result, toPiece(point, hull), BODY_MELT) : result;
    };
  };

  if (body && hull) {
    const ball = new SphereGeometry(1, across, down);
    const source = ball.getAttribute('position');
    const first = mesh.zone.length;
    const middle = body.from.clone().lerp(body.to, 0.3);
    const covered: boolean[] = [];
    for (let item = 0; item < source.count; item += 1) {
      const outward = new Vector3().fromBufferAttribute(source, item);
      const point = outward.clone().multiplyScalar(body.start).add(middle);
      const depth = Math.max(0, ...around(point, 0).map((piece) => -toPiece(point, piece))) / COVERED;
      covered.push(depth > 1);
      const normal = settle(near(point, 0.4, 0.16), point, outward);
      mesh.add(point, normal, ZONES.soma, body.along, 0.5, normal.clone().multiplyScalar(1 - ease(clamp01(depth))));
    }
    const corners = ball.index!.array;
    for (let corner = 0; corner < corners.length; corner += 3) {
      const triangle = [corners[corner]!, corners[corner + 1]!, corners[corner + 2]!];
      if (!triangle.every((item) => covered[item])) mesh.index.push(...triangle.map((item) => first + item));
    }
    ball.dispose();
  }

  for (const { points, radii, along, zones, bulb } of strands) {
    const widest = Math.max(...radii);
    const sides = Math.round(mix(thin, thick, ease(clamp01((widest - 0.04) / 0.26))));
    const last = points.length - 1;
    let previous: number | undefined;
    let axis: Vector3 | undefined;
    /** Adds one ring around the middle line. `lean` turns its surface towards the end of the strand. */
    const ring = (centre: Vector3, tangent: Vector3, radius: number, item: number, lean = 0) => {
      // Carry the first direction along, so that the tube does not twist.
      axis = axis ? axis.addScaledVector(tangent, -axis.dot(tangent)).normalize() : crossAxes(tangent)[0];
      const second = new Vector3().crossVectors(tangent, axis);
      const atBody = hull !== undefined && toPiece(centre, hull) < radius + BODY_MELT;
      const measure = atBody || (radius > THIN && lean === 0) ? near(centre, radius, Math.min(0.16, radius * 1.4)) : undefined;
      const start = mesh.zone.length;
      const fade = ease(clamp01(Math.abs(along[item]! - along[0]!) / 0.4));
      for (let side = 0; side < sides; side += 1) {
        const angle = (side / sides) * Math.PI * 2;
        const outward = axis.clone().multiplyScalar(Math.cos(angle)).addScaledVector(second, Math.sin(angle));
        const point = centre.clone().addScaledVector(outward, radius);
        const leaning = outward.clone().multiplyScalar(Math.sqrt(1 - lean ** 2)).addScaledVector(tangent, lean);
        const normal = measure ? settle(measure, point, outward) : leaning;
        mesh.add(point, normal, zones[item]!, along[item]!, 0.5, leaning.clone().multiplyScalar(fade));
      }
      if (previous !== undefined) mesh.bridge(previous, start, sides);
      previous = start;
    };
    points.forEach((point, item) => ring(point, tangentAt(points, item), radii[item]!, item));
    const [end, tangent, radius] = [points[last]!, tangentAt(points, last), radii[last]!];
    if (bulb) {
      const neck = Math.asin(Math.min(0.9, radius / bulb));
      const centre = end.clone().addScaledVector(tangent, bulb * Math.cos(neck));
      for (const share of [0.12, 0.34, 0.56, 0.78, 0.97]) {
        const angle = mix(neck, Math.PI, share);
        ring(centre.clone().addScaledVector(tangent, -Math.cos(angle) * bulb), tangent, Math.sin(angle) * bulb, last, Math.max(-0.99, Math.min(0.99, -Math.cos(angle))));
      }
    } else {
      for (const share of [0.6, 0.98]) ring(end.clone().addScaledVector(tangent, radius * share), tangent, radius * Math.sqrt(1 - share ** 2), last, share);
    }
  }
}

/** Adds small spines along strands: a stalk with a round head. Only strands of the dendrites should be given. */
export function addSpines(mesh: Mesh, strands: readonly Strand[], random: Random, spacing: number) {
  for (const { points, radii, along, zones } of strands) {
    let next = random.between(0.2, 1) * spacing;
    for (let index = 1; index < points.length - 1; index += 1) {
      next -= points[index]!.distanceTo(points[index - 1]!);
      if (next > 0) continue;
      next = spacing * random.between(0.5, 1.5);
      const [side, other] = crossAxes(tangentAt(points, index));
      const angle = random.between(0, Math.PI * 2);
      const outward = side.multiplyScalar(Math.cos(angle)).addScaledVector(other, Math.sin(angle));
      const base = points[index]!.clone().addScaledVector(outward, radii[index]! * 0.8);
      const [across, up] = crossAxes(outward);
      const length = random.between(0.12, 0.19);
      let previous: number | undefined;
      for (const [height, radius, lean] of [[0, 0.024, 0], [0.65, 0.024, -0.4], [1, 0.055, 0.1], [1.32, 0.01, 1]] as const) {
        const start = mesh.zone.length;
        for (let corner = 0; corner < 5; corner += 1) {
          const turn = (corner / 5) * Math.PI * 2;
          const outside = across.clone().multiplyScalar(Math.cos(turn)).addScaledVector(up, Math.sin(turn));
          const normal = outside.clone().addScaledVector(outward, lean).normalize();
          mesh.add(base.clone().addScaledVector(outward, length * height).addScaledVector(outside, radius), normal, zones[index]!, along[index]!, 0.5);
        }
        if (previous !== undefined) mesh.bridge(previous, start, 5);
        previous = start;
      }
    }
  }
}
