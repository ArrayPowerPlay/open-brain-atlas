/**
 * Grows the glass network of the scene "Neurons firing together": twenty cells, each with its own dendrites, and one
 * curved strand for every connection. Everything is one piece of geometry, so the whole network is drawn at once.
 *
 * The two kinds of neurons differ in shape, not only in colour. Excitatory ones have a pointed body, a long dendrite at
 * the top and spines, and their strands end in a ball. Inhibitory ones are round and smooth, and theirs end in a flat plate.
 *
 * The geometry uses the attributes of neuronModel.ts with its own meaning:
 * - `zone`: number of the cell; a strand belongs to the cell that sends signals through it
 * - `along`: 0 in the cell body, below 0 in the dendrites (minus the distance), and in a strand the share (0–1) of the way
 * - `lane`: 1 for inhibitory cells, 0 for excitatory ones
 */
import { type BufferGeometry, CatmullRomCurve3, Euler, Quaternion, SphereGeometry, Vector3 } from 'three';
import { clamp01, ease, mix, scatter } from '../drawing/motion.ts';
import type { Spot } from '../stage3d/cameraPath.ts';
import { crossAxes, melt, Mesh, settle, smoothLine, tangentAt } from '../stage3d/neuronModel.ts';
import { createRandom, type Random } from '../stage3d/random.ts';
import { CELL_COUNT, gridPlace, INHIBITORY, isInhibitory, LINKS, SPARK, type Link } from './networkModel.ts';

/** The inhibitory neuron that the camera comes close to. */
export const BRAKE = INHIBITORY[2]!;

/** Cells that the camera comes close to. They stand in front and have more branches. */
const VISITED: readonly number[] = [SPARK, BRAKE];

export interface NetworkShape {
  /** All cells and strands. The first `limbs` indices leave out the spines, which are too small for a halo. */
  glass: BufferGeometry;
  limbs: number;
  /** Centre of each cell body. */
  cells: readonly Spot[];
  /** Radius of a cell body, roughly. */
  radius: number;
  /** One line per connection in the order of `LINKS`, as places at equal distances. */
  strands: readonly (Link & { points: readonly Vector3[] })[];
}

/** How the network is laid out. A narrow picture gets it upright, with larger cells that stand closer together. */
const LAYOUT = {
  full: { step: [4.3, 3.75], depth: 3.4, scale: 0.68, upright: false },
  light: { step: [4, 3.3], depth: 2, scale: 0.68, upright: true },
} as const;

const DETAIL = {
  full: { body: [22, 15], tipSides: 4, sides: 6, stemSides: 11, step: 0.38, strandSides: 6, strandStep: 0.42, spines: 0.5 },
  light: { body: [16, 11], tipSides: 4, sides: 4, stemSides: 7, step: 0.56, strandSides: 4, strandStep: 0.66, spines: 0 },
} as const;

/** Free space between the end of a strand and the cell it talks to: the synaptic cleft, enlarged. */
const CLEFT = 0.07;
/** Strands end at most this far from the middle of a cell, so that it is clear which one they talk to. */
const NEAR = 1.75;
/** How far around the cell body the surfaces of all limbs melt into each other. */
const BODY_MELT = 0.5;
/** Distances from the body between which `along` changes from that distance to the length of the dendrite. */
const ROOT = [0.3, 0.8] as const;
/** How deep inside a limb the surface of the body is not needed. */
const COVERED = 0.24;

/** A tapering tube in the cell's own units, in which a cell body has a radius of about 1. */
interface Limb {
  points: Vector3[];
  radii: number[];
  /** Value of `along` at each point. */
  along: number[];
}

/** A cell while it is grown, around the origin and upright. */
interface Cell {
  inhibitory: boolean;
  dendrites: Limb[];
  /** The body is a drop that stands on its thick end, or a ball. */
  body: { from: Vector3; to: Vector3; start: number; end: number };
  centre: Vector3;
  tilt: Quaternion;
}

