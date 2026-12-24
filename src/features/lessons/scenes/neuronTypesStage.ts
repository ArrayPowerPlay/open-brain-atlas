/**
 * The scene "Many shapes of neurons" on a 3D stage, as plain functions of time:
 * the camera of each step, cell visibility and spotlight levels, travelling signals,
 * skin touch, muscle twitch, Purkinje rotation, and label positions/visibility.
 * NeuronTypesStage.tsx draws it.
 */
import { neuronTypes, phaseRange } from '../../../data/lessons/index.ts';
import { clamp01, ease, mix, pulse, ramp } from '../drawing/motion.ts';
import { createCameraPath, type CameraPose, type Shot, type Spot } from '../stage3d/cameraPath.ts';
import type { TravellingSignal } from '../stage3d/glowMaterials.ts';
import {
  APPEARING, CONTACT, FAMOUS_RUNS, INTERNEURON_RUNS, MOTOR_RUNS, SENSORY_RUNS, TOUCHES, TURNING, TWITCHES,
  type CellId, type PhaseId, type Stretch,
} from './neuronTypesModel.ts';
import { CELLS, GROUP_STEP, typesModel, type TypesModel } from './neuronTypesShape.ts';

export { CELLS, typesModel, type CellId, type TypesModel };
export type LabelId = keyof typeof neuronTypes.labels;

/** Opening close-up on the familiar motor neuron before the camera pulls back to show the others. */
const OPENING_WIDE: Shot = { look: [4.2, -3.55, 0], azimuth: -0.22, elevation: 0.14, width: 12.6, height: 7.4, drift: 0.03 };
const OPENING_NARROW: Shot = { look: [3.2, -3.55, 0], azimuth: -0.32, elevation: 0.12, width: 10.6, height: 7.2, drift: 0.025 };

/** Camera framing for each step on wide (desktop) screens. */
const WIDE_SHOTS: Record<PhaseId, Shot> = {
  lineup: { look: [0.4, -0.25, 0], azimuth: -0.14, elevation: 0.1, width: 27.6, height: 14.2, drift: 0.02 },
  sensory: { look: [-4.4, 3.9, 0], azimuth: -0.14, elevation: 0.11, width: 15.6, height: 7.6, drift: 0.02 },
  motor: { look: [5.2, -3.55, 0], azimuth: 0.12, elevation: 0.12, width: 17.5, height: 8.2, drift: 0.02 },
  interneuron: { look: [4.2, 1.15, 0.2], azimuth: -0.12, elevation: 0.14, width: 8.2, height: 6.0, drift: 0.025 },
  pyramidal: { look: [9.0, 2.05, -0.9], azimuth: -0.18, elevation: 0.08, width: 7.4, height: 7.6, drift: 0.025 },
  purkinje: { look: [-6.3, -2.55, 0.2], azimuth: 0.06, elevation: 0.06, width: 8.2, height: 7.0, drift: 0.025 },
  chain: { look: [0.5, 0.1, 0], azimuth: -0.08, elevation: 0.09, width: 27.6, height: 13.6, drift: 0.015 },
};

/** Camera framing for compact (phone) screens, matching LAYOUT.light in neuronTypesShape.ts. */
const NARROW_SHOTS: Record<PhaseId, Shot> = {
  lineup: { look: [0.6, -0.25, 0], azimuth: -0.14, elevation: 0.08, width: 20.6, height: 13.4, drift: 0.015 },
  sensory: { look: [-3.1, 3.9, 0], azimuth: -0.16, elevation: 0.1, width: 12.8, height: 7.8, drift: 0.018 },
  motor: { look: [4.0, -3.55, 0], azimuth: 0.14, elevation: 0.1, width: 13.0, height: 7.8, drift: 0.018 },
  interneuron: { look: [3.65, 1.15, 0.2], azimuth: -0.12, elevation: 0.12, width: 7.6, height: 5.8, drift: 0.02 },
  pyramidal: { look: [7.7, 2.05, -0.9], azimuth: -0.18, elevation: 0.08, width: 6.4, height: 7.4, drift: 0.02 },
  purkinje: { look: [-5.0, -2.55, 0.2], azimuth: 0.06, elevation: 0.06, width: 7.2, height: 6.6, drift: 0.02 },
  chain: { look: [0.6, 0.1, 0], azimuth: -0.08, elevation: 0.08, width: 20.6, height: 12.8, drift: 0.012 },
};

const widePath = createCameraPath(neuronTypes.phases, WIDE_SHOTS);
const narrowPath = createCameraPath(neuronTypes.phases, NARROW_SHOTS);

