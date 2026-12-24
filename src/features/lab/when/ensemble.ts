/**
 * Lets several stories on the 3D brain follow each other without a cut. Each story is a pure function of its own time; the
 * ensemble knows which one is running, lets the one before fade out, and shows the mixture as if it were one story. So the
 * visitor may change the story, the step or the pace at any moment, and nothing jumps or starts over.
 */
import { LAYERS, type RegionId } from '../../../data/regions/index.ts';
import { ramp } from '../../lessons/drawing/motion.ts';
import { HEADS, type BrainPlay, type BrainState } from '../../lessons/brain3d/story.ts';
import type { CameraPose } from '../../lessons/stage3d/cameraPath.ts';

/** Seconds in which lights and lines of the last story go. The next one starts in the dark, so the two do not meet. */
const LIGHTS_OUT = 0.6;
/** Seconds in which camera and glass change over. */
const FLIGHT = 2.2;

/** A story that is running, or fading out. */
interface Run {
  play: BrainPlay;
  /** Moment of the story. */
  time: number;
  /** Seconds on the clock since it was started. */
  age: number;
}
/** How much of a run can be seen: of its lights, and of its camera and glass. */
interface Share {
  run: Run;
  lights: number;
  view: number;
}

export interface Ensemble {
  /** The mixture, for the stage. Its time is that of `advance`, whatever time the stage asks for. */
  play: BrainPlay;
  /** Starts a story at a moment of it. */
  start: (play: BrainPlay, time: number) => void;
  /** Moves on by some seconds. `pace` is how fast the stories run. */
  advance: (seconds: number, pace: number) => void;
  /** Returns the moment that the current story has reached. */
  getTime: () => number;
}

/** Collects what several stories have, once each. */
const collect = <Item>(plays: readonly BrainPlay[], of: (play: BrainPlay) => Iterable<Item>, key: (item: Item) => string): Item[] => [
  ...new Map(plays.flatMap((play) => [...of(play)]).map((item) => [key(item), item])).values(),
];