/** A straight piece of a limb. The numbers are laid out for speed: distances are measured a million times. */
interface Piece {
  limb: number;
  x: number;
  y: number;
  z: number;
  /** From the start to the end. */
  dx: number;
  dy: number;
  dz: number;
  /** One divided by the square of the length. */
  inverse: number;
  start: number;
  end: number;
  /** Radius of a ball around the start that holds the whole piece. */
  size: number;
}

/** Cuts limbs into pieces. The pieces of one limb follow one another. */
const piecesOf = (limbs: readonly Pick<Limb, 'points' | 'radii'>[]): Piece[] =>
  limbs.flatMap(({ points, radii }, limb) =>
    points.slice(1).map((to, index) => {
      const { x, y, z } = points[index]!;
      const [dx, dy, dz] = [to.x - x, to.y - y, to.z - z];
      const squared = dx * dx + dy * dy + dz * dz;
      const [start, end] = [radii[index]!, radii[index + 1]!];
      return { limb, x, y, z, dx, dy, dz, inverse: 1 / squared, start, end, size: Math.sqrt(squared) + Math.max(start, end) };
    }),
  );

/** Returns the body of a cell, without its limbs, as one piece. */
const bodyPiece = ({ body: { from, to, start, end } }: Cell): Piece => piecesOf([{ points: [from, to], radii: [start, end] }])[0]!;

/** Returns the distance from a point to a piece, negative inside. */
function toPiece(point: Vector3, piece: Piece): number {
  const px = point.x - piece.x;
  const py = point.y - piece.y;
  const pz = point.z - piece.z;
  const share = Math.min(1, Math.max(0, (px * piece.dx + py * piece.dy + pz * piece.dz) * piece.inverse));
  const x = px - piece.dx * share;
  const y = py - piece.dy * share;
  const z = pz - piece.dz * share;
  return Math.sqrt(x * x + y * y + z * z) - piece.start - (piece.end - piece.start) * share;
}

/** The smooth common surface of a cell body and limbs, given as a distance to it. */
class Surface {
  private readonly pieces: readonly Piece[];
  private readonly body: Piece;

  constructor(cell: Cell, limbs: readonly Limb[]) {
    this.pieces = piecesOf(limbs);
    this.body = bodyPiece(cell);
  }

  /** Returns the pieces that matter in a neighbourhood. */
  private around(place: Vector3, room: number): Piece[] {
    return this.pieces.filter(({ x, y, z, size }) => (x - place.x) ** 2 + (y - place.y) ** 2 + (z - place.z) ** 2 < (size + room) ** 2);
  }

  /** Returns how deep a place lies inside the limb around it, or 0 outside. */
  depthInLimb(place: Vector3): number {
    let depth = 0;
    for (const piece of this.around(place, 0)) depth = Math.max(depth, -toPiece(place, piece));
    return depth;
  }

  /** Returns a function that measures distances near a place. `size` is the size of the neighbourhood. */
  near(place: Vector3, size: number): (point: Vector3) => number {
    const pieces = this.around(place, size + BODY_MELT);
    const { body } = this;
    return (point) => {
      let result = Infinity;
      let nearest = Infinity;
      let limb = -1;
      for (const piece of pieces) {
        // Of a limb only the nearest piece counts.
        if (piece.limb !== limb) {
          if (nearest !== Infinity) result = melt(result, nearest);
          nearest = Infinity;
          limb = piece.limb;
        }
        nearest = Math.min(nearest, toPiece(point, piece));
      }
      if (nearest !== Infinity) result = melt(result, nearest);
      return melt(result, toPiece(point, body), BODY_MELT);
    };
  }
}

/** Where a dendrite starts and how it grows. */
interface Shoot {
  start: Vector3;
  direction: Vector3;
  length: number;
  radius: number;
  /** Distance from the cell body so far. */
  way: number;
  /** How many more times it forks. */
  forks: number;
}

