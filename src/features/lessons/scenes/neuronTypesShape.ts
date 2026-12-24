/**
 * Grows the five neurons of the scene "Many shapes of neurons", and the skin and the muscle between which three of them
 * lead. All stand in one room, each where its fibres can reach the next, so the camera only has to travel.
 *
 * Every cell is grown in its own units, in which a cell body has a radius of about 1, and has a place in the room. In the
 * group of interneurons, `along` starts anew every GROUP_STEP, so that a signal can run through one of them alone.
 */
import { BufferGeometry, Matrix4, Vector3 } from 'three';
import { clamp01, ease, mix } from '../drawing/motion.ts';
import type { Spot } from '../stage3d/cameraPath.ts';
import { addCell, addSpines, type CellPlan, type Fineness, type Strand } from '../stage3d/glassCell.ts';
import { createBall, createSurface } from '../stage3d/glassShapes.ts';
import { addSleeve, crossAxes, distances, growNeuron, Mesh, smoothLine, tangentAt, ZONES } from '../stage3d/neuronModel.ts';
import { createRandom, type Random } from '../stage3d/random.ts';
import type { CellId } from './neuronTypesModel.ts';

export type Detail = 'full' | 'light';

/** Where things stand. A narrow picture gets shorter fibres, so that the cells look larger in it. */
const LAYOUT = {
  full: { skin: -10.5, junction: -3.6, motor: [1.2, -3.5, 0], muscle: 11.55, group: 0, pyramidal: [9, 1.3, -0.9], purkinje: [-6.3, -5.1, 0.2] },
  light: { skin: -7.6, junction: -2.7, motor: [0.7, -3.5, 0], muscle: 8.75, group: -0.5, pyramidal: [7.7, 1.3, -0.9], purkinje: [-5, -5.1, 0.2] },
} as const;

/** Size of a cell body in the room. The interneurons are smaller. */
const SCALE = 0.62;
const GROUP_SCALE = 0.5;
/** Distance between the values of `along` at the bodies of two interneurons. */
export const GROUP_STEP = 30;

const FINENESS = {
  full: { body: [32, 22], sides: [4, 11], step: 0.28, twig: 0.42, crown: 780, spines: 0.6 },
  light: { body: [24, 16], sides: [4, 7], step: 0.42, twig: 0.58, crown: 400, spines: 0 },
} as const satisfies Record<Detail, Fineness & Record<string, unknown>>;

export interface TypeCell {
  /** The cell in its own units. Its first `limbs` indices leave out the spines, which are too small for a halo. */
  glass: BufferGeometry;
  limbs: number;
  myelin?: BufferGeometry;
  /** From the cell's own units into the room. */
  place: Matrix4;
  scale: number;
  /** Where its nuclei lie, in the room, and how large they are. */
  nuclei: { at: Spot; radius: number }[];
  /** How far signals can travel: from the farthest beginning to the farthest end, as values of `along`. */
  reach: { from: number; to: number };
}

export interface TypesModel {
  cells: Record<CellId, TypeCell>;
  /** Where one cell hands its signal to the next, in the room. */
  contacts: { skin: Spot; sensory: Spot; motor: Spot; group: Spot[]; muscle: Spot };
  /** Middle of the outer face of the skin, and the middle of the muscle. */
  skin: { at: Spot; outer: BufferGeometry; inner: BufferGeometry };
  muscle: { at: Spot; glass: BufferGeometry };
  /** Places that labels name, in the room. That of the fan lies on the Purkinje cell while it faces the viewer. */
  marks: Record<'met' | 'skin' | 'fibre' | 'sideBody' | 'dendrites' | 'axon' | 'muscle' | 'short' | 'apical' | 'pyramid' | 'fan' | 'between', Spot>;
}

const spotOf = ({ x, y, z }: Vector3): Spot => [x, y, z];
const vector = ([x, y, z]: Spot) => new Vector3(x, y, z);

/** Returns the matrix that puts a cell at a place. */
const placeAt = (at: Spot, scale: number) => new Matrix4().makeScale(scale, scale, scale).setPosition(...at);

/** Returns a function that turns a place in the room into the units of a cell. */
const intoCell = (at: Spot, scale: number) => (...[x, y, z]: Spot) => new Vector3(x - at[0], y - at[1], z - at[2]).divideScalar(scale);

/** Options of a strand: its thickness at both ends, and what a signal sees. */
interface StrandLook {
  from: number;
  to: number;
  /** Extra thickness at the start, where the strand grows out of a body. */
  flare?: number;
  bulb?: number;
  along: (way: number) => number;
  zone: (way: number) => number;
}

/** Lays a strand through places. `way` counts from its first point. */
function strandThrough(places: readonly Vector3[], step: number, { from, to, flare = 0, bulb, along, zone }: StrandLook): Strand {
  const points = smoothLine(places, step);
  const ways = distances(points, 0);
  const length = ways.at(-1)!;
  return {
    points,
    radii: ways.map((way) => mix(from, to, (way / length) ** 0.8) * (1 + 0.05 * Math.sin(way * 3.7 + from * 90)) + flare * Math.exp(-Math.max(0, way - 0.45) / 0.34)),
    along: ways.map(along),
    zones: ways.map(zone),
    ...(bulb && { bulb }),
  };
}

