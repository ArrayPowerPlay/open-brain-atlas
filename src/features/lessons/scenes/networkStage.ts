/**
 * The scene "Neurons firing together" on a 3D stage, as plain functions of time: the camera, the light of every cell,
 * the signals under way and the labels. The spikes themselves come from networkModel.ts. NetworkStage.tsx draws it.
 */
import { DoubleSide, Mesh, MeshBasicMaterial, type Raycaster } from 'three';
import { networkFiring, phaseRange, sceneDuration } from '../../../data/lessons/index.ts';
import { clamp01, mix, pulse, ramp } from '../drawing/motion.ts';
import { createCameraPath, type CameraPose, type Shot, type Spot } from '../stage3d/cameraPath.ts';
import { activity, brightness, CELL_COUNT, INHIBITORY, inhibition, isInhibitory, SPARK, SPIKES, stepsFromSpark, TRAVEL } from './networkModel.ts';
import { BRAKE, networkShape, type NetworkShape } from './networkShape.ts';

const duration = sceneDuration(networkFiring);

/**
 * The chart covers the right of the picture. `width` and `edge` are shares of the picture's width, `seconds` is the
 * time that the chart shows at once. On a phone the whole scene would be too dense to tell one beat from the next.
 */
export const PANEL = {
  full: { width: 0.3, edge: 0.0125, seconds: duration },
  light: { width: 0.37, edge: 0.02, seconds: 18 },
} as const;

/** Returns how much of something at a place on the screen is left (0–1), so that nothing is cut off by the chart. Places run from -1 to 1. */
export function clearOfChart(place: number, compact: boolean): number {
  const { width, edge } = PANEL[compact ? 'light' : 'full'];
  const chart = 1 - 2 * (width + edge);
  return 1 - ramp(place, chart - CHART_FADE, chart);
}
/** Width of the strip beside the chart in which things fade out. */
export const CHART_FADE = 0.12;

/** Returns the first moment on the chart. It waits, glides along with the present, and stops at the end of the scene. */
export function chartStart(time: number, compact: boolean): number {
  const { seconds } = PANEL[compact ? 'light' : 'full'];
  const hidden = duration - seconds;
  if (hidden <= 0) return 0;
  /** Grows from 0 like the time after a moment, but sets off gently. */
  const after = (moment: number) => {
    const gone = time - moment;
    return gone <= -2 ? 0 : gone >= 2 ? gone : (gone + 2) ** 2 / 8;
  };
  const leaves = seconds * 0.76;
  return Math.min(hidden, after(leaves) - after(leaves + hidden));
}

/** Returns the share of the picture's width that the chart takes away from the network. */
const covered = (compact: boolean) => {
  const { width, edge } = PANEL[compact ? 'light' : 'full'];
  return width + edge * 2;
};

const quiet = phaseRange(networkFiring, 'quiet');
const spread = phaseRange(networkFiring, 'spread');
const brake = phaseRange(networkFiring, 'brake');
const rhythm = phaseRange(networkFiring, 'rhythm');
const fading = phaseRange(networkFiring, 'fading');

/** What the camera does, in more pieces than the text has: it comes close for the first moments of two steps. */
const FLIGHT = [
  { id: 'all', seconds: spread.start },
  { id: 'spark', seconds: 3 },
  { id: 'wave', seconds: spread.end - spread.start - 3 },
  { id: 'brake', seconds: 4.6 },
  { id: 'calm', seconds: brake.end - brake.start - 4.6 },
  { id: 'rhythm', seconds: rhythm.end - rhythm.start },
  { id: 'fading', seconds: fading.end - fading.start },
] as const;

/** Returns the camera's shots for a network. */
function shotsFor({ cells }: NetworkShape, compact: boolean): Record<(typeof FLIGHT)[number]['id'], Shot> {
  /** Returns the place that lies a share of the way from the middle of the network to a cell. */
  const towards = (cell: number, share: number) => cells[cell]!.map((value) => value * share) as unknown as Spot;
  const whole = compact ? { width: 16.4, height: 21 } : { width: 22.6, height: 16.4 };
  const near = compact ? { width: 9.5, height: 11 } : { width: 11.5, height: 8.6 };
  const middle: Spot = [0, 0, 0];
  return {
    all: { look: middle, azimuth: -0.32, elevation: 0.1, ...whole, drift: 0.035 },
    spark: { look: towards(SPARK, 0.82), azimuth: 0.26, elevation: 0.14, ...near, drift: 0.04 },
    wave: { look: middle, azimuth: 0.16, elevation: 0.12, ...whole, drift: 0.03 },
    brake: { look: towards(BRAKE, 0.85), azimuth: -0.2, elevation: 0.06, ...near, drift: 0.04 },
    calm: { look: middle, azimuth: -0.12, elevation: 0.1, ...whole, drift: 0.03 },
    rhythm: { look: middle, azimuth: 0.05, elevation: 0.17, ...whole, drift: 0.03 },
    fading: { look: middle, azimuth: compact ? 0.24 : 0.42, elevation: 0.24, width: whole.width * 1.06, height: whole.height * 1.06, drift: 0.025 },
  };
}

const paths = new Map<boolean, ReturnType<typeof createCameraPath>>();