/** Grows a dendrite with everything that branches off it, and adds the limbs to `limbs`. */
function growDendrite(random: Random, { start, direction, length, radius, way, forks }: Shoot, step: number, limbs: Limb[]) {
  const bend = random.direction().multiplyScalar(0.22);
  const heading = direction.clone();
  const places = [start.clone()];
  for (let piece = 0; piece < 4; piece += 1) {
    heading.add(bend).add(random.direction().multiplyScalar(0.12)).normalize();
    places.push(places.at(-1)!.clone().addScaledVector(heading, length / 4));
  }
  const points = smoothLine(places, step);
  const end = forks > 0 ? radius * 0.62 : 0.025;
  const stem = way === 0;
  limbs.push({
    points,
    radii: points.map((_, index) => {
      const share = index / (points.length - 1);
      return mix(radius, end, share ** 0.8) + (stem ? 0.2 * Math.exp(-share * length * 2.4) : 0);
    }),
    along: points.map((_, index) => -Math.max(0, way + (index / (points.length - 1)) * length - (stem ? 0.35 : 0))),
  });
  if (forks === 0) return;
  const [side, other] = crossAxes(heading);
  const roll = random.between(0, Math.PI * 2);
  side.multiplyScalar(Math.cos(roll)).addScaledVector(other, Math.sin(roll));
  for (const [angle, share] of [[random.between(0.3, 0.5), 1], [-random.between(0.45, 0.75), 0.85]] as const) {
    const aside = heading.clone().multiplyScalar(Math.cos(angle)).addScaledVector(side, Math.sin(angle)).normalize();
    growDendrite(random, { start: points.at(-1)!, direction: aside, length: length * 0.74 * share, radius: end, way: way + length, forks: forks - 1 }, step, limbs);
  }
}

/** One cell of a network that is to be grown. */
export interface CellPlan {
  /** Decides the shape of the dendrites. */
  seed: number;
  inhibitory: boolean;
  /** Whether it has more branches, because it is seen from near. */
  close: boolean;
  centre: Vector3;
  /** Length of its dendrites, 1 if left out. */
  reach?: number;
}

/** How finely the parts are drawn, in sides and in lengths of the cell's own units. */
export interface Detail {
  body: readonly [across: number, down: number];
  tipSides: number;
  sides: number;
  stemSides: number;
  step: number;
  strandSides: number;
  strandStep: number;
  /** Share of the places along the dendrites that carry a spine. */
  spines: number;
  /** How thick the strands and their endings are, 1 if left out. */
  strandSize?: number;
}

/** A network that is to be grown. */
export interface NetworkPlan {
  cells: readonly CellPlan[];
  links: readonly Link[];
  /** Size of a cell. */
  scale: number;
  detail: Detail;
  /**
   * For cells of which several stand in one place and only one is shown at a time. Links between the same two places then
   * share one line, every strand gets a `zone` of its own behind those of the cells, and the body keeps no trace of the
   * strands, which may be missing. The light on the body runs on into its dendrites, because these cells are seen from near.
   */
  exchangeable?: boolean;
}

/** Places of a part in the index of the geometry. */
export type Range = readonly [start: number, end: number];

/** A grown network, and where each part is in its geometry. */
export interface GrownNetwork extends NetworkShape {
  parts: { cells: readonly Range[]; strands: readonly Range[]; spines: readonly Range[] };
}

/** Grows the body and the dendrites of one cell. */
function growCell({ seed, inhibitory, close, centre, reach = 1 }: CellPlan, step: number): Cell {
  const random = createRandom(seed * 31 + 5);
  const dendrites: Limb[] = [];
  /** Adds a dendrite that leaves the body in a direction. */
  const sprout = (direction: Vector3, length: number, radius: number, forks: number, from = 0.5) =>
    growDendrite(random, { start: direction.normalize().clone().multiplyScalar(from), direction, length: length * reach, radius, way: 0, forks }, step, dendrites);
  if (inhibitory) {
    // Many thin ones to all sides, evenly spread by the golden angle.
    for (let item = 0; item < 7; item += 1) {
      const height = 1 - (2 * item + 1) / 7;
      const angle = item * 2.4 + random.between(-0.3, 0.3);
      const flat = Math.sqrt(1 - height * height);
      sprout(new Vector3(Math.cos(angle) * flat, height, Math.sin(angle) * flat * 0.8), random.between(1.3, 1.7), 0.15, close ? 2 : 1);
    }
  } else {
    // A long one at the tip, and three from the corners of the base.
    sprout(new Vector3(random.between(-0.1, 0.1), 1, random.between(-0.1, 0.1)), random.between(1.9, 2.4), 0.27, 2, 0.75);
    const turn = random.between(-0.4, 0.4);
    for (let item = 0; item < 3; item += 1) {
      const angle = turn + Math.PI * (1 + (item * 2) / 3) + random.between(-0.25, 0.25);
      sprout(new Vector3(Math.cos(angle), random.between(-0.75, -0.5), Math.sin(angle) * 0.8), random.between(1.5, 1.95), 0.21, close ? 2 : 1);
    }
  }
  return {
    inhibitory,
    dendrites,
    body: inhibitory
      ? { from: new Vector3(0, -0.04, 0), to: new Vector3(0, 0.04, 0), start: 0.86, end: 0.86 }
      : { from: new Vector3(0, -0.22, 0), to: new Vector3(0, 0.8, 0), start: 0.86, end: 0.36 },
    centre,
    tilt: new Quaternion().setFromEuler(new Euler(random.between(-0.25, 0.25), random.between(-0.6, 0.6), random.between(-0.4, 0.4))),
  };
}

