/**
 * The scene "Dopamine and prediction error" on a 3D stage, as plain functions of time: the neuron with its wide crown,
 * every spike of the whole scene and the messengers it releases, the lamp and the drop of juice, the camera and the
 * chart. DopamineStage.tsx draws it, DopaminePanel.tsx draws the chart. The trials themselves are in dopamineModel.ts.
 */
import type { BufferGeometry } from 'three';
import { DoubleSide, Matrix4, Mesh, MeshBasicMaterial, Vector3, type Raycaster } from 'three';
import { dopaminePredictionError, phaseRange, sceneDuration } from '../../../data/lessons/index.ts';
import { clamp01, mix, pulse, ramp, scatter } from '../drawing/motion.ts';
import { createArbor } from '../stage3d/axonArbor.ts';
import { createCameraPath, type CameraPose, type Shot, type Spot } from '../stage3d/cameraPath.ts';
import { growNeuron, type NeuronModel } from '../stage3d/neuronModel.ts';
import { firstFrom, type Course, type Pulse } from '../stage3d/pulseTrain.ts';
import { createTurned } from '../stage3d/turnedGlass.ts';
import {
  BASELINE, blockAt, BLOCKS, COMPARISON, currentRow, HIGHEST_RATE, JUICE, LIGHT, rate, ROWS, rowTime, spikes, TRIAL_END, TRIAL_START, type Trial,
} from './dopamineModel.ts';

type PhaseId = (typeof dopaminePredictionError.phases)[number]['id'];
export type LabelId = 'neuron' | 'light' | 'juice' | 'noJuice';

const range = (phase: PhaseId) => phaseRange(dopaminePredictionError, phase);
const learning = range('learning');
const omission = range('omission');
const error = range('error');
const END = sceneDuration(dopaminePredictionError);

/* ---------------------------------------------------------------- things */

/** Outlines of the glass things, from bottom to top, as pairs of radius and height. */
const LAMP_GLASS = [[0, -0.86], [0.25, -0.84], [0.29, -0.7], [0.32, -0.52], [0.45, -0.24], [0.62, 0.06], [0.68, 0.34], [0.6, 0.64], [0.4, 0.86], [0.18, 0.96], [0, 0.98]] as const;
const LAMP_BASE = [[0, -1.42], [0.1, -1.41], [0.17, -1.34], [0.27, -1.29], [0.3, -1.24], [0.265, -1.19], [0.31, -1.14], [0.275, -1.09], [0.32, -1.04], [0.285, -0.99], [0.33, -0.94], [0.32, -0.84], [0.29, -0.78], [0, -0.76]] as const;
const DROP = [[0, -0.72], [0.26, -0.69], [0.48, -0.56], [0.61, -0.34], [0.64, -0.1], [0.58, 0.14], [0.44, 0.4], [0.28, 0.66], [0.14, 0.9], [0.05, 1.08], [0, 1.14]] as const;

export interface DopamineModel {
  neuron: NeuronModel;
  lamp: { glass: BufferGeometry; base: BufferGeometry };
  drop: BufferGeometry;
  /** Turn of the neuron around the line of sight: on a narrow picture its axon runs downwards. */
  turn: number;
  /** Centres of the lamp and the drop, and their size. */
  places: { lamp: Spot; drop: Spot };
  signSize: number;
  /** Centres of the bulbs after the turn, and how far each is along the axon. */
  bulbs: readonly { at: Spot; along: number }[];
  anchors: Record<LabelId, Spot>;
  releases: readonly Release[];
}

/** Messengers that leave one bulb after one spike. */
export interface Release {
  time: number;
  bulb: number;
  seed: number;
}

const models = new Map<string, DopamineModel>();