/** How a dendrite of the smaller cells grows. */
interface Shoot {
  start: Vector3;
  direction: Vector3;
  length: number;
  radius: number;
  forks: number;
  /** Distance from the middle of the body so far. */
  way: number;
  flare?: number;
  /** How much of its depth a new direction keeps: less gives a flatter crown. */
  depth?: number;
}

/** Grows a dendrite with everything that branches off it, and adds the strands to `strands`. */
function growShoot(random: Random, shoot: Shoot, step: number, along: (way: number) => number, strands: Strand[]) {
  const { start, direction, length, radius, forks, way, flare = 0, depth = 0.6 } = shoot;
  const heading = direction.clone().normalize();
  const bend = random.direction().multiplyScalar(0.13);
  const places = [start.clone()];
  for (let piece = 0; piece < 4; piece += 1) {
    heading.add(bend).add(random.direction().multiplyScalar(0.1));
    heading.z *= depth + 0.3;
    heading.normalize();
    places.push(places.at(-1)!.clone().addScaledVector(heading, length / 4));
  }
  const to = forks > 0 ? radius * 0.68 : 0.024;
  strands.push(strandThrough(places, step, { from: radius, to, flare, along: (more) => along(way + more), zone: (more) => 1 - ease(clamp01((way + more - 1.1) / 0.7)) }));
  if (forks === 0) return;
  const [side, other] = crossAxes(heading);
  const roll = random.between(0, Math.PI * 2);
  side.multiplyScalar(Math.cos(roll)).addScaledVector(other, Math.sin(roll));
  side.z *= depth;
  side.normalize();
  for (const [angle, share] of [[random.between(0.22, 0.42), 1], [-random.between(0.45, 0.75), 0.86]] as const) {
    const aside = heading.clone().multiplyScalar(Math.cos(angle)).addScaledVector(side, Math.sin(angle));
    growShoot(random, { start: places.at(-1)!, direction: aside, length: length * 0.8 * share, radius: to * 0.95, forks: forks - 1, way: way + length, depth }, step, along, strands);
  }
}

/** Writes a plan into a new mesh and returns the cell. */
function finish(plan: CellPlan, detail: Detail, at: Spot, scale: number, spiny: readonly Strand[] = []) {
  const mesh = new Mesh();
  addCell(mesh, plan, FINENESS[detail]);
  const limbs = mesh.index.length;
  if (spiny.length > 0 && FINENESS[detail].spines > 0) addSpines(mesh, spiny, createRandom(77), FINENESS[detail].spines);
  return { glass: mesh.build(), limbs, place: placeAt(at, scale), scale };
}

/** Value of `along` on something that signals pass by: they only creep a little way into it. */
const passedBy = (way: number) => way * 9;

/**
 * Grows the sensory neuron: endings in the skin, one long fibre, branches at the far end, and a round body that hangs on
 * the fibre by a short stem.
 */
function growSensory(detail: Detail, target: Spot) {
  const { skin, junction } = LAYOUT[detail];
  const { step } = FINENESS[detail];
  const at: Spot = [junction, 4, 0];
  const local = intoCell(at, SCALE);
  const random = createRandom(31);
  const strands: Strand[] = [];

  const collar = local(skin + 1.75, 3.75, 0.1);
  const fork = local(0.35, 3.5, 0.1);
  const line = [collar, local(skin + 3.4, 3.95, 0.35), local(junction - 1.5, 3.72, 0.1), local(junction, 4, 0), local(junction + 1.6, 4.05, -0.15), fork];
  const points = smoothLine(line, step);
  const endings = [[1.35, 0.35], [0.75, -0.7], [0.05, 0.55], [-0.65, -0.35], [-1.3, 0.4]].map(([up, deep]) => local(skin + 0.42, 3.75 + up!, deep!));
  /** Length of the longest ending: there `along` is 0, so that a signal enters all of them and arrives as one. */
  const first = Math.max(...endings.map((ending) => ending.distanceTo(collar))) * 1.06;
  for (const ending of endings) {
    const middle = ending.clone().lerp(collar, 0.55).add(new Vector3(-0.35, (ending.y - collar.y) * 0.24, 0));
    const branch = strandThrough([collar, middle, ending], step, { from: 0.1, to: 0.045, bulb: 0.13, along: (way) => first - way, zone: () => ZONES.dendrites });
    strands.push(branch);
  }
  const ways = distances(points, first);
  strands.push({ points, radii: ways.map(() => 0.15), along: ways, zones: ways.map((way) => mix(ZONES.axon, ZONES.dendrites, 1 - ease(clamp01((way - first) / 1.2)))) });
  /** Returns the place at a distance along the fibre. */
  const fibreAt = (way: number) => {
    const next = Math.max(1, ways.findIndex((value) => value >= way));
    return points[next - 1]!.clone().lerp(points[next]!, clamp01((way - ways[next - 1]!) / (ways[next]! - ways[next - 1]!)));
  };
  const nearest = points.reduce((best, point, index) => (point.length() < points[best]!.length() ? index : best), 0);
  const turn = ways[nearest]!;

  // The body hangs beside the fibre, and the signal passes below it.
  const centre = new Vector3(0.35, 2.25, 0.1);
  strands.push(strandThrough([points[nearest]!, new Vector3(-0.02, 0.6, 0.05), new Vector3(0.18, 1.2, 0.08), centre], step, {
    from: 0.15, to: 0.3, along: (way) => turn + passedBy(way), zone: (way) => mix(ZONES.axon, ZONES.soma, ease(clamp01(way / 1))),
  }));
  const body = { from: centre.clone().add(new Vector3(0, -0.05, 0)), to: centre.clone().add(new Vector3(0, 0.06, 0)), start: 0.92, end: 0.9, along: turn + passedBy(2) };

  const end = ways.at(-1)!;
  const contact = local(...target);
  const tips = [contact, local(1.15, 4.35, 0.5), local(1.55, 3.6, -0.5), local(0.95, 2.6, -0.3)];
  let reach = end;
  for (const tip of tips) {
    const heading = tangentAt(points, points.length - 1);
    const middle = fork.clone().lerp(tip, 0.45).addScaledVector(heading, 0.35).add(random.direction().multiplyScalar(0.12));
    const branch = strandThrough([fork, middle, tip], step, { from: 0.1, to: 0.05, bulb: 0.16, along: (way) => end + way, zone: (way) => mix(ZONES.axon, ZONES.terminals, ease(clamp01(way / 0.6))) });
    reach = Math.max(reach, branch.along.at(-1)!);
    strands.push(branch);
  }

  const cell = finish({ body, strands }, detail, at, SCALE);
  const myelin = new Mesh();
  const sleeve = { full: [12, 14], light: [10, 10] }[detail] as [number, number];
  const spans = detail === 'full' ? [[first + 0.7, first + 2.5], [first + 2.95, first + 4.75], [first + 5.2, first + 7]] : [[first + 0.6, first + 2.3], [first + 2.7, first + 4.4]];
  spans.push([turn + 0.75, end - 0.35]);
  spans.filter(([from, to]) => to! - from! > 0.9).forEach(([from, to]) => addSleeve(myelin, fibreAt, [from!, to!], sleeve));
  const room = (point: Vector3) => spotOf(point.clone().applyMatrix4(cell.place));
  return {
    cell: { ...cell, myelin: myelin.build(), nuclei: [{ at: room(centre), radius: 0.4 * SCALE }], reach: { from: 0, to: reach } },
    fibre: room(fibreAt((spans[1]![1]! + spans[2]![0]!) / 2)),
    body: room(centre.clone().add(new Vector3(0.45, 0.3, 0.6))),
  };
}