/** Converts a single shot to a camera pose at `aspect`, keeping the gentle drift alive. */
function poseOf(shot: Shot, time: number, aspect: number): CameraPose {
  const halfFov = ((38 * Math.PI) / 180) / 2;
  const needH = shot.height / 2;
  const needW = shot.width / (2 * aspect);
  const distance = Math.max(needH, needW) / Math.tan(halfFov);
  const drift = Math.sin(time * 0.45) * (shot.drift ?? 0);
  return {
    look: [...shot.look] as Spot,
    azimuth: shot.azimuth + drift,
    elevation: shot.elevation,
    distance,
  };
}

/** Returns the camera pose at `time`, smoothly pulling back from the opening motor neuron view. */
export function cameraAt(time: number, aspect: number, compact: boolean): CameraPose {
  const base = (compact ? narrowPath : widePath)(time, aspect);
  const pull = ease(ramp(time, APPEARING.start, APPEARING.end + 0.6));
  if (pull >= 1) return base;
  const open = poseOf(compact ? OPENING_NARROW : OPENING_WIDE, time, aspect);
  return {
    look: [mix(open.look[0], base.look[0], pull), mix(open.look[1], base.look[1], pull), mix(open.look[2], base.look[2], pull)],
    azimuth: mix(open.azimuth, base.azimuth, pull),
    elevation: mix(open.elevation, base.elevation, pull),
    distance: mix(open.distance, base.distance, pull),
  };
}

/** Staggered fade-in so the other four cells appear smoothly during `lineup`. */
const APPEAR_DELAY: Record<CellId, number> = {
  motor: 0,
  sensory: 0.1,
  interneurons: 0.35,
  pyramidal: 0.6,
  purkinje: 0.85,
};

/** How visible a cell is (0–1). The motor neuron is present from second 0. */
export function cellShow(id: CellId, time: number): number {
  if (id === 'motor') return 1;
  const delay = APPEAR_DELAY[id];
  return ease(ramp(time, APPEARING.start + delay, APPEARING.end - 0.1 + delay * 0.4));
}

/** How visible the piece of skin is (0–1). */
export const skinShow = (time: number) => ease(ramp(time, APPEARING.start + 0.1, APPEARING.end));

/** How visible the muscle is (0–1). */
export const muscleShow = (time: number) => ease(ramp(time, APPEARING.start + 0.25, APPEARING.end));

/** Returns how strongly a phase is currently active (0–1). */
function phaseWeight(id: PhaseId, time: number): number {
  const { start, end } = phaseRange(neuronTypes, id);
  return pulse(time, start, end + 0.5, 0.7);
}

/** Returns the spotlight strength (0–1) for a given cell at `time`. */
export function cellFocus(id: CellId, time: number): number {
  const chain = phaseWeight('chain', time);
  const own = id === 'interneurons' ? phaseWeight('interneuron', time) : phaseWeight(id, time);
  const inChain = id === 'sensory' || id === 'interneurons' || id === 'motor' ? chain : 0;
  return clamp01(Math.max(own, inChain));
}

/** How much brightness a cell gets (dimmed when another cell is in the spotlight). */
export function cellBrightness(id: CellId, time: number): number {
  const lineup = 1 - Math.min(1, (['sensory', 'motor', 'interneuron', 'pyramidal', 'purkinje', 'chain'] as PhaseId[]).reduce((s, p) => s + phaseWeight(p, time), 0));
  const focus = cellFocus(id, time);
  const breath = 0.06 * Math.sin(time * 2.1 + APPEAR_DELAY[id] * 4);
  const chain = phaseWeight('chain', time);
  // In the final chain step, push pyramidal and purkinje further back so the 3-cell chain reads instantly.
  const rest = id === 'pyramidal' || id === 'purkinje' ? mix(0.32, 0.16, chain) : 0.34;
  return mix(rest, 1.05 + breath, Math.max(focus, lineup * 0.92));
}

/** Returns the 6 zone brightness levels for a cell. */
export function levelsAt(id: CellId, time: number): number[] {
  const level = cellBrightness(id, time);
  const levels = [level, level, level, level, level, level];
  if (id === 'sensory' || id === 'motor') {
    // Keep myelin slightly softer so the axon and nodes stay readable inside.
    levels[5] = level * 0.78;
  }
  return levels;
}

/** Helper to turn a stretch into a travelling signal. */
function travel(time: number, { start, end }: Stretch, from: number, to: number, tail: number, stagger = 0, boost = 1): TravellingSignal[] {
  if (time <= start || time >= end) return [];
  const share = (time - start) / (end - start);
  return [{ at: mix(from, to + stagger + tail * 1.4, share), tail, stagger, strength: pulse(time, start, end, 0.22) * boost }];
}