/** Returns the things of this scene, built on the first call. */
export function dopamineModel(compact: boolean): DopamineModel {
  const detail = compact ? 'light' : 'full';
  const known = models.get(detail);
  if (known) return known;
  const neuron = growNeuron({
    seed: 34,
    detail,
    axon: [[2.3, -0.1, 0.1], [3.6, -0.32, 0.25], [4.7, -0.12, 0]],
    smooth: true,
    ending: createArbor({ boughs: [1.02, 0.06, -0.92], lengths: compact ? [1.9, 1.5, 1.15] : [1.7, 1.35, 1.05, 0.75], forks: [0.95, 0.85, 0.8] }),
  });
  const turn = compact ? -Math.PI / 2 : 0;
  const matrix = new Matrix4().makeRotationZ(turn);
  /** Returns where a place on the neuron is after the turn. */
  const turned = (point: Vector3): Spot => point.clone().applyMatrix4(matrix).toArray();
  const places: DopamineModel['places'] = compact ? { lamp: [-2.7, -3.7, 0.6], drop: [2.5, -3.9, 0.6] } : { lamp: [4.45, 3.15, 0.4], drop: [4.1, -2.75, 0.4] };
  const signSize = compact ? 1 : 0.86;
  const bulbs = neuron.bulbs.map((bulb, index) => ({ at: turned(bulb), along: neuron.bulbWays[index]! }));
  const drop: Spot = [places.drop[0], places.drop[1] - 0.2, places.drop[2] + 0.5];
  const model: DopamineModel = {
    neuron,
    lamp: { glass: createTurned(LAMP_GLASS, compact ? 24 : 40), base: createTurned(LAMP_BASE, compact ? 20 : 32) },
    drop: createTurned(DROP, compact ? 24 : 40),
    turn,
    places,
    signSize,
    bulbs,
    anchors: { neuron: [0.1, compact ? 0.2 : 0.35, 0.8], light: [places.lamp[0], places.lamp[1] + 0.5, places.lamp[2] + 0.4], juice: drop, noJuice: drop },
    releases: releasesOf(bulbs),
  };
  models.set(detail, model);
  return model;
}

/* ---------------------------------------------------------------- spikes */

/** How signals run along the axon. */
export const COURSE: Course = { from: 1.2, speed: 8, tail: 0.24 };

/** Trial of each outcome that is compared at the end. The seeds are chosen so that even a single trial shows the pattern. */
export const OUTCOMES: readonly { name: 'better' | 'same' | 'worse'; event: 'surprising' | 'expected' | 'missed'; sign: string; seed: number; trial: Trial }[] = [
  { name: 'better', event: 'surprising', sign: '+', seed: 66, trial: { learned: 0, light: false, juice: true } },
  { name: 'same', event: 'expected', sign: '0', seed: 64, trial: { learned: 1, light: true, juice: true } },
  { name: 'worse', event: 'missed', sign: '−', seed: 72, trial: { learned: 1, light: true, juice: false } },
];
/** Part of the trial that the comparison shows, around the moment of the juice. */
export const OUTCOME_SPAN = { from: JUICE - 0.55, to: JUICE + 0.95 } as const;

/** Returns the spikes of one row of a set of trials, in trial time. The chart and the neuron both use them. */
export const rowSpikes = (block: number, row: number) =>
  spikes(BLOCKS[block]!.trials[row]!, row + 1 + block * ROWS).filter((spike) => spike < TRIAL_END);

/** Returns the outcome whose curve is being drawn, and the moment of its trial. */
export function outcomeAt(time: number): { index: number; now: number } | undefined {
  const index = COMPARISON.findLastIndex(({ start }) => time >= start);
  if (index < 0) return undefined;
  const { start, end } = COMPARISON[index]!;
  return time >= end ? undefined : { index, now: mix(OUTCOME_SPAN.from, OUTCOME_SPAN.to, ramp(time, start, end)) };
}