/** Grows the motor neuron: the textbook neuron of the scene before, with an axon that ends on the muscle. */
function growMotor(detail: Detail) {
  const { motor: at, muscle } = LAYOUT[detail];
  const end = (muscle - at[0] - 1.15) / SCALE - 2.7;
  const sleeves = detail === 'full' ? 4 : 3;
  const first = 2.75;
  const room = (end - 0.9 - first) / sleeves;
  const spans = Array.from({ length: sleeves }, (_, item) => [first + item * room, first + (item + 1) * room - 0.42] as const);
  const sleeveDetail = { full: [12, 14], light: [10, 10] }[detail] as [number, number];
  const place = placeAt(at, SCALE);
  const inRoom = (point: Vector3) => spotOf(point.clone().applyMatrix4(place));

  if (detail === 'light') {
    // On compact screens, grow with addCell so the body stays smooth while dendrites stay within the mobile triangle budget.
    const { step } = FINENESS.light;
    const random = createRandom(11);
    const strands: Strand[] = [];
    const dirs: readonly Spot[] = [
      [-0.9, 0.36, 0.3], [-0.36, 0.9, -0.28], [0.48, 0.84, 0.22], [-0.9, -0.34, -0.34], [-0.36, -0.9, 0.28], [0.52, -0.82, -0.2],
    ];
    let dendriteReach = 0;
    const dendriteLines: Vector3[][] = [];
    dirs.forEach((towards, item) => {
      const dir = vector(towards).normalize();
      const firstStrand = strands.length;
      growShoot(random, { start: dir.clone().multiplyScalar(0.55), direction: dir, length: 1.55, radius: 0.22, forks: item % 2 === 0 ? 2 : 1, way: 0.55, flare: 0.22 }, step, (way) => -way, strands);
      dendriteLines.push([...strands[firstStrand]!.points]);
      for (const s of strands.slice(firstStrand)) dendriteReach = Math.min(dendriteReach, ...s.along);
    });
    const axonPts = smoothLine([new Vector3(0.45, 0, 0), new Vector3(1.3, -0.02, 0), new Vector3(2.4, -0.12, 0.1), new Vector3(mix(2.4, end, 0.3), -0.6, 0.5), new Vector3(mix(2.4, end, 0.62), -0.55, 0.2), new Vector3(mix(2.4, end, 0.84), -0.2, -0.2), new Vector3(end, -0.2, -0.2)], step);
    const axonWays = distances(axonPts, 0.45);
    const axonEnd = axonWays.at(-1)!;
    const axonAt = (way: number) => {
      const next = Math.max(1, axonWays.findIndex((value) => value >= way));
      return axonPts[next - 1]!.clone().lerp(axonPts[next]!, clamp01((way - axonWays[next - 1]!) / (axonWays[next]! - axonWays[next - 1]!)));
    };
    strands.push({
      points: axonPts,
      radii: axonWays.map((way) => 0.15 + 0.55 * Math.exp(-(Math.max(0, way - 0.55) ** 1.4) / 0.78)),
      along: axonWays,
      zones: axonWays.map((way) => (way < 0.9 ? ZONES.soma : way < 2.2 ? ZONES.hillock : ZONES.axon)),
    });
    const tip = axonPts.at(-1)!;
    const bulbs: Vector3[] = [];
    let terminalReach = axonEnd;
    for (let item = 0; item < 4; item += 1) {
      const angle = ((item + 0.5) / 4) * Math.PI * 2 + 0.15;
      const out = new Vector3(1.2, Math.sin(angle) * 1.15, Math.cos(angle) * 0.55);
      const branchEnd = tip.clone().add(out);
      const branch = strandThrough([tip, tip.clone().lerp(branchEnd, 0.55), branchEnd], step, { from: 0.11, to: 0.05, bulb: 0.16, along: (way) => axonEnd + way, zone: (way) => mix(ZONES.axon, ZONES.terminals, ease(clamp01(way / 0.6))) });
      strands.push(branch);
      bulbs.push(branchEnd);
      terminalReach = Math.max(terminalReach, branch.along.at(-1)!);
    }
    const built = finish({ body: { from: new Vector3(-0.08, 0, 0), to: new Vector3(0.08, 0, 0), start: 0.96, end: 0.96, along: 0 }, strands }, detail, at, SCALE);
    const myelin = new Mesh();
    spans.forEach((span) => addSleeve(myelin, axonAt, span, sleeveDetail));
    const upper = dendriteLines[2]!;
    return {
      cell: { ...built, myelin: myelin.build(), nuclei: [{ at: inRoom(new Vector3(-0.06, 0.05, 0.12)), radius: 0.43 * SCALE }], reach: { from: dendriteReach, to: terminalReach } },
      contact: inRoom(upper[Math.floor(upper.length * 0.8)]!),
      dendrite: inRoom(dendriteLines[1]![Math.floor(dendriteLines[1]!.length * 0.62)]!),
      axon: inRoom(axonAt(first + room * 2 - 0.21)),
      end: inRoom(bulbs.reduce((sum, bulb) => sum.add(bulb), new Vector3()).divideScalar(bulbs.length)),
    };
  }

  const neuron = growNeuron({
    seed: 11,
    detail: 'light',
    axon: [[2.4, -0.12, 0.1], [mix(2.4, end, 0.3), -0.6, 0.5], [mix(2.4, end, 0.62), -0.55, 0.2], [mix(2.4, end, 0.84), -0.2, -0.2], [end, -0.2, -0.2]],
    sleeves: [],
    terminals: 4,
    smooth: true,
  });
  const myelin = new Mesh();
  spans.forEach((span) => addSleeve(myelin, neuron.axonAt, span, sleeveDetail));
  const cell: TypeCell = {
    glass: neuron.cell, limbs: neuron.limbs, myelin: myelin.build(), place, scale: SCALE,
    nuclei: [{ at: inRoom(new Vector3(-0.06, 0.05, 0.12)), radius: 0.43 * SCALE }],
    reach: { from: neuron.reach.dendrites, to: neuron.reach.terminals },
  };
  const upper = neuron.dendrites[2]!;
  return {
    cell,
    contact: inRoom(upper[Math.floor(upper.length * 0.8)]!),
    dendrite: inRoom(neuron.dendrites[1]![Math.floor(neuron.dendrites[1]!.length * 0.62)]!),
    axon: inRoom(neuron.axonAt(first + room * 2 - 0.21)),
    end: inRoom(neuron.bulbs.reduce((sum, bulb) => sum.add(bulb), new Vector3()).divideScalar(neuron.bulbs.length)),
  };
}

