/**
 * The language in which a lesson on the 3D brain is written: which regions and places light up, which lines carry
 * signals, what is glass, and where the camera stands. `playStory` turns such a story into plain functions of time.
 * Knows nothing about Three.js, so that the flat stand-in and the tests can use it as well.
 */
import type { Localized } from '../../../i18n/index.ts';
import type { LessonScene, ScenePhase } from '../../../data/lessons/index.ts';
import { getRegion, getRegionMeshes, isRegionId, LAYERS, type Layer, type RegionId } from '../../../data/regions/index.ts';
import type { ComponentType } from 'react';
import { mix, pulse, ramp } from '../drawing/motion.ts';
import { createCameraPath, type CameraPose, type Shot } from '../stage3d/cameraPath.ts';
import { createCourse, type Course } from './course.ts';
import { POINTS, type BrainPoint, type Place, type PointId } from './points.ts';

/** The stage draws the brain this many times larger than the model, to match the other lessons. */
export const SCALE = 5;

export type Side = 'left' | 'right' | 'both';

/** A named place with its side, such as `thalamus:right`. Places in the middle have no side. */
export type PointRef<Point extends string = PointId> = Point | `${Point}:left` | `${Point}:right`;

/**
 * What a light falls on: a region with its children, a single mesh of the model (to leave the children out), a named
 * place, or the spinal cord, which the stage adds to the model.
 */
export type Target<Point extends string = PointId> = RegionId | `mesh:${string}` | `spot:${Point}` | 'spinal-cord';

/** A stretch of time. `from` and `to` are shares of a step, so that a change of its length breaks nothing. */
export interface Window<Phase extends string> {
  in: Phase;
  /** Default 0. */
  from?: number;
  /** Default 1. */
  to?: number;
  /** A later step that `to` refers to, for something that lasts over several steps. */
  until?: Phase;
}

/** Lets something shine. Lights on the same thing add up smoothly, so two that overlap hand over without a dip. */
export interface LightCue<Phase extends string, Point extends string> extends Window<Phase> {
  light: Target<Point> | readonly Target<Point>[];
  /** Default both. */
  side?: Side;
  /** The region whose colour the light takes, to show several as one thing. Default: the lit region, with its children. */
  tone?: RegionId;
  /**
   * Light only what lies on the surface of its layer, so that nothing shines through from behind and borders are crisp. In a
   * dense layer that is always so. It also saves triangles.
   */
  surface?: true;
  /** 0 to 1, default 1. From 0.6 on it is a strong light: at most three things may have one at the same time. */
  level?: number;
}

/**
 * Lets something go dark and take on a hatched pattern, for a part that lost its blood supply or its cells. It is matt and
 * striped, so that it never depends on colour alone. Where a light falls on the same place, the pattern wins.
 */
export interface DimCue<Phase extends string, Point extends string> extends Window<Phase> {
  dim: Target<Point> | readonly Target<Point>[];
  /** Default both. */
  side?: Side;
  /** 0 to 1, default 1. Several levels one after the other show a slow loss. */
  level?: number;
  /** As for a light: only what lies on the surface of the layer. */
  surface?: true;
  /** Seconds to come and go, default 1.6. */
  fade?: number;
}

/** Shows lines, and lets signals run along them. */
export interface PathCue<Phase extends string> extends Window<Phase> {
  path: string | readonly string[];
  /** Brightness of the line, 0 to 1, default 0.8. */
  level?: number;
  /**
   * Signals: seconds until the first one sets off, seconds between two, and units of the model per second. Without `every`
   * there is one. None sets off that could not reach the end in time. With several paths each starts `stagger` seconds
   * after the one before.
   */
  signals?: { after?: number; every?: number; speed?: number; stagger?: number };
}

export type Cue<Phase extends string, Point extends string = PointId> = LightCue<Phase, Point> | DimCue<Phase, Point> | PathCue<Phase>;