/** Lists every spike of the scene in order: those of the trials, and the usual ones in between, when no chart runs. */
function createSpikes(): Pulse[] {
  const list: Pulse[] = [];
  /** Lets the neuron tick over between two moments. */
  const idle = (from: number, to: number) => {
    for (let time = from + 0.12, item = 0; time < to - 0.12; item += 1) {
      list.push({ time, strength: 0.85 });
      time += 0.34 * (0.6 + 0.9 * scatter(from * 13 + item));
    }
  };
  let free = -2;
  BLOCKS.forEach((block, index) => {
    idle(free, block.start);
    // When all rows run together, the neuron on stage is the one of the first row.
    const rows = block.oneByOne ? ROWS : 1;
    const stretch = block.seconds / (TRIAL_END - TRIAL_START);
    for (let row = 0; row < rows; row += 1) {
      const begin = block.start + row * block.seconds;
      // In quick trials signals follow so closely that each alone is fainter: only a burst adds up to full brightness.
      rowSpikes(index, row).forEach((spike) => list.push({ time: begin + (spike - TRIAL_START) * stretch, strength: block.oneByOne ? 0.4 : 0.85 }));
    }
    free = block.start + rows * block.seconds;
  });
  idle(free, COMPARISON[0]!.start);
  COMPARISON.forEach(({ start, end }, index) => {
    const until = COMPARISON[index + 1]?.start ?? end;
    const wanted = spikes(OUTCOMES[index]!.trial, OUTCOMES[index]!.seed).filter((spike) => spike > OUTCOME_SPAN.from && spike < OUTCOME_SPAN.to);
    // The curve speeds up and slows down as it is drawn, so its moments are found by walking along it.
    for (let time = start, next = 0; time < until && next < wanted.length; time += 0.002) {
      if (mix(OUTCOME_SPAN.from, OUTCOME_SPAN.to, ramp(time, start, end)) < wanted[next]!) continue;
      list.push({ time, strength: 0.85 });
      next += 1;
    }
  });
  idle(COMPARISON.at(-1)!.end, END + 2);
  return list.sort((a, b) => a.time - b.time);
}

/** Every spike of the scene in scene time. */
export const SPIKES: readonly Pulse[] = createSpikes();

/** How long released messengers stay visible. */
export const RELEASE_SECONDS = 1.5;

/** Lists all releases in order. A bulb does not answer every spike, and in quick trials only few are shown. */
function releasesOf(bulbs: DopamineModel['bulbs']): Release[] {
  return SPIKES.flatMap(({ time, strength }, spike) => {
    const every = strength < 0.5 ? 9 : 3;
    return bulbs.flatMap(({ along }, bulb) =>
      (spike + bulb * 2) % every === 0 ? [{ time: time + (along - COURSE.from) / COURSE.speed, bulb, seed: spike * 61 + bulb }] : [],
    );
  }).sort((a, b) => a.time - b.time);
}

/** Most messengers that are visible at once. The rest of the pool stays dark. */
export const GRAINS = { full: 170, light: 90 } as const;

/** Returns the firing rate at a moment of the scene, in spikes per second of trial time. */
export function rateAt(time: number): number {
  if (time >= error.start) {
    const outcome = outcomeAt(time);
    return outcome ? rate(OUTCOMES[outcome.index]!.trial, outcome.now) : BASELINE;
  }
  const block = blockAt(time);
  const row = currentRow(block, time);
  return rate(block.trials[row]!, rowTime(block, row, time));
}

/** Returns how far the rate has lately been above (0–1) or below (0 to −1) its usual level, smoothed over a fifth of a second. */
export function surpriseAt(time: number): number {
  const samples = 6;
  let sum = 0;
  for (let sample = 0; sample < samples; sample += 1) {
    const now = rateAt(time - (sample / (samples - 1)) * 0.2);
    sum += now > BASELINE ? (now - BASELINE) / (HIGHEST_RATE - BASELINE) : now / BASELINE - 1;
  }
  return sum / samples;
}