/** Returns the centre of each cell body. The two cells that the camera visits stand in front. */
function placeCells({ step, depth, upright }: (typeof LAYOUT)['full' | 'light']): Vector3[] {
  return Array.from({ length: CELL_COUNT }, (_, cell) => {
    const { x, y } = gridPlace(cell);
    const [across, down] = upright ? [y - 1.5, x - 2] : [x - 2, y - 1.5];
    return new Vector3(across * step[0], -down * step[1], VISITED.includes(cell) ? depth * 0.8 : (scatter(cell + 210) * 1.8 - 1) * depth);
  });
}

/** Returns the smooth line of a connection: of several possible bends, the one that keeps farthest from everything else. */
function routeStrand(from: Vector3, to: Vector3, others: readonly Vector3[], taken: readonly Vector3[]): CatmullRomCurve3 {
  const way = new Vector3().subVectors(to, from);
  const length = way.length();
  const [side, up] = crossAxes(way.normalize());
  let best: { curve: CatmullRomCurve3; room: number } | undefined;
  for (let turn = 0; turn < 8; turn += 1) {
    const angle = (turn / 8) * Math.PI * 2 + 0.3;
    const bend = side.clone().multiplyScalar(Math.cos(angle)).addScaledVector(up, Math.sin(angle)).multiplyScalar(length * 0.15);
    // Slightly like an S: the strand leaves the cell more to one side than it arrives.
    const curve = new CatmullRomCurve3([
      from,
      from.clone().lerp(to, 0.32).addScaledVector(bend, 1),
      from.clone().lerp(to, 0.68).addScaledVector(bend, 0.8),
      to,
    ], false, 'centripetal');
    const inside = [0.3, 0.4, 0.5, 0.6, 0.7].map((share) => curve.getPoint(share, new Vector3()));
    const clear = (places: readonly Vector3[]) => Math.min(...places.flatMap((place) => inside.map((point) => point.distanceTo(place))), 9);
    const room = Math.min(clear(others), clear(taken) * 2.5);
    if (!best || room > best.room + 1e-6) best = { curve, room };
  }
  return best!.curve;
}

/** Rings at the end of a strand as [distance before its end, radius, lean of the surface towards the end]. */
const ENDINGS = {
  ball: [[0.4, 0.12, -0.7], [0.3, 0.2, -0.5], [0.2, 0.235, 0], [0.1, 0.2, 0.5], [0.03, 0.12, 0.85], [0, 0.01, 1]],
  plate: [[0.2, 0.11, -0.3], [0.17, 0.3, -0.85], [0.12, 0.37, -0.3], [0.06, 0.37, 0.3], [0.01, 0.3, 0.9], [0, 0.01, 1]],
} as const;

/** Writes the parts of one cell into the mesh of the whole network. */
class CellWriter {
  private readonly mesh: Mesh;
  private readonly cell: Cell;
  private readonly number: number;
  private readonly own: Surface;
  private surface: Surface;
  private readonly scale: number;
  /** Number that the next vertices get. */
  private zone: number;
  /** The body without its limbs. */
  private readonly plain: Piece;
  private readonly seamless: boolean;