/** Returns the camera for a moment. The network stands in the middle of what the chart leaves free. */
export function cameraAt(time: number, aspect: number, compact: boolean): CameraPose {
  const path = paths.get(compact) ?? createCameraPath(FLIGHT, shotsFor(networkShape(compact ? 'light' : 'full'), compact));
  paths.set(compact, path);
  const taken = covered(compact);
  return { ...path(time, aspect * (1 - taken)), aside: taken / 2 };
}

/** Times of each cell's spikes, in order. */
const TIMES = Array.from({ length: CELL_COUNT }, (_, cell) => SPIKES.filter((spike) => spike.cell === cell).map(({ time }) => time));

/** A front that has long left the end of every strand. */
export const GONE = 9;

/**
 * Returns how far a cell's signal has come along its strands: 0 at the cell body, 1 at the end, more once it has
 * arrived. `back` 0 asks for the latest signal, 1 for the one before, whose tail may still be visible.
 */
export function frontOf(cell: number, time: number, back: 0 | 1 = 0): number {
  const times = TIMES[cell]!;
  let latest = -1;
  while (latest + 1 < times.length && times[latest + 1]! <= time) latest += 1;
  const start = times[latest - back];
  return start === undefined ? GONE : Math.min(GONE, (time - start) / TRAVEL);
}

/** Moment at which the wave reaches each excitatory cell. */
const REACHED = Array.from({ length: CELL_COUNT }, (_, cell) =>
  stepsFromSpark().has(cell) ? TIMES[cell]!.find((time) => time >= spread.start)! : Infinity,
);

/** Rows of the chart from top to bottom. The excitatory cells stand in the order in which the wave reaches them. */
export const ROWS = {
  excitatory: Array.from({ length: CELL_COUNT }, (_, cell) => cell)
    .filter((cell) => !isInhibitory(cell))
    .sort((a, b) => REACHED[a]! - REACHED[b]!),
  inhibitory: INHIBITORY,
} as const;

/** Returns how much light a cell gets: 1 is normal, more for cells that the step is about, less for the others. */
export function levelOf(cell: number, time: number): number {
  const opening = ramp(time, -0.4 + (cell % 5) * 0.16, 1.3 + (cell % 5) * 0.16);
  // While both kinds are introduced, one neuron of each stands out.
  const naming = pulse(time, quiet.start + 1, quiet.end + 0.2, 1.1);
  const example = cell === LABELS.excitatory.cell || cell === LABELS.inhibitory.cell;
  const travelling = pulse(time, spread.start - 0.2, spread.end + 0.4, 1);
  // The neuron that starts the wave stands out from the beginning.
  const reached = cell === SPARK ? spread.start + 0.5 : REACHED[cell]!;
  const waiting = 1 - ramp(time, reached - 0.15, reached + 0.35);
  const braking = pulse(time, brake.start + 0.2, brake.end - 0.6, 1.1);
  const calm = 0.15 * ramp(time, fading.start + 3, fading.end);
  const own = isInhibitory(cell) ? (1 - 0.6 * travelling) * (1 + 0.35 * braking) : (1 - 0.6 * travelling * waiting) * (1 - 0.42 * braking);
  return mix(0.12, 1, opening) * own * (1 - calm) * (1 + (example ? 0.2 : -0.45) * naming);
}

/** Returns the light of a cell's latest spike (0–1). */
export const flashOf = brightness;

/** Returns how strongly inhibition holds the excitatory cells back (0–1). */
export const heldAt = inhibition;

/** Returns the soft light that fills the space when many cells fire at once (0–1). */
export const togetherAt = (time: number) => clamp01(activity(time) * 1.15) ** 2;

/** Labels of the picture. The same two words name different cells in different steps. */
export const LABELS = {
  excitatory: { cell: 7, text: 'excitatory', side: 'above', from: quiet.start + 1.4, to: quiet.end },
  inhibitory: { cell: BRAKE, text: 'inhibitory', side: 'below', from: quiet.start + 1.4, to: quiet.end },
  spark: { cell: SPARK, text: 'excitatory', side: 'above', from: spread.start + 1.2, to: spread.start + 3.2 },
  brake: { cell: BRAKE, text: 'inhibitory', side: 'above', from: brake.start + 1.5, to: brake.start + 5 },
} as const;
export type LabelId = keyof typeof LABELS;

/** Returns the visibility of a label (0–1). */
export function labelStrength(id: LabelId, time: number): number {
  const { from, to } = LABELS[id];
  return ramp(time, from, from + 0.6) * (1 - ramp(time, to - 0.1, to + 0.35));
}

/** Returns the spots that the labels name: on the bodies, next to the sign in the middle. */
export function anchorsOf({ cells, radius }: NetworkShape): Record<LabelId, Spot> {
  const spots = Object.entries(LABELS).map(([id, { cell, side }]) => {
    const [x, y, z] = cells[cell]!;
    return [id, [x, y + (side === 'above' ? 0.85 : -0.82) * radius, z + 0.3 * radius]];
  });
  return Object.fromEntries(spots) as Record<LabelId, Spot>;
}

const pickable = new MeshBasicMaterial({ side: DoubleSide });

/** Returns the cell whose body a ray meets first, or nothing if it meets a dendrite or a strand. */
export function cellAt({ glass }: NetworkShape, ray: Raycaster): number | undefined {
  const [hit] = ray.intersectObject(new Mesh(glass, pickable));
  if (!hit?.face) return undefined;
  const along = glass.getAttribute('along').getX(hit.face.a);
  return along > -0.35 && along < 0.2 ? glass.getAttribute('zone').getX(hit.face.a) : undefined;
}