/** `excite` and `inhibit` lines end in a + or a −. The kinds differ in their stroke as well, not only in colour. */
export type PathKind = 'plain' | 'excite' | 'inhibit' | 'modulate';

export interface StoryPath<Point extends string = PointId> {
  /** At least two places: named ones, or coordinates of the model where the line only has to bend. */
  through: readonly (PointRef<Point> | Place)[];
  /** Default plain. */
  kind?: PathKind;
  /** Lets the line fade out towards its end, for something that goes on beyond the picture. */
  fades?: true;
}

/** How a layer looks: gone, no more than a trace, hardly there, clear glass, or glass so dense that it hides what lies behind. */
export type LayerLook = 'hidden' | 'trace' | 'faint' | 'glass' | 'dense';

/** What the camera shows in a step. Sizes are in units of the model, angles in degrees. */
export interface BrainShot {
  /** Middle of the picture. Default: the middle of the brain. */
  look?: Place;
  /** 0 looks at the face, 90 at the brain's left side, 180 at its back. Seen from behind, left is on the left. */
  azimuth: number;
  /** Height above the horizon. */
  elevation: number;
  /** What must fit into the picture. */
  width: number;
  height: number;
  /** Slow turn, in degrees per second. */
  drift?: number;
}

export interface StoryStep extends BrainShot {
  /** Changes for the narrow picture of a phone. */
  narrow?: Partial<BrainShot>;
  /** Layers that do not look like clear glass. */
  layers?: Partial<Record<Layer, LayerLook>>;
  /** Brightness of the fine network of lines inside the brain, 0 to 1. Default 0.35. */
  network?: number;
  /** Whether the spinal cord is there. */
  cord?: true;
  /** From where the flat stand-in shows the step. Default from the side. */
  flat?: 'side' | 'back';
}

/** Where a label points, when it is there, and on which edge of the picture the word stands. */
export interface StoryLabel<Phase extends string, Point extends string = PointId> {
  at: PointRef<Point> | Place;
  side: 'above' | 'below';
  when: Window<Phase> | readonly Window<Phase>[];
  /** Leave it out on phones, where only two labels fit. */
  wideOnly?: true;
}

/** What the drawing of an extra picture gets: the moment, and whether the picture is small, as on phones. */
export interface InsetDrawingProps {
  time: number;
  compact: boolean;
}

/** An extra picture in the corner: SVG in a box of 200 by 200, or another height, that depends on the time only. */
export interface StoryInset<Phase extends string> {
  Drawing: ComponentType<InsetDrawingProps>;
  height?: number;
  when: Window<Phase>;
}

export interface BrainStory<Phase extends string = string, Label extends string = string, Point extends string = string> {
  /** Places that only this lesson needs. */
  points?: Readonly<Record<string, BrainPoint>>;
  paths: Readonly<Record<string, StoryPath<Point>>>;
  cues: readonly Cue<Phase, Point>[];
  steps: Readonly<Record<Phase, StoryStep>>;
  /** The labels on the brain. `'inset'` marks one that the extra picture writes itself. */
  labels: Readonly<Record<Label, StoryLabel<Phase, Point> | 'inset'>>;
  inset?: StoryInset<Phase>;
  /** A line of text that stands in the picture during the whole lesson. The words belong to the data, see brainNotes.ts. */
  caption?: Localized;
}

/**
 * Returns the same line several times side by side, for a bundle of fibres: `name-1`, `name-2` and so on. `spread` says how
 * far the outermost ones are moved at each place, in the coordinates of the model.
 */
export function strands<const Name extends string>(name: Name, count: number, through: readonly { at: Place; spread: Place }[], rest: Omit<StoryPath<never>, 'through'> = {}): Record<string, StoryPath<never>> {
  return Object.fromEntries(
    Array.from({ length: count }, (_, index) => {
      const share = count === 1 ? 0 : (2 * index) / (count - 1) - 1;
      return [`${name}-${index + 1}`, { ...rest, through: through.map(({ at, spread }) => at.map((value, axis) => value + share * spread[axis]!) as unknown as Place) }];
    }),
  );
}