/** Grows the three interneurons in one piece. Each has a dendrite that listens to the one before, and a short axon. */
function growGroup(detail: Detail, motorDendrite: Spot) {
  const { group } = LAYOUT[detail];
  const { step } = FINENESS[detail];
  const at: Spot = [3 + group, 1.1, 0.5];
  const local = intoCell(at, GROUP_SCALE);
  const shifted = (x: number, y: number, z: number) => local(x + group, y, z);
  const mesh = new Mesh();
  const random = createRandom(8);
  /** Where the axon of one ends and the dendrite of the next begins. */
  const contacts = { sensory: shifted(1.7, 2.3, 0.35), second: shifted(4.45, 2.35, 0.1), third: shifted(6.05, 1.35, 0), first: shifted(4.15, 0.02, 0.45), motor: local(...motorDendrite) };
  const cells = [
    { centre: shifted(3, 1.1, 0.5), hears: [contacts.sensory, contacts.first], tells: [contacts.second, contacts.motor], free: [[-0.9, -0.5, 0.3], [0.2, 0.95, -0.2], [0.1, 0.3, 1]] },
    { centre: shifted(5.55, 2.75, -0.35), hears: [contacts.second], tells: [contacts.third], free: [[-0.2, 1, 0.2], [0.75, 0.65, -0.3], [-0.55, 0.75, -0.6], [0.9, 0, 0.5]] },
    { centre: shifted(5.6, -0.25, 0.1), hears: [contacts.third], tells: [contacts.first], free: [[1, 0.1, 0.1], [0.65, -0.75, 0.2], [-0.25, -1, -0.2], [0.4, 0.3, -1]] },
  ];
  let [from, to] = [0, 0];
  let short: Vector3 | undefined;
  cells.forEach(({ centre, hears, tells, free }, number) => {
    const base = GROUP_STEP * (number + 1);
    const strands: Strand[] = [];
    for (const heard of hears) {
      const out = heard.clone().sub(centre);
      const length = out.length();
      const [side] = crossAxes(out.clone().normalize());
      const middle = centre.clone().addScaledVector(out, 0.55).addScaledVector(side, length * 0.05);
      const strand = strandThrough([centre.clone().addScaledVector(out, 0.5 / length), middle, heard], step, {
        from: 0.17, to: 0.06, flare: 0.17, along: (way) => base - way, zone: (way) => 1 - ease(clamp01((way - 0.6) / 0.6)),
      });
      from = Math.max(from, base - strand.along.at(-1)!);
      strands.push(strand);
    }
    for (const direction of free) {
      const towards = vector(direction as unknown as Spot).normalize();
      growShoot(random, { start: centre.clone().addScaledVector(towards, 0.5), direction: towards, length: random.between(1, 1.25), radius: 0.15, forks: 1, way: 0.5, flare: 0.16 }, step, (way) => base + 17 + Math.min(way, 4) * 0.4, strands);
    }
    for (const told of tells) {
      const out = told.clone().sub(centre);
      const length = out.length();
      const towards = out.clone().divideScalar(length);
      const [, up] = crossAxes(towards);
      // Stop just short of the other cell: that gap is the synapse.
      const tip = told.clone().addScaledVector(towards, -0.36);
      const strand = strandThrough([centre.clone().addScaledVector(towards, 0.5), centre.clone().addScaledVector(out, 0.5).addScaledVector(up, length * 0.08), tip], step, {
        from: 0.095, to: 0.07, flare: 0.2, bulb: 0.18, along: (way) => base + way, zone: (way) => mix(ZONES.soma, ZONES.axon, ease(clamp01((way - 0.4) / 0.4))),
      });
      to = Math.max(to, strand.along.at(-1)! - base);
      if (number === 0 && told === contacts.second) short = strand.points[Math.floor(strand.points.length * 0.52)];
      strands.push(strand);
    }
    const up = new Vector3(0, 0.05, 0);
    addCell(mesh, { body: { from: centre.clone().sub(up), to: centre.clone().add(up), start: 0.84, end: 0.84, along: base }, strands }, FINENESS[detail]);
  });
  const place = placeAt(at, GROUP_SCALE);
  const room = (point: Vector3) => spotOf(point.clone().applyMatrix4(place));
  const cell: TypeCell = {
    glass: mesh.build(), limbs: mesh.index.length, place, scale: GROUP_SCALE,
    nuclei: cells.map(({ centre }) => ({ at: room(centre), radius: 0.38 * GROUP_SCALE })),
    reach: { from: -from, to },
  };
  return { cell, contacts: [contacts.second, contacts.third, contacts.first].map(room), short: room(short!), middle: room(new Vector3(0.1, 0.1, 0.7)) };
}