  /** `surface` is that of the cell with all its limbs, strands included. With `seamless`, light runs from the body into the dendrites without an edge. */
  constructor(mesh: Mesh, cell: Cell, number: number, surface: Surface, scale: number, seamless: boolean) {
    this.mesh = mesh;
    this.cell = cell;
    this.number = number;
    this.surface = surface;
    this.own = surface;
    this.scale = scale;
    this.zone = number;
    this.plain = bodyPiece(cell);
    this.seamless = seamless;
  }

  /** Lets the next limbs melt into another surface and carry another number. Without arguments, the cell's own again. */
  belongTo(zone = this.number, surface = this.own) {
    this.zone = zone;
    this.surface = surface;
  }

  /** Returns how far outside the plain body a place is. */
  private fromBody(point: Vector3): number {
    return Math.max(0, toPiece(point, this.plain));
  }

  /**
   * Returns the value of `along` for a place on the body or a dendrite. Without an edge, that is the distance from the
   * plain body at first, so that both have the same light where they melt into one another.
   */
  private alongAt(point: Vector3, along: number): number {
    if (!this.seamless || along > 0) return along;
    const away = this.fromBody(point);
    return mix(-away, along, ease(clamp01((away - ROOT[0]) / (ROOT[1] - ROOT[0]))));
  }

  /** Adds a vertex given in the cell's own units. */
  private add(point: Vector3, normal: Vector3, along: number, aura = normal) {
    const { centre, tilt, inhibitory } = this.cell;
    const turned = (direction: Vector3) => direction.clone().applyQuaternion(tilt);
    this.mesh.add(turned(point).multiplyScalar(this.scale).add(centre), turned(normal), this.zone, along, inhibitory ? 1 : 0, turned(aura));
  }

  /** Adds the body as a ball that is pulled onto the common surface. */
  addBody([across, down]: readonly [number, number]) {
    const { body } = this.cell;
    const ball = new SphereGeometry(1, across, down);
    const source = ball.getAttribute('position');
    const first = this.mesh.zone.length;
    const middle = body.from.clone().lerp(body.to, 0.3);
    const covered: boolean[] = [];
    for (let item = 0; item < source.count; item += 1) {
      const outward = new Vector3().fromBufferAttribute(source, item);
      const point = outward.clone().multiplyScalar(0.9).add(middle);
      const depth = this.surface.depthInLimb(point);
      covered.push(depth > COVERED);
      const normal = settle(this.surface.near(point, 0.4), point, outward);
      this.add(point, normal, this.alongAt(point, 0), normal.clone().multiplyScalar(1 - ease(clamp01(depth / COVERED))));
    }
    const corners = ball.index!.array;
    for (let corner = 0; corner < corners.length; corner += 3) {
      const triangle = [corners[corner]!, corners[corner + 1]!, corners[corner + 2]!];
      if (!triangle.every((item) => covered[item])) this.mesh.index.push(...triangle.map((item) => first + item));
    }
    ball.dispose();
  }