/** Checks a story against the steps and labels of its scene. `Own` are the names in `points`. */
export function defineStory<Phase extends string, Label extends string, const Own extends string = never>(
  _scene: LessonScene<Phase, Label>,
  story: Omit<BrainStory<NoInfer<Phase>, NoInfer<Label>, PointId | Own>, 'points'> & { points?: Readonly<Record<Own, BrainPoint>> },
): BrainStory<Phase, Label> {
  return story;
}

/** Seconds that lights, lines and labels take to come and go, and that layers take to change. */
export const FADES = { light: 0.8, dim: 1.6, path: 0.7, label: 0.5, layer: 1.8 } as const;
/** Usual speed of a signal in units per second, and the length of its trail in units. */
const SIGNAL = { speed: 0.75, trail: 0.42 } as const;
/** Signals that one line can carry at the same time. */
export const HEADS = 4;
/** Most lines in one story, for the shader. */
export const MOST_PATHS = 48;

const LOOKS: Record<LayerLook, { opacity: number; density: number }> = {
  hidden: { opacity: 0, density: 0.05 },
  trace: { opacity: 0.2, density: 0.03 },
  faint: { opacity: 0.38, density: 0.05 },
  glass: { opacity: 1, density: 0.13 },
  dense: { opacity: 1, density: 0.62 },
};

/** A signal on its way: distance of its head from the beginning of the line, which may lie beyond the end. */
export interface Head {
  at: number;
  strength: number;
}

/** Everything that can be seen at a moment, apart from camera and labels. */
export interface BrainState {
  layers: Record<Layer, { opacity: number; density: number }>;
  network: number;
  cord: number;
  /** Light on the left and right half of every mesh that the story ever lights, and of `spinal-cord`. */
  lit: Map<string, [left: number, right: number]>;
  /** How far each of these meshes has gone dark, by half, and each of the `spots`. */
  dim: Map<string, [left: number, right: number]>;
  dimSpots: Map<string, number>;
  /** The region whose colour each of these meshes has now, or undefined for its own. */
  tones: Map<string, RegionId | undefined>;
  /** Whether only the surface of a mesh is lit, because its layer is dense or the story says so: then nothing shines through from behind. */
  surface: Map<string, boolean>;
  /** Light on every named place that the story ever lights, by its name with its side. */
  spots: Map<string, number>;
  /** How much something is in the spotlight, so that the rest steps back. */
  spotlight: number;
  /** Every line, in the order of the story. */
  lines: { level: number; heads: Head[] }[];
}

export interface PlayedPath {
  id: string;
  kind: PathKind;
  fades: boolean;
  course: Course;
}

/** A story as functions of time. */
export interface BrainPlay {
  duration: number;
  paths: readonly PlayedPath[];
  /** Named places that light up. */
  spots: readonly { ref: string; at: Place; radius: number; region: RegionId | undefined }[];
  /** Returns what can be seen. The result is reused: read it at once, do not keep it. */
  stateAt: (time: number) => BrainState;
  /** Returns the camera on the stage. */
  cameraAt: (time: number, aspect: number, compact: boolean) => CameraPose;
  labels: readonly { id: string; side: 'above' | 'below'; at: Place }[];
  labelAt: (id: string, time: number, compact: boolean) => number;
  insetAt: (time: number) => number;
  /** From where the flat stand-in looks: 0 from the side, 1 from behind. */
  flatAt: (time: number) => number;
  /** First and last moment at which something happens in a step, for the test of the pace. */
  eventsOf: (phase: string) => { first: number; last: number };
}

/** Turns a mirrored place to the other side. */
const mirror = ([x, y, z]: Place): Place => [-x, y, z];