/** Where the sensory neuron meets the first interneuron. */
const sensoryContact = (detail: Detail): Spot => [1.7 + LAYOUT[detail].group - 0.14, 2.3 + 0.14, 0.35];

/** Grows the pyramidal cell: a cone, one long dendrite from its tip with a tuft at the top, and short ones around its base. */
function growPyramidal(detail: Detail) {
  const { pyramidal: at } = LAYOUT[detail];
  const { step } = FINENESS[detail];
  const random = createRandom(19);
  const strands: Strand[] = [];
  const inwards = (way: number) => -Math.max(0, way - 0.7);
  const zone = (way: number) => 1 - ease(clamp01((way - 1.3) / 0.8));
  const trunk = strandThrough([new Vector3(0, 0.7, 0), new Vector3(0.03, 1.8, 0), new Vector3(-0.1, 3.4, 0.08), new Vector3(0.06, 5.1, 0)], step, {
    from: 0.27, to: 0.15, flare: 0.2, along: (way) => inwards(way + 0.7), zone: (way) => zone(way + 0.7),
  });
  strands.push(trunk);
  /** Returns the point of the trunk at a height. */
  const at0 = (height: number) => trunk.points.reduce((best, point) => (Math.abs(point.y - height) < Math.abs(best.y - height) ? point : best));
  // Thin branches leave the trunk to both sides, slanting upwards.
  for (const [height, side, length] of [[2.1, 1, 1.25], [2.6, -1, 1.35], [3.2, 1, 1.15], [3.75, -1, 1.1], [4.3, 1, 0.95]] as const) {
    const start = at0(height);
    growShoot(random, { start, direction: new Vector3(side, 0.62, random.between(-0.35, 0.35)), length, radius: 0.095, forks: 1, way: start.y }, step, inwards, strands);
  }
  const top = trunk.points.at(-1)!;
  for (const [x, z] of [[-0.75, 0.15], [-0.22, -0.3], [0.32, 0.3], [0.85, -0.1]] as const) {
    growShoot(random, { start: top, direction: new Vector3(x, 0.8, z), length: 1.15, radius: 0.105, forks: 1, way: 5.1 }, step, inwards, strands);
  }
  for (const [x, y, z] of [[-1, -0.42, 0.25], [1, -0.4, 0.15], [-0.6, -0.85, -0.45], [0.62, -0.85, 0.5], [0.75, -0.5, -0.75]] as const) {
    const towards = new Vector3(x, y, z).normalize();
    growShoot(random, { start: towards.clone().multiplyScalar(0.5).add(new Vector3(0, -0.15, 0)), direction: towards, length: 1.4, radius: 0.16, forks: 2, way: 0.5, flare: 0.17 }, step, inwards, strands);
  }
  const dendrites = [...strands];
  const axon = strandThrough([new Vector3(0, -0.6, 0), new Vector3(0.02, -1.7, 0.1), new Vector3(-0.12, -3.1, 0), new Vector3(0.05, -4.7, -0.1)], step, {
    from: 0.1, to: 0.06, flare: 0.24, along: (way) => Math.max(0, way - 0.2), zone: (way) => 1 + 2 * ease(clamp01((way - 0.3) / 0.9)),
  });
  strands.push(axon);
  const cell = finish({ body: { from: new Vector3(0, -0.25, 0), to: new Vector3(0, 1.05, 0), start: 0.98, end: 0.34, along: 0 }, strands }, detail, at, SCALE, dendrites);
  const room = (point: Vector3) => spotOf(point.clone().applyMatrix4(cell.place));
  return {
    cell: { ...cell, nuclei: [{ at: room(new Vector3(0, -0.05, 0.05)), radius: 0.4 * SCALE }], reach: { from: Math.min(...dendrites.flatMap(({ along }) => along)), to: axon.along.at(-1)! } },
    apical: room(at0(4.8)),
    body: room(new Vector3(0.45, -0.32, 0.65)),
  };
}