/** Returns the warm light in the cell body, which every spike lights up for a moment (0–1). */
export function chargeAt(time: number): number {
  let sum = 0;
  for (let index = firstFrom(SPIKES, time - 0.5); index < SPIKES.length && SPIKES[index]!.time < time; index += 1) {
    const age = time - SPIKES[index]!.time;
    sum += SPIKES[index]!.strength * 0.62 * ramp(age, 0, 0.06) * (1 - ramp(age, 0.06, 0.5));
  }
  return 1 - Math.exp(-sum);
}

/** Returns how much dopamine there is around the crown (0–1): it follows the spikes, late and smoothly. */
export function dopamineAt(time: number, along: number): number {
  const shifted = time - (along - COURSE.from) / COURSE.speed;
  let sum = 0;
  for (let index = firstFrom(SPIKES, shifted - 1.1); index < SPIKES.length && SPIKES[index]!.time < shifted; index += 1) {
    const age = shifted - SPIKES[index]!.time;
    sum += SPIKES[index]!.strength ** 2 * 0.16 * ramp(age, 0, 0.18) * (1 - ramp(age, 0.18, 1.1));
  }
  return 1 - Math.exp(-sum);
}

/** Returns the brightness of every zone of the neuron: more while it fires a burst, less while it is silent. */
export function levelsAt(time: number): number[] {
  const change = surpriseAt(time);
  const level = 1 + (change > 0 ? 0.35 * change : 0.5 * change);
  const crown = 0.12 * pulse(time, range('surprise').start, range('surprise').end, 1);
  return [level, level, level, level + crown, level + crown * 2, level];
}

/** Returns how far the light has spread from the cell body in the opening moments. */
export const revealAt = (time: number) => mix(1.2, 18, ramp(time, -0.4, 2.8));

/* ---------------------------------------------------------------- lamp and juice */

/** What the two signs do at a moment, each from 0 to 1. */
export interface Signs {
  /** How far they have grown into the picture. */
  lamp: number;
  drop: number;
  /** Light of the lamp, light of the drop, and how full of juice the drop is. */
  shining: number;
  glowing: number;
  fill: number;
  /** How clearly it shows that the drop stayed empty. */
  missing: number;
}

/** Returns the trial on stage and its moment, also during the comparison at the end. */
export function trialAt(time: number): { trial: Trial; now: number } {
  if (time >= error.start) {
    const outcome = outcomeAt(time);
    return { trial: OUTCOMES[outcome?.index ?? 0]!.trial, now: outcome?.now ?? TRIAL_START };
  }
  const block = blockAt(time);
  const row = currentRow(block, time);
  return { trial: block.trials[row]!, now: rowTime(block, row, time) };
}

/** Returns what the lamp and the drop do at a moment. */
export function signsAt(time: number): Signs {
  const { trial, now } = trialAt(time);
  const known = ramp(time, learning.start + 0.1, learning.start + 1.1);
  const comes = trial.juice ? 1 : 0;
  // Unexpected juice appears out of nowhere. Once a light announces it, the empty drop is there from the start.
  const sudden = comes * ramp(now, JUICE - 0.22, JUICE + 0.1) * (1 - ramp(now, JUICE + 0.75, JUICE + 1.15));
  return {
    lamp: known,
    drop: time < learning.start ? sudden : known,
    shining: trial.light ? ramp(now, LIGHT - 0.06, LIGHT + 0.12) * (1 - ramp(now, LIGHT + 0.45, LIGHT + 1.1)) : 0,
    glowing: comes * ramp(now, JUICE - 0.06, JUICE + 0.16) * (1 - ramp(now, JUICE + 0.4, JUICE + 0.88)),
    fill: comes * ramp(now, JUICE - 0.1, JUICE + 0.2) * (1 - ramp(now, JUICE + 0.45, JUICE + 0.88)),
    missing: ramp(time, omissionDue - 0.1, omissionDue + 0.5) * (1 - ramp(time, omission.end - 0.4, omission.end)),
  };
}