/** Splits `name:side`. */
function splitRef(ref: string): { name: string; side: 'left' | 'right' | undefined } {
  const [name, side] = ref.split(':') as [string, 'left' | 'right' | undefined];
  return { name, side };
}

/** Returns the named place of a story. An unknown name, or a missing or needless side, throws. */
export function resolvePoint(story: Pick<BrainStory, 'points'>, ref: string): BrainPoint {
  const { name, side } = splitRef(ref);
  const point: BrainPoint | undefined = story.points?.[name] ?? (POINTS as Readonly<Record<string, BrainPoint>>)[name];
  if (!point) throw new Error(`Unknown place: ${ref}`);
  if (Boolean(point.single) === Boolean(side)) throw new Error(point.single ? `${ref}: this place has no sides` : `${ref}: add :left or :right`);
  return side === 'right' ? { ...point, at: mirror(point.at) } : point;
}

/** Adds two lights so that the sum rises smoothly and never exceeds 1. */
const join = (a: number, b: number) => 1 - (1 - a) * (1 - b);

/** Prepares a story for playing. */
export function playStory<Phase extends string>(scene: { phases: readonly Pick<ScenePhase<Phase>, 'id' | 'seconds'>[] }, story: BrainStory<Phase>): BrainPlay {
  const ranges = new Map<string, { start: number; end: number }>();
  let duration = 0;
  for (const { id, seconds } of scene.phases) ranges.set(id, { start: duration, end: (duration += seconds) });
  /** Returns the seconds of a window. */
  const resolve = ({ in: phase, from = 0, to = 1, until = phase }: Window<Phase>) => {
    const [first, last] = [ranges.get(phase), ranges.get(until)];
    if (!first || !last) throw new Error(`Unknown step: ${phase} or ${until}`);
    const range = { start: mix(first.start, first.end, from), end: mix(last.start, last.end, to) };
    if (range.start >= range.end) throw new Error(`A window in ${phase} ends before it starts`);
    return range;
  };
  const placeOf = (at: string | Place) => (typeof at === 'string' ? resolvePoint(story, at).at : at);

  const paths: PlayedPath[] = Object.entries(story.paths).map(([id, { through, kind = 'plain', fades = false }]) => ({ id, kind, fades, course: createCourse(through.map(placeOf)) }));

  // Lights, by the thing they fall on.
  interface Light { start: number; end: number; level: number; fade?: number; tone?: RegionId | undefined; surface?: boolean }
  const onMeshes = new Map<string, [left: Light[], right: Light[]]>();
  const onSpots = new Map<string, Light[]>();
  const dimMeshes: typeof onMeshes = new Map();
  const dimSpots: typeof onSpots = new Map();
  const everyLight: Light[] = [];
  // Lines, and the moments at which signals set off.
  const onPaths = paths.map(() => ({ shown: [] as Light[], signals: [] as { start: number; speed: number }[] }));
  const events: { start: number; end: number }[] = [];

  /** Returns the names, with their sides, of the places that `spot:name` stands for. */
  const refsOf = (name: string, side: Side) => {
    const point = story.points?.[name] ?? (POINTS as Readonly<Record<string, BrainPoint>>)[name];
    return point?.single ? [name] : (['left', 'right'] as const).filter((half) => side === 'both' || side === half).map((half) => `${name}:${half}`);
  };
  /** Returns the meshes that a target which is not a spot stands for. */
  const meshesOf = (target: string) => (target.startsWith('mesh:') ? [target.slice(5)] : isRegionId(target) ? getRegionMeshes(target) : [target]);

  /** Tells whether the layer of a mesh hides what lies behind it in a step. */
  const isDense = (mesh: string, phase: Phase) => story.steps[phase].layers?.[isRegionId(mesh) ? getRegion(mesh).layer : 'white-matter'] === 'dense';

  /** The same for the region that a named place belongs to. */
  const isDenseAt = (ref: string, phase: Phase) => {
    const { region } = resolvePoint(story, ref);
    return region !== undefined && isDense(getRegionMeshes(region)[0]!, phase);
  };

  for (const cue of story.cues) {
    const range = resolve(cue);
    if ('dim' in cue) {
      const { side = 'both', level = 1, fade = FADES.dim, surface = false } = cue;
      const loss = { ...range, level, fade };
      everyLight.push(loss);
      events.push(range);
      for (const target of Array.isArray(cue.dim) ? (cue.dim as readonly string[]) : [cue.dim as string]) {
        if (target === 'spinal-cord') throw new Error('The spinal cord is only a sketch and cannot go dark');
        if (target.startsWith('spot:')) {
          for (const ref of refsOf(target.slice(5), side)) {
            dimSpots.set(ref, [...(dimSpots.get(ref) ?? []), { ...loss, surface: surface || isDenseAt(ref, cue.in) }]);
            // The place has to be known to the stage, even if no light ever falls on it.
            if (!onSpots.has(ref)) onSpots.set(ref, []);
          }
          continue;
        }
        for (const mesh of meshesOf(target)) {
          const halves = dimMeshes.get(mesh) ?? [[], []];
          const own = { ...loss, surface: surface || isDense(mesh, cue.in) };
          if (side !== 'right') halves[0].push(own);
          if (side !== 'left') halves[1].push(own);
          dimMeshes.set(mesh, halves);
          if (!onMeshes.has(mesh)) onMeshes.set(mesh, [[], []]);
        }
      }
      continue;
    }
    if ('light' in cue) {
      const { side = 'both', level = 1, tone, surface = false } = cue;
      const light = { ...range, level };
      everyLight.push(light);
      events.push(range);
      for (const target of Array.isArray(cue.light) ? (cue.light as readonly string[]) : [cue.light as string]) {
        if (target.startsWith('spot:')) {
          for (const ref of refsOf(target.slice(5), side)) onSpots.set(ref, [...(onSpots.get(ref) ?? []), { ...light, surface: surface || isDenseAt(ref, cue.in) }]);
          continue;
        }
        for (const mesh of meshesOf(target)) {
          const halves = onMeshes.get(mesh) ?? [[], []];
          const toned = { ...light, tone: tone ?? (isRegionId(target) ? target : undefined), surface: surface || isDense(mesh, cue.in) };
          if (halves.flat().some((other) => other.tone !== toned.tone && other.start < toned.end && toned.start < other.end)) throw new Error(`${mesh} would have two colours at once in ${cue.in}`);
          if (side !== 'right') halves[0].push(toned);
          if (side !== 'left') halves[1].push(toned);
          onMeshes.set(mesh, halves);
        }
      }
    } else {
      const { level = 0.8, signals } = cue;
      (Array.isArray(cue.path) ? (cue.path as readonly string[]) : [cue.path as string]).forEach((id, order) => {
        const index = paths.findIndex((path) => path.id === id);
        if (index < 0) throw new Error(`Unknown path: ${id}`);
        const line = onPaths[index]!;
        line.shown.push({ ...range, level });
        if (!signals) return;
        const { after = 0.5, every, speed = SIGNAL.speed, stagger = 0 } = signals;
        // The trail has left the line as well before the line goes.
        const trip = (paths[index]!.course.length + SIGNAL.trail * 1.6) / speed;
        let sent = 0;
        for (let start = range.start + after + stagger * order; start + trip <= range.end; start += every ?? Infinity) {
          line.signals.push({ start, speed });
          events.push({ start, end: start + trip });
          sent += 1;
        }
        if (sent === 0) throw new Error(`No signal on ${id} can arrive before its line goes in ${cue.in}`);
      });
    }
  }
  onPaths.forEach(({ signals }) => signals.sort((a, b) => a.start - b.start));

  const spots = [...onSpots.keys()].map((ref) => {
    const { at, radius, region } = resolvePoint(story, ref);
    return { ref, at, radius, region };
  });

  /** Returns the light of several cues at a moment. It breathes a little, so that the picture stays alive. */
  const shine = (lights: readonly Light[], time: number) => {
    let sum = 0;
    for (const { start, end, level, fade: seconds = FADES.light } of lights) {
      if (time <= start || time >= end) continue;
      const fade = Math.min(seconds, (end - start) / 2);
      sum = join(sum, level * pulse(time, start, end, fade) * (0.94 + 0.06 * Math.cos((time - start) * 2)));
    }
    return sum;
  };

  /** Returns a value that belongs to the steps and changes softly at the beginning of each. */
  const perStep = (valueOf: (step: StoryStep) => number, seconds: number = FADES.layer) => {
    const values = scene.phases.map(({ id }) => ({ start: ranges.get(id)!.start, value: valueOf(story.steps[id]) }));
    return (time: number) => {
      const index = Math.max(0, values.findLastIndex(({ start }) => time >= start));
      const { start, value } = values[index]!;
      return index === 0 ? value : mix(values[index - 1]!.value, value, ramp(time, start, start + seconds));
    };
  };
  const layerValues = LAYERS.map((layer) => {
    const lookOf = ({ layers }: StoryStep) => LOOKS[layers?.[layer] ?? 'glass'];
    return { layer, opacity: perStep((step) => lookOf(step).opacity), density: perStep((step) => lookOf(step).density) };
  });
  const networkAt = perStep(({ network = 0.35 }) => network);
  const cordAt = perStep(({ cord }) => (cord ? 1 : 0));

  const state: BrainState = {
    layers: Object.fromEntries(LAYERS.map((layer) => [layer, { opacity: 1, density: 0 }])) as BrainState['layers'],
    network: 0,
    cord: 0,
    lit: new Map([...onMeshes.keys()].map((mesh) => [mesh, [0, 0]])),
    dim: new Map([...onMeshes.keys()].map((mesh) => [mesh, [0, 0]])),
    dimSpots: new Map(spots.map(({ ref }) => [ref, 0])),
    tones: new Map(),
    surface: new Map(),
    spots: new Map(spots.map(({ ref }) => [ref, 0])),
    spotlight: 0,
    lines: paths.map(() => ({ level: 0, heads: Array.from({ length: HEADS }, () => ({ at: 0, strength: 0 })) })),
  };

  /** Tells whether a cue is on. */
  const isOnAt = (time: number) => ({ start, end }: Light) => time > start && time < end;

  /** Fills in the state for a moment. */
  const update = (time: number) => {
    for (const { layer, opacity, density } of layerValues) {
      state.layers[layer].opacity = opacity(time);
      state.layers[layer].density = density(time);
    }
    state.network = networkAt(time);
    state.cord = cordAt(time);
    const isOn = isOnAt(time);
    for (const [mesh, [left, right]] of onMeshes) {
      const halves = state.lit.get(mesh)!;
      halves[0] = shine(left, time);
      halves[1] = shine(right, time);
      const now = [...left, ...right].find(isOn);
      state.tones.set(mesh, now?.tone);
      state.surface.set(mesh, (now ?? dimMeshes.get(mesh)?.flat().find(isOn))?.surface ?? false);
    }
    for (const [mesh, [left, right]] of dimMeshes) {
      const halves = state.dim.get(mesh)!;
      halves[0] = shine(left, time);
      halves[1] = shine(right, time);
    }
    for (const [ref, losses] of dimSpots) state.dimSpots.set(ref, shine(losses, time));
    for (const [ref, lights] of onSpots) state.spots.set(ref, shine(lights, time));
    // A place is drawn on the first mesh of its region, which has no light of its own then.
    for (const { ref, region } of spots) {
      const mesh = region && getRegionMeshes(region)[0]!;
      if (!mesh || onMeshes.get(mesh)?.flat().some(isOn) || dimMeshes.get(mesh)?.flat().some(isOn)) continue;
      const own = [...onSpots.get(ref)!, ...(dimSpots.get(ref) ?? [])].find(isOn);
      if (own) state.surface.set(mesh, own.surface ?? false);
    }
    state.spotlight = shine(everyLight, time);
    onPaths.forEach(({ shown, signals }, index) => {
      const line = state.lines[index]!;
      line.level = 0;
      for (const { start, end, level } of shown) line.level = join(line.level, level * pulse(time, start, end, FADES.path));
      for (const head of line.heads) head.at = head.strength = 0;
      const { length } = paths[index]!.course;
      signals.forEach(({ start, speed }, number) => {
        const at = (time - start) * speed;
        if (at <= 0 || at >= length + SIGNAL.trail * 1.6) return;
        const head = line.heads[number % HEADS]!;
        head.at = at;
        head.strength = ramp(at, 0, 0.12) * (1 - ramp(at, length + SIGNAL.trail * 0.9, length + SIGNAL.trail * 1.6));
      });
    });
  };
  let shownTime = Number.NaN;

  // The camera, for wide and narrow pictures.
  const insetRange = story.inset && resolve(story.inset.when);
  const insetAt = (time: number) => (insetRange ? pulse(time, insetRange.start, insetRange.end + 0.4, 0.8) : 0);
  const [wide, narrow] = [false, true].map((compact) =>
    createCameraPath(
      scene.phases,
      Object.fromEntries(
        scene.phases.map(({ id }): [string, Shot] => {
          const step = story.steps[id];
          const { look = [0, 0, 0], azimuth, elevation, width, height, drift = 0 } = { ...step, ...(compact && step.narrow) };
          return [id, {
            look: [look[0] * SCALE, look[1] * SCALE, look[2] * SCALE], azimuth: (azimuth * Math.PI) / 180, elevation: (elevation * Math.PI) / 180,
            width: width * SCALE, height: height * SCALE, drift: (drift * Math.PI) / 180,
          }];
        }),
      ) as Record<Phase, Shot>,
    ),
  ) as [ReturnType<typeof createCameraPath>, ReturnType<typeof createCameraPath>];

  const labels = Object.entries<StoryLabel<Phase, string> | 'inset'>(story.labels).filter((entry): entry is [string, StoryLabel<Phase, string>] => entry[1] !== 'inset');
  const labelWindows = new Map(labels.map(([id, { when, wideOnly }]) => [id, { wideOnly, ranges: (Array.isArray(when) ? (when as readonly Window<Phase>[]) : [when as Window<Phase>]).map(resolve) }]));
  const flatAt = perStep(({ flat }) => (flat === 'back' ? 1 : 0), 0.8);

  return {
    duration,
    paths,
    spots,
    stateAt: (time) => {
      if (time !== shownTime) update(time);
      shownTime = time;
      return state;
    },
    cameraAt: (time, aspect, compact) => {
      const share = insetAt(time) * (compact ? 0.36 : 0.3);
      const pose = (compact ? narrow : wide)(time, aspect * (1 - share));
      return { ...pose, aside: share / 2 };
    },
    labels: labels.map(([id, { side, at }]) => ({ id, side, at: placeOf(at) })),
    labelAt: (id, time, compact) => {
      const label = labelWindows.get(id);
      if (!label || (compact && label.wideOnly)) return 0;
      return label.ranges.reduce((sum, { start, end }) => join(sum, pulse(time, start, end, FADES.label)), 0);
    },
    insetAt,
    flatAt,
    eventsOf: (phase) => {
      const { start, end } = ranges.get(phase)!;
      const own = events.filter((event) => event.start >= start && event.start < end);
      return { first: Math.min(...own.map((event) => event.start)), last: Math.max(...own.map((event) => event.end)) };
    },
  };
}