  /** Adds a limb. Its end is rounded off, or has the shape of an `ending`, which can be larger than usual. */
  addLimb({ points, radii, along }: Limb, sides: number, ending?: keyof typeof ENDINGS, size = 1) {
    let previous: number | undefined;
    let axis: Vector3 | undefined;
    /** Adds one ring of vertices around the middle line. */
    const addRing = (centre: Vector3, tangent: Vector3, radius: number, value: number, way: number, lean = 0, free = false) => {
      // Carry the first direction along, so that the tube does not twist.
      axis = axis ? axis.addScaledVector(tangent, -axis.dot(tangent)).normalize() : crossAxes(tangent)[0];
      const second = new Vector3().crossVectors(tangent, axis);
      // Far from the cell a strand touches nothing, so its surface needs no melting.
      const measure = free ? undefined : this.surface.near(centre, radius);
      const start = this.mesh.zone.length;
      // The halo of a limb takes over from that of the body.
      const fade = ease(clamp01(this.seamless ? this.fromBody(centre) / 0.4 : (way - 0.4) / 0.5));
      for (let side = 0; side < sides; side += 1) {
        const angle = (side / sides) * Math.PI * 2;
        const outward = axis.clone().multiplyScalar(Math.cos(angle)).addScaledVector(second, Math.sin(angle));
        const point = centre.clone().addScaledVector(outward, radius);
        const leaning = outward.clone().multiplyScalar(Math.sqrt(1 - lean ** 2)).addScaledVector(tangent, lean);
        this.add(point, measure ? settle(measure, point, outward) : leaning, ending ? value : this.alongAt(point, value), leaning.clone().multiplyScalar(fade));
      }
      if (previous !== undefined) this.mesh.bridge(previous, start, sides);
      previous = start;
    };
    const last = points.length - 1;
    const end = points[last]!;
    const tangent = tangentAt(points, last);
    points.forEach((point, index) => {
      if (ending && point.distanceTo(end) < 0.45 * size) return;
      addRing(point, tangentAt(points, index), radii[index]!, along[index]!, point.length(), 0, ending !== undefined && point.length() > 2.3);
    });
    if (ending) {
      for (const [before, radius, lean] of ENDINGS[ending]) addRing(end.clone().addScaledVector(tangent, -before * size), tangent, radius * size, 1, 9, lean, true);
    } else {
      for (const share of [0.6, 0.98]) addRing(end.clone().addScaledVector(tangent, radii[last]! * share), tangent, radii[last]! * Math.sqrt(1 - share ** 2), along[last]!, 9, share);
    }
  }

  /** Adds small spines along the dendrites: a stalk with a round head. `share` of all places get one. */
  addSpines(random: Random, share: number) {
    for (const { points, radii, along } of this.cell.dendrites) {
      for (let index = 1; index < points.length - 1; index += 1) {
        if (along[index]! > -0.7 || random.next() > share) continue;
        const [side, other] = crossAxes(tangentAt(points, index));
        const angle = random.between(0, Math.PI * 2);
        const outward = side.multiplyScalar(Math.cos(angle)).addScaledVector(other, Math.sin(angle));
        const base = points[index]!.clone().addScaledVector(outward, radii[index]! * 0.8);
        const [across, up] = crossAxes(outward);
        const length = random.between(0.13, 0.22);
        let previous: number | undefined;
        for (const [height, radius, lean] of [[0, 0.028, 0], [0.6, 0.028, -0.4], [1, 0.062, 0.1], [1.35, 0.01, 1]] as const) {
          const start = this.mesh.zone.length;
          for (let corner = 0; corner < 5; corner += 1) {
            const turn = (corner / 5) * Math.PI * 2;
            const around = across.clone().multiplyScalar(Math.cos(turn)).addScaledVector(up, Math.sin(turn));
            const normal = around.clone().addScaledVector(outward, lean).normalize();
            this.add(base.clone().addScaledVector(outward, length * height).addScaledVector(around, radius), normal, along[index]!);
          }
          if (previous !== undefined) this.mesh.bridge(previous, start, 5);
          previous = start;
        }
      }
    }
  }
}