/** Moment of the scene at which the juice that does not come was due. */
const lastBlock = BLOCKS.at(-1)!;
export const omissionDue = lastBlock.start + ((JUICE - TRIAL_START) / (TRIAL_END - TRIAL_START)) * lastBlock.seconds;

/* ---------------------------------------------------------------- camera and labels */

/** Place of the chart: its width and its distance from the right edge, as shares of the picture. */
export const PANEL = { wide: { width: 0.385, edge: 0.0125 }, compact: { width: 0.52, edge: 0.02 } } as const;

const SHOTS: Record<PhaseId, Shot> = {
  baseline: { look: [2.9, 0, 0], azimuth: -0.3, elevation: 0.14, width: 21.4, height: 10.4, drift: 0.035 },
  surprise: { look: [2.9, 0, 0], azimuth: 0.12, elevation: 0.1, width: 22.4, height: 11, drift: -0.03 },
  learning: { look: [2.9, 0, 0], azimuth: -0.18, elevation: 0.12, width: 22.4, height: 11, drift: 0.02 },
  predicted: { look: [2.95, 0.05, 0], azimuth: 0.1, elevation: 0.14, width: 22.4, height: 11, drift: 0.02 },
  omission: { look: [2.9, -0.05, 0], azimuth: -0.12, elevation: 0.1, width: 21.8, height: 10.7, drift: -0.02 },
  error: { look: [2.9, 0, 0], azimuth: -0.24, elevation: 0.15, width: 22.4, height: 11, drift: 0.03 },
};
/** On a narrow picture the neuron stands upright beside the chart. */
const NARROW: Record<PhaseId, Shot> = {
  baseline: { look: [0, -2.4, 0], azimuth: -0.3, elevation: 0.08, width: 17, height: 13.6, drift: 0.035 },
  surprise: { look: [0, -2.95, 0], azimuth: 0.12, elevation: 0.05, width: 18.4, height: 15.4, drift: -0.02 },
  learning: { look: [0, -2.95, 0], azimuth: -0.08, elevation: 0.05, width: 18.4, height: 15.4, drift: 0.015 },
  predicted: { look: [0, -2.95, 0], azimuth: 0.06, elevation: 0.06, width: 18.4, height: 15.4, drift: 0.015 },
  omission: { look: [0, -2.95, 0], azimuth: -0.08, elevation: 0.04, width: 18, height: 15, drift: -0.015 },
  error: { look: [0, -2.95, 0], azimuth: -0.12, elevation: 0.05, width: 18.4, height: 15.4, drift: 0.02 },
};
const widePath = createCameraPath(dopaminePredictionError.phases, SHOTS);
const narrowPath = createCameraPath(dopaminePredictionError.phases, NARROW);

/** Returns the camera for a moment. The picture stands aside for the chart. */
export function cameraAt(time: number, aspect: number, compact: boolean): CameraPose {
  const { width, edge } = PANEL[compact ? 'compact' : 'wide'];
  return { ...(compact ? narrowPath : widePath)(time, aspect), aside: (width + edge) / 2 };
}

/** Returns the visibility of a label (0–1). On a narrow picture the chart alone names the light and the juice. */
export function labelStrength(id: LabelId, time: number, compact: boolean): number {
  if (id === 'neuron') {
    const { end } = range('baseline');
    return clamp01(ramp(time, 0.9, 1.5) * (1 - ramp(time, end - 0.3, end + 0.2)) + ramp(time, error.start + 1.8, error.start + 2.4));
  }
  if (compact) return 0;
  const from = learning.start + 1.1;
  const during = (start: number, end: number) => ramp(time, start, start + 0.5) * (1 - ramp(time, end - 0.4, end));
  if (id === 'light') return during(from, omission.end);
  if (id === 'noJuice') return during(omissionDue - 0.1, omission.end);
  const surprise = BLOCKS[1]!;
  const falls = surprise.start + ((JUICE - TRIAL_START) / (TRIAL_END - TRIAL_START)) * surprise.seconds;
  return clamp01(during(falls, falls + 1.5) + during(from, omission.start + 0.3));
}