/** A point of the crown of the Purkinje cell while it grows. */
interface Twig {
  at: Vector3;
  parent: number;
  children: number[];
  /** Number of tips beyond this point. */
  tips: number;
}

/**
 * Grows the crown of the Purkinje cell. Scattered points inside a flat fan each pull the nearest twig a little closer until
 * it reaches them. That fills the fan densely and evenly, and no twig crosses another: just what this cell is known for.
 */
function growFan(random: Random, count: number): Twig[] {
  const [stride, reached] = [0.23, 0.29];
  const wanted: Vector3[] = [];
  while (wanted.length < count) {
    const [x, y] = [random.between(-4.85, 4.85), random.between(1.3, 8.2)];
    const inside = (x / 4.8) ** 2 + ((y - 4.25) / 3.9) ** 2 < 1 && y > 1.35 + Math.abs(x) * 0.4;
    if (inside) wanted.push(new Vector3(x, y, random.between(-0.11, 0.11)));
  }
  const twigs: Twig[] = [];
  /** Adds a point and returns its number. */
  const add = (at: Vector3, parent: number) => {
    twigs.push({ at, parent, children: [], tips: 0 });
    if (parent >= 0) twigs[parent]!.children.push(twigs.length - 1);
    return twigs.length - 1;
  };
  let trunk = -1;
  for (const [x, y] of [[0, 0.65], [0.02, 0.9], [0.05, 1.15], [0.04, 1.4], [0, 1.65]] as const) trunk = add(new Vector3(x, y, 0), trunk);
  // The trunk soon splits into two main limbs.
  for (const way of [-1, 1]) {
    let limb = trunk;
    for (let item = 1; item < 6; item += 1) limb = add(new Vector3(way * (0.27 * item), 1.65 + 0.2 * item + 0.012 * item * item, way * 0.03), limb);
  }
  const nearest = wanted.map((point) => {
    let best = 0;
    twigs.forEach(({ at }, number) => {
      if (at.distanceToSquared(point) < twigs[best]!.at.distanceToSquared(point)) best = number;
    });
    return best;
  });
  let open = wanted.map((_, item) => item);
  for (let round = 0; round < 90 && open.length > 0; round += 1) {
    const pulls = new Map<number, Vector3>();
    for (const item of open) {
      const puller = nearest[item]!;
      const pull = pulls.get(puller) ?? new Vector3();
      pulls.set(puller, pull.add(wanted[item]!.clone().sub(twigs[puller]!.at).normalize()));
    }
    const before = twigs.length;
    for (const [number, pull] of pulls) {
      const { at, children } = twigs[number]!;
      if (children.length > 2) continue;
      add(at.clone().addScaledVector(pull.normalize().add(random.direction().multiplyScalar(0.12)).normalize(), stride), number);
    }
    if (twigs.length === before) break;
    for (const item of open) {
      for (let number = before; number < twigs.length; number += 1) {
        if (twigs[number]!.at.distanceToSquared(wanted[item]!) < twigs[nearest[item]!]!.at.distanceToSquared(wanted[item]!)) nearest[item] = number;
      }
    }
    open = open.filter((item) => twigs[nearest[item]!]!.at.distanceTo(wanted[item]!) > reached);
  }
  for (let number = twigs.length - 1; number >= 0; number -= 1) {
    const twig = twigs[number]!;
    if (twig.children.length === 0) twig.tips = 1;
    if (twig.parent >= 0) twigs[twig.parent]!.tips += twig.tips;
  }
  // Points were set one stride apart, which leaves small corners. Pull each towards the middle of its neighbours.
  for (let round = 0; round < 3; round += 1) {
    const moved = twigs.map(({ at, parent, children }) => {
      if (parent < 0 || children.length === 0) return at;
      const main = children.reduce((best, child) => (twigs[child]!.tips > twigs[best]!.tips ? child : best));
      return at.clone().lerp(twigs[parent]!.at.clone().lerp(twigs[main]!.at, 0.5), 0.5);
    });
    moved.forEach((at, number) => (twigs[number]!.at = at));
  }
  return twigs;
}