/** Returns the travelling signals inside `id` at `time` (at most 3). */
export function signalsAt(id: CellId, time: number, model: TypesModel): TravellingSignal[] {
  const { reach } = model.cells[id];
  const out: TravellingSignal[] = [];

  if (id === 'sensory') {
    SENSORY_RUNS.forEach((run, index) => {
      const isChain = index === 1;
      out.push(...travel(time, run, reach.from - 0.2, reach.to, isChain ? 1.65 : 0.85, 0, isChain ? 1.25 : 1));
    });
  } else if (id === 'motor') {
    MOTOR_RUNS.forEach((run, index) => {
      const isChain = index === 1;
      out.push(...travel(time, run.gather, reach.from - 0.2, -0.15, isChain ? 1.1 : 0.7, 0.75, isChain ? 1.25 : 1));
      out.push(...travel(time, run.out, 0.9, reach.to, isChain ? 1.85 : 0.9, 0, isChain ? 1.25 : 1));
    });
  } else if (id === 'interneurons') {
    INTERNEURON_RUNS.forEach((run, index) => {
      const isChain = index === 4;
      const base = GROUP_STEP * (run.cell + 1);
      out.push(...travel(time, run, base + reach.from - 0.15, base + reach.to, isChain ? 1.35 : 0.95, 0, isChain ? 1.25 : 1));
    });
  } else if (id === 'pyramidal' || id === 'purkinje') {
    const run = FAMOUS_RUNS[id];
    out.push(...travel(time, run.gather, reach.from - 0.2, 0.05, 0.85));
    out.push(...travel(time, run.out, 0.15, reach.to, 0.85));
  }

  return out.slice(0, 3);
}

/**
 * State of the gentle stimulus touching the skin:
 * - `offset`: distance in front of the outer skin surface (0 when touching, >0 when away)
 * - `press`: how deeply the skin gives way (0–1)
 * - `show`: visibility of the soft touch probe (0–1)
 */
export function touchAt(time: number): { offset: number; press: number; show: number } {
  let press = 0;
  let show = 0;
  let offset = 1.6;
  for (const touch of TOUCHES) {
    if (time < touch.start - 0.4 || time > touch.end + 0.4) continue;
    const contactStart = touch.start + CONTACT;
    const leaveStart = touch.end - 0.65;
    const arriving = ramp(time, touch.start, contactStart);
    const leaving = ramp(time, leaveStart, touch.end);
    const presence = arriving * (1 - leaving);
    const dent = ramp(time, contactStart - 0.15, contactStart + 0.5) * (1 - ramp(time, leaveStart - 0.3, leaveStart + 0.35));
    show = Math.max(show, pulse(time, touch.start, touch.end, 0.35));
    press = Math.max(press, dent);
    offset = Math.min(offset, mix(1.4, -0.14, presence));
  }
  return { offset, press, show };
}

/** How strongly the muscle shortens and bulges (0–1). */
export function muscleContract(time: number): number {
  let value = 0;
  for (const twitch of TWITCHES) {
    const up = ramp(time, twitch.start, twitch.start + 0.55);
    const down = ramp(time, twitch.end - 0.7, twitch.end);
    value = Math.max(value, up * (1 - down));
  }
  return value;
}

/** Angle (radians) by which the Purkinje cell turns around its vertical axis to show its flat side. */
export function purkinjeTurn(time: number): number {
  const away = ease(ramp(time, TURNING.away.start, TURNING.away.end));
  const back = ease(ramp(time, TURNING.back.start, TURNING.back.end));
  return (away - back) * 1.42; // ~81 degrees
}

/** Returns how visible a label is (0–1) at `time`. */
export function labelStrength(id: LabelId, time: number): number {
  if (id === 'met') {
    return ramp(time, 0.2, 0.7) * (1 - ramp(time, 2.2, 2.9));
  }
  const phaseOf: Record<Exclude<LabelId, 'met'>, PhaseId> = {
    skin: 'sensory',
    fibre: 'sensory',
    sideBody: 'sensory',
    dendrites: 'motor',
    axon: 'motor',
    muscle: 'motor',
    short: 'interneuron',
    apical: 'pyramidal',
    pyramid: 'pyramidal',
    fan: 'purkinje',
    sensory: 'chain',
    between: 'chain',
    motor: 'chain',
  };
  const { start, end } = phaseRange(neuronTypes, phaseOf[id]);
  return ramp(time, start + 1.5, start + 1.9) * (1 - ramp(time, end - 0.2, end + 0.25));
}

/** Returns the 3D position that a label points at, following the Purkinje rotation when needed. */
export function locate(id: LabelId, time: number, model: TypesModel): Spot {
  if (id === 'sensory') return model.marks.fibre;
  if (id === 'motor') return model.marks.axon;
  if (id === 'fan') {
    const angle = purkinjeTurn(time);
    const pivot = model.cells.purkinje.nuclei[0]!.at;
    const dx = model.marks.fan[0] - pivot[0];
    const dz = model.marks.fan[2] - pivot[2];
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return [pivot[0] + dx * cos + dz * sin, model.marks.fan[1], pivot[2] - dx * sin + dz * cos];
  }
  return model.marks[id];
}