/* ---------------------------------------------------------------- chart */

/** What the chart shows at a moment. */
export interface ChartState {
  /** Set of trials on show, how visible it is, and which row is running. */
  block: number;
  shown: number;
  row: number;
  /** How far the running row has come (0–1), and how visible the line at that place is. */
  share: number;
  playhead: number;
  /** Visibility of the titles and scales, which stay between two sets of trials. */
  axes: number;
  /** Visibility of the word that says how the neuron answered the juice. */
  answer: number;
  /** Visibility of the comparison, and how much of each of its curves is drawn. */
  summary: number;
  curves: readonly number[];
}

/** Returns what the chart shows at a moment. */
export function chartAt(time: number): ChartState {
  const current = blockAt(time);
  const block = BLOCKS.indexOf(current);
  const next = BLOCKS[block + 1];
  const row = currentRow(current, time);
  const now = rowTime(current, row, time);
  const leaves = next ? next.appears : error.start + 0.3;
  return {
    block,
    shown: ramp(time, current.appears, current.appears + 0.4) * (1 - ramp(time, leaves - 0.4, leaves)),
    row,
    share: shareOf(now),
    playhead: pulse(now, TRIAL_START, TRIAL_END, 0.12),
    answer: ramp(now, JUICE + 0.4, JUICE + 0.75),
    axes: 1 - ramp(time, error.start - 0.1, error.start + 0.3),
    // Only once the trials have faded out, so that both never lie on top of each other.
    summary: ramp(time, error.start + 0.3, error.start + 0.9),
    curves: COMPARISON.map(({ start, end }) => ramp(time, start, end)),
  };
}

/** Returns how visible the rate of one row is: fully while it runs, then as a faint trace that later rows are compared with. */
export function traceStrength(block: number, row: number, time: number): number {
  const { start, seconds, oneByOne } = BLOCKS[block]!;
  if (!oneByOne || row === ROWS - 1) return 1;
  const ends = start + (row + 1) * seconds;
  return 1 - 0.76 * ramp(time, ends - 0.12, ends + 0.2);
}

/** Share of a trial for which a new mark in the chart stays bright, about as long as its signal is on the axon. */
export const FRESH = 0.06;

/** Returns how far into a trial a moment is (0–1). */
export const shareOf = (now: number) => (now - TRIAL_START) / (TRIAL_END - TRIAL_START);

/* ---------------------------------------------------------------- for tests */

const pickable = new MeshBasicMaterial({ side: DoubleSide });

/** Returns the name of the thing that a ray meets first. */
export function thingAt(model: DopamineModel, ray: Raycaster, time: number): 'neuron' | 'light' | 'juice' | undefined {
  const { lamp, drop } = signsAt(time);
  const things = [
    { name: 'neuron', geometry: model.neuron.cell, at: [0, 0, 0] as const, size: 1, turn: model.turn },
    { name: 'light', geometry: model.lamp.glass, at: model.places.lamp, size: lamp * model.signSize, turn: 0 },
    { name: 'juice', geometry: model.drop, at: model.places.drop, size: drop * model.signSize, turn: 0 },
  ] as const;
  const meshes = things.map(({ name, geometry, at, size, turn }) => {
    const mesh = new Mesh(geometry, pickable);
    mesh.name = name;
    mesh.position.fromArray(at);
    mesh.scale.setScalar(Math.max(size, 0.001));
    mesh.rotation.z = turn;
    mesh.updateMatrixWorld();
    return mesh;
  });
  return ray.intersectObjects(meshes)[0]?.object.name as 'neuron' | 'light' | 'juice' | undefined;
}