/** Grows the Purkinje cell: a drop-shaped body, the fan above it, and a thin axon below. */
function growPurkinje(detail: Detail) {
  const { purkinje: at } = LAYOUT[detail];
  const { step, twig: spacing, crown } = FINENESS[detail];
  const twigs = growFan(createRandom(42), crown);
  const strands: Strand[] = [];
  const thickness = (tips: number) => Math.min(0.3, 0.03 * tips ** 0.44);
  /** Follows the thickest way from a point to a tip as one strand, and starts new ones where others leave it. */
  const follow = (start: number, way: number) => {
    const line = [start];
    for (let current = twigs[start]!; current.children.length > 0;) {
      const next = current.children.reduce((best, child) => (twigs[child]!.tips > twigs[best]!.tips ? child : best));
      line.push(next);
      current = twigs[next]!;
    }
    const parent = twigs[start]!.parent;
    const numbers = parent >= 0 ? [parent, ...line] : line;
    const places = numbers.map((number) => twigs[number]!.at);
    const ways = distances(places, way);
    const kept = numbers.map((_, item) => item).filter((item) => item % 2 === 0 || item === numbers.length - 1);
    const points = smoothLine(kept.map((item) => places[item]!), spacing);
    const total = distances(points, way);
    /** Returns the thickness at a distance: that of the point of the crown there, and at a fork no more than the branch's own. */
    const radiusAt = (distance: number) => {
      const next = Math.max(1, ways.findIndex((value) => value >= distance));
      const own = (item: number) => thickness(twigs[numbers[Math.max(item, parent >= 0 ? 1 : 0)]!]!.tips);
      return mix(own(next - 1), own(next), clamp01((distance - ways[next - 1]!) / (ways[next]! - ways[next - 1]!)));
    };
    strands.push({
      points,
      radii: total.map((distance) => radiusAt(Math.min(distance, ways.at(-1)!)) + (parent < 0 ? 0.16 * Math.exp(-Math.max(0, distance - 0.9) / 0.3) : 0)),
      along: total.map((distance) => -Math.max(0, distance - 0.7)),
      zones: total.map((distance) => 1 - ease(clamp01((distance - 1) / 0.7))),
    });
    line.forEach((number, item) => {
      for (const child of twigs[number]!.children) if (child !== line[item + 1]) follow(child, ways[item + (parent >= 0 ? 1 : 0)]!);
    });
  };
  follow(0, 0.65);
  const dendrites = [...strands];
  const axon = strandThrough([new Vector3(0, -0.6, 0), new Vector3(-0.03, -1.3, 0), new Vector3(0.12, -2, 0), new Vector3(0.05, -2.7, 0)], step, {
    from: 0.1, to: 0.06, flare: 0.22, along: (way) => Math.max(0, way - 0.2), zone: (way) => 1 + 2 * ease(clamp01((way - 0.3) / 0.7)),
  });
  strands.push(axon);
  const cell = finish({ body: { from: new Vector3(0, -0.12, 0), to: new Vector3(0, 0.62, 0), start: 0.92, end: 0.5, along: 0 }, strands }, detail, at, SCALE);
  const room = (point: Vector3) => spotOf(point.clone().applyMatrix4(cell.place));
  const main = strands[0]!.points;
  const highest = main.reduce((best, p) => (p.y > best.y ? p : best), main[0]!);
  return {
    cell: { ...cell, nuclei: [{ at: room(new Vector3(0, 0, 0)), radius: 0.4 * SCALE }], reach: { from: Math.min(...dendrites.flatMap(({ along }) => along)), to: axon.along.at(-1)! } },
    fan: room(highest),
  };
}

/** Size of the piece of skin: half its thickness, height and depth. */
const SKIN = { thick: 0.62, tall: 2.5, deep: 1.75, crust: 0.2 } as const;

/** Builds a piece of skin: a soft slab, and on its outer side, which looks to the left, a crust with fine ridges. */
function buildSkin(detail: Detail) {
  const { skin } = LAYOUT[detail];
  const [rows, sides] = detail === 'full' ? [36, 24] : [24, 16];
  /** Returns a rounded slab from one depth to another. `ridges` is the height of its folds. */
  const slab = (from: number, to: number, ridges: number) =>
    createSurface(Array.from({ length: rows + 1 }, (_, row) => (row / rows) * 2 - 1), sides, (share, angle) => {
      const angleDown = (share * Math.PI) / 2;
      const y = Math.sign(share) * Math.abs(Math.sin(angleDown)) ** 0.55;
      const narrow = Math.max(0.001, Math.cos(angleDown)) ** 0.5;
      const [c, s] = [Math.cos(angle), Math.sin(angle)];
      const across = Math.sign(c) * Math.abs(c) ** 0.45;
      const deep = Math.sign(s) * Math.abs(s) ** 0.45;
      const fold = c < 0 ? ridges * Math.sin(y * SKIN.tall * 7.5 + deep * 0.9) * narrow * Math.min(1, -c * 3) : 0;
      const wave = 0.07 * Math.sin(y * 3.1 + 0.6);
      const at = new Vector3(mix(from, to, 0.5) + across * ((to - from) / 2) * narrow + fold + wave, y * SKIN.tall, deep * SKIN.deep * narrow);
      return { at, zone: 0, along: Math.hypot(at.y - 0.05, at.z) };
    });
  return {
    at: [skin, 3.75, 0] as Spot,
    outer: slab(-SKIN.crust, SKIN.crust, 0.035),
    inner: slab(SKIN.crust * 0.7, SKIN.thick * 2, 0),
  };
}