/** Grows a network from a plan. */
export function growNetwork({ cells: plans, links, scale, detail, exchangeable = false }: NetworkPlan): GrownNetwork {
  const { body, tipSides, sides, stemSides, step, strandSides, strandStep, spines, strandSize = 1 } = detail;
  const centres = plans.map(({ centre }) => centre);
  const cells = plans.map((plan) => growCell(plan, step));

  /** Turns a place in the scene into the units of a cell, and back. */
  const intoCell = ({ centre, tilt }: Cell, place: Vector3) => place.clone().sub(centre).divideScalar(scale).applyQuaternion(tilt.clone().invert());
  const outOfCell = ({ centre, tilt }: Cell, place: Vector3) => place.clone().applyQuaternion(tilt).multiplyScalar(scale).add(centre);

  const dendrites = cells.map((cell) => new Surface(cell, cell.dendrites));
  const taken: Vector3[] = [];
  const routes = new Map<string, Vector3[]>();
  const strands = links.map(({ from, to }, link) => {
    const [start, end] = [centres[from]!, centres[to]!];
    const name = exchangeable ? [...start.toArray(), ...end.toArray()].join() : String(link);
    const known = routes.get(name);
    const route = known ?? routeStrand(start, end, centres.filter((centre) => !centre.equals(start) && !centre.equals(end)), taken).getSpacedPoints(120);
    routes.set(name, route);
    // Stop where the strand is about to touch the other cell: at its body or at the inner part of a dendrite.
    const receiver = cells[to]!;
    const measure = dendrites[to]!.near(new Vector3(), 9);
    const touch = route.findIndex((point, index) => {
      if (index < 45) return false;
      const place = intoCell(receiver, point);
      return place.length() < NEAR && measure(place) < CLEFT;
    });
    const points = route.slice(0, Math.max(45, touch));
    if (!known) taken.push(points[Math.floor(points.length * 0.4)]!, points[Math.floor(points.length * 0.6)]!);
    return { from, to, points };
  });

  const mesh = new Mesh();
  const parts: { cells: Range[]; strands: Range[]; spines: Range[] } = { cells: [], strands: [], spines: [] };
  /** Lets something be drawn, and returns where it is in the index. */
  const record = (draw: () => void): Range => {
    const start = mesh.index.length;
    draw();
    return [start, mesh.index.length];
  };
  const writers = cells.map((cell, number) => {
    const roots = strands
      .map(({ from, points }, link) => ({ from, points, link }))
      .filter(({ from }) => from === number)
      .map(({ points, link }): { limb: Limb; link: number } => {
        const line = smoothLine(points.filter((_, index) => index % 6 === 0 || index === points.length - 1).map((point) => intoCell(cell, point)), strandStep);
        return {
          link,
          limb: {
            points: line,
            radii: line.map((point) => 0.1 * strandSize + 0.26 * Math.exp(-Math.max(0, point.length() - 0.8) / 0.3)),
            along: line.map((_, index) => index / (line.length - 1)),
          },
        };
      });
    const writer = new CellWriter(mesh, cell, number, new Surface(cell, [...cell.dendrites, ...(exchangeable ? [] : roots.map(({ limb }) => limb))]), scale, exchangeable);
    parts.cells[number] = record(() => {
      writer.addBody(body);
      cell.dendrites.forEach((limb) => writer.addLimb(limb, limb.along[0] === 0 ? stemSides : limb.radii.at(-1)! < 0.03 ? tipSides : sides));
    });
    for (const { limb, link } of roots) {
      if (exchangeable) writer.belongTo(cells.length + link, new Surface(cell, [limb]));
      parts.strands[link] = record(() => writer.addLimb(limb, strandSides, cell.inhibitory ? 'plate' : 'ball', strandSize));
    }
    writer.belongTo();
    return writer;
  });
  const limbs = mesh.index.length;
  writers.forEach((writer, number) => {
    parts.spines[number] = record(() => {
      if (spines > 0 && !cells[number]!.inhibitory) writer.addSpines(createRandom(number + 900), spines);
    });
  });

  /** Returns a place as plain numbers. */
  const spot = ({ x, y, z }: Vector3): Spot => [x, y, z];
  return {
    glass: mesh.build(),
    limbs,
    // The middle of an excitatory body lies a little above its thick end.
    cells: cells.map((cell) => spot(outOfCell(cell, new Vector3(0, cell.inhibitory ? 0 : 0.02, 0)))),
    radius: scale * 0.86,
    strands,
    parts,
  };
}

/** Returns what the network of the lesson is grown from. */
function planOf(detail: 'full' | 'light'): NetworkPlan {
  const layout = LAYOUT[detail];
  const cells = placeCells(layout).map((centre, cell) => ({ seed: cell, inhibitory: isInhibitory(cell), close: VISITED.includes(cell), centre }));
  return { cells, links: LINKS, scale: layout.scale, detail: DETAIL[detail] };
}

const shapes = new Map<string, NetworkShape>();

/** Returns the network, grown on the first call: the full one, or the upright light one for narrow pictures. */
export function networkShape(detail: 'full' | 'light'): NetworkShape {
  const shape = shapes.get(detail) ?? growNetwork(planOf(detail));
  shapes.set(detail, shape);
  return shape;
}