/** Creates an ensemble of stories that share their lines. The first one starts at once. */
export function createEnsemble(plays: readonly [BrainPlay, ...BrainPlay[]]): Ensemble {
  const [first] = plays;
  if (plays.some(({ paths }) => paths.length !== first.paths.length || paths.some(({ id }, index) => id !== first.paths[index]!.id))) {
    throw new Error('All stories of an ensemble need the same lines in the same order');
  }
  /** Oldest first. The last one is the current one. */
  let runs: Run[] = [{ play: first, time: 0, age: Infinity }];
  let changed = true;

  const meshes = collect(plays, (play) => play.stateAt(0).lit.keys(), (mesh) => mesh);
  const spots = collect(plays, (play) => play.spots, ({ ref }) => ref);
  const labels = collect(plays, (play) => play.labels, ({ id }) => id);
  const state: BrainState = {
    layers: Object.fromEntries(LAYERS.map((layer) => [layer, { opacity: 0, density: 0 }])) as BrainState['layers'],
    network: 0,
    cord: 0,
    lit: new Map(meshes.map((mesh) => [mesh, [0, 0]])),
    dim: new Map(meshes.map((mesh) => [mesh, [0, 0]])),
    dimSpots: new Map(spots.map(({ ref }) => [ref, 0])),
    tones: new Map<string, RegionId | undefined>(),
    surface: new Map(),
    spots: new Map(spots.map(({ ref }) => [ref, 0])),
    spotlight: 0,
    lines: first.paths.map(() => ({ level: 0, heads: Array.from({ length: HEADS }, () => ({ at: 0, strength: 0 })) })),
  };

  /** Returns how much of every run can be seen. Each new one takes its share from all that were there before. */
  const shares = (): Share[] => {
    const all: Share[] = [];
    for (const run of runs) {
      const [lights, view] = [ramp(run.age, 0, LIGHTS_OUT), ramp(run.age, 0, FLIGHT)];
      for (const older of all) {
        older.lights *= 1 - lights;
        older.view *= 1 - view;
      }
      all.push({ run, lights, view });
    }
    return all;
  };

  /** Adds what one run shows. `strongest` remembers the brightest light on each mesh, which gives the mesh its colour. */
  const add = ({ run, lights, view }: Share, strongest: Map<string, number>) => {
    // The state belongs to the story and is reused, so all of it is taken over before the next run is asked.
    const own = run.play.stateAt(run.time);
    for (const layer of LAYERS) {
      state.layers[layer].opacity += own.layers[layer].opacity * view;
      state.layers[layer].density += own.layers[layer].density * view;
    }
    state.network += own.network * view;
    state.cord += own.cord * view;
    state.spotlight += own.spotlight * lights;
    for (const [mesh, [left, right]] of own.lit) {
      const halves = state.lit.get(mesh)!;
      halves[0] += left * lights;
      halves[1] += right * lights;
      const level = Math.max(left, right) * lights;
      if (level >= (strongest.get(mesh) ?? 0)) {
        strongest.set(mesh, level);
        state.tones.set(mesh, own.tones.get(mesh));
        state.surface.set(mesh, own.surface.get(mesh) ?? false);
      }
    }
    for (const { ref, region } of run.play.spots) {
      const level = own.spots.get(ref)! * lights;
      state.spots.set(ref, state.spots.get(ref)! + level);
      // A small place is drawn on the first mesh of its region.
      if (region && level > 0 && own.surface.has(region) && !own.lit.has(region)) state.surface.set(region, own.surface.get(region)!);
    }
    own.lines.forEach(({ level, heads }, index) => {
      const line = state.lines[index]!;
      line.level += level * lights;
      heads.forEach(({ at, strength }, slot) => {
        const head = line.heads[slot]!;
        if (strength * lights > head.strength) [head.at, head.strength] = [at, strength * lights];
      });
    });
  };

  /** Mixes what can be seen now. */
  const update = () => {
    for (const layer of Object.values(state.layers)) layer.opacity = layer.density = 0;
    state.network = state.cord = state.spotlight = 0;
    for (const halves of state.lit.values()) halves[0] = halves[1] = 0;
    for (const ref of state.spots.keys()) state.spots.set(ref, 0);
    for (const line of state.lines) {
      line.level = 0;
      for (const head of line.heads) head.at = head.strength = 0;
    }
    const strongest = new Map<string, number>();
    for (const share of shares()) add(share, strongest);
  };

  /** Mixes the cameras. Distances are mixed in equal ratios, as in the flight from step to step. */
  const cameraAt = (aspect: number, compact: boolean): CameraPose => {
    let [x, y, z, azimuth, elevation, distance] = [0, 0, 0, 0, 0, 0];
    for (const { run, view } of shares()) {
      const pose = run.play.cameraAt(run.time, aspect, compact);
      x += pose.look[0] * view;
      y += pose.look[1] * view;
      z += pose.look[2] * view;
      azimuth += pose.azimuth * view;
      elevation += pose.elevation * view;
      distance += Math.log(pose.distance) * view;
    }
    return { look: [x, y, z], azimuth, elevation, distance: Math.exp(distance) };
  };

  return {
    play: {
      duration: Infinity,
      paths: first.paths,
      spots,
      labels,
      stateAt: () => {
        if (changed) update();
        changed = false;
        return state;
      },
      cameraAt: (_time, aspect, compact) => cameraAt(aspect, compact),
      labelAt: (id, _time, compact) => shares().reduce((sum, { run, lights }) => sum + run.play.labelAt(id, run.time, compact) * lights, 0),
      insetAt: () => 0,
      flatAt: () => shares().reduce((sum, { run, view }) => sum + run.play.flatAt(run.time) * view, 0),
      eventsOf: () => ({ first: 0, last: 0 }),
    },
    start: (play, time) => {
      runs.push({ play, time, age: 0 });
      changed = true;
    },
    advance: (seconds, pace) => {
      for (const run of runs) {
        run.time += seconds * pace;
        run.age += seconds;
      }
      // What lies before a story that has taken over completely can no longer be seen.
      runs = runs.slice(Math.max(0, runs.findLastIndex(({ age }) => age >= FLIGHT)));
      changed = true;
    },
    getTime: () => runs.at(-1)!.time,
  };
}