/** Half the length of the muscle, and how thick its belly is. */
const MUSCLE = { half: 3.1, belly: 0.9 } as const;

/**
 * Builds the muscle as a neat bundle of slender parallel cylindrical fibres tapering smoothly into tendons at both ends,
 * with subtle cross-striations instead of deep ribs. `along` counts from the middle of the belly.
 */
function buildMuscle(detail: Detail) {
  const { muscle } = LAYOUT[detail];
  const [rows, sides] = detail === 'full' ? [28, 8] : [18, 6];
  // 10 parallel fibres: 2 inner, 8 outer arranged around the bundle so many slender cylinders read clearly from the front.
  const fibres: [number, number][] = [
    [-0.36, 0.08],
    [0.36, -0.08],
    ...Array.from({ length: 8 }, (_, item) => {
      const a = (item / 8) * Math.PI * 2 + 0.2;
      return [Math.cos(a) * 0.72, Math.sin(a) * 0.56] as [number, number];
    }),
  ];
  const mesh = new Mesh();
  fibres.forEach(([x, z], number) => {
    const fibre = createSurface(Array.from({ length: rows + 1 }, (_, row) => (row / rows) * 2 - 1), sides, (share, angle) => {
      const end = Math.abs(share);
      const belly = 0.4 + 0.6 * Math.max(0, 1 - share * share) ** 0.72;
      const tendon = end > 0.78 ? 1 - 0.35 * ((end - 0.78) / 0.22) ** 1.4 : 1;
      const band = 1 + 0.015 * Math.sin(share * 54 + number * 0.4);
      const thick = 0.24 * MUSCLE.belly * belly * tendon * band * Math.max(0.06, 1 - end ** 14);
      const out = MUSCLE.belly * belly * tendon;
      // `createSurface` wants the angle to run so that the surface looks outwards.
      return { at: new Vector3(x * out + Math.cos(angle) * thick, -share * MUSCLE.half, z * out + Math.sin(angle) * thick), zone: 0, along: end * MUSCLE.half + number * 0.04 };
    });
    append(mesh, fibre);
  });
  return { at: [muscle, -3.62, 0] as Spot, glass: mesh.build() };
}

/** Adds a finished geometry to a mesh, optionally at another place and with a zone of its own. */
function append(mesh: Mesh, geometry: BufferGeometry, zone?: number) {
  const { position, normal, along } = geometry.attributes;
  const first = mesh.zone.length;
  for (let item = 0; item < position!.count; item += 1) {
    mesh.add(new Vector3().fromBufferAttribute(position!, item), new Vector3().fromBufferAttribute(normal!, item), zone ?? geometry.getAttribute('zone').getX(item), along!.getX(item), 0.5);
  }
  mesh.index.push(...[...geometry.index!.array].map((item) => first + item));
  geometry.dispose();
}

/** Order of the cells in lists: the number of a cell is the zone of its nuclei. */
export const CELLS = ['sensory', 'motor', 'interneurons', 'pyramidal', 'purkinje'] as const satisfies readonly CellId[];

/** Builds the nuclei of all cells in one piece, in the room. Each has a small bright nucleolus inside. */
export function buildNuclei({ cells }: TypesModel, detail: Detail): BufferGeometry {
  const mesh = new Mesh();
  const [across, down] = detail === 'full' ? [18, 12] : [12, 8];
  CELLS.forEach((id, zone) => {
    for (const { at: [x, y, z], radius } of cells[id].nuclei) {
      append(mesh, createBall(radius, [across, down], [x, y, z]), zone);
      append(mesh, createBall(radius * 0.3, [8, 6], [x + radius * 0.28, y + radius * 0.2, z + radius * 0.45]), zone);
    }
  });
  return mesh.build();
}

const models = new Map<Detail, TypesModel>();

/** Returns everything that stands in the room, grown on the first call. */
export function typesModel(detail: Detail): TypesModel {
  const known = models.get(detail);
  if (known) return known;
  const motor = growMotor(detail);
  const sensory = growSensory(detail, sensoryContact(detail));
  const group = growGroup(detail, motor.contact);
  const pyramidal = growPyramidal(detail);
  const purkinje = growPurkinje(detail);
  const skin = buildSkin(detail);
  const muscle = buildMuscle(detail);
  const model: TypesModel = {
    cells: { sensory: sensory.cell, motor: motor.cell, interneurons: group.cell, pyramidal: pyramidal.cell, purkinje: purkinje.cell },
    contacts: { skin: [skin.at[0] - SKIN.crust, skin.at[1], 0.2], sensory: sensoryContact(detail), motor: motor.contact, group: group.contacts, muscle: motor.end },
    skin,
    muscle,
    marks: {
      met: motor.cell.nuclei[0]!.at,
      skin: [skin.at[0] + 0.5, skin.at[1] - 1.75, SKIN.deep * 0.8],
      fibre: sensory.fibre,
      sideBody: sensory.body,
      dendrites: motor.dendrite,
      axon: motor.axon,
      muscle: [muscle.at[0], muscle.at[1] + 1.3, 0.55],
      short: group.short,
      apical: pyramidal.apical,
      pyramid: pyramidal.body,
      fan: purkinje.fan,
      between: group.middle,
    },
  };
  models.set(detail, model);
  return model;
}
