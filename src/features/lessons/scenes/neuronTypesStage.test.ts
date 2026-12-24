/**
 * Tests for the 3D view of "Many shapes of neurons":
 * - triangle budget (desktop < 220k, mobile < 110k counting depth + glass + halo passes plus backdrop headroom)
 * - continuous position and velocity at 60 fps for camera, cell visibility, spotlight levels, skin press, muscle twitch, Purkinje turn
 * - labels stay inside the picture across 4 screen sizes without jumping off-screen
 * - signals run in the right order and stay finite
 */
import { describe, expect, it } from 'vitest';
import { neuronTypes, phaseRange, sceneDuration } from '../../../data/lessons/index.ts';
import { createCamera, placeCamera, project } from '../stage3d/projection.ts';
import { INTERNEURON_RUNS, MOTOR_RUNS, SENSORY_RUNS, TOUCHES, TWITCHES } from './neuronTypesModel.ts';
import { GROUP_STEP } from './neuronTypesShape.ts';
import {
  cameraAt, CELLS, cellShow, labelStrength, levelsAt, locate, muscleContract, purkinjeTurn, signalsAt, skinShow, touchAt,
  typesModel, type LabelId,
} from './neuronTypesStage.ts';

const DURATION = sceneDuration(neuronTypes);
const LABELS = Object.keys(neuronTypes.labels) as LabelId[];
const MOMENTS = Array.from({ length: 91 }, (_, step) => (DURATION * step) / 90);
const FPS60 = Array.from({ length: Math.ceil(DURATION * 60) + 1 }, (_, frame) => Math.min(DURATION, frame / 60));

/** Measures the largest jump and largest change of jump (acceleration) in a 60 fps series. */
function smoothness(values: readonly number[]) {
  let maxStep = 0;
  let maxAccel = 0;
  for (let i = 1; i < values.length; i += 1) {
    const step = Math.abs(values[i]! - values[i - 1]!);
    maxStep = Math.max(maxStep, step);
    if (i >= 2) {
      const prev = values[i - 1]! - values[i - 2]!;
      maxAccel = Math.max(maxAccel, Math.abs(values[i]! - values[i - 1]! - prev));
    }
  }
  return { maxStep, maxAccel };
}

describe.each([
  ['full', 220_000],
  ['light', 110_000],
] as const)('triangle budget (%s)', (detail, budget) => {
  it('stays under the budget including backdrop headroom', () => {
    const model = typesModel(detail);
    let drawTris = 0;
    for (const id of CELLS) {
      const cell = model.cells[id];
      const glass = cell.glass.index!.count / 3;
      const limbs = cell.limbs / 3;
      const myelin = cell.myelin ? cell.myelin.index!.count / 3 : 0;
      drawTris += glass * 2 + limbs + myelin * 2;
    }
    const skin = (model.skin.outer.index!.count + model.skin.inner.index!.count) / 3;
    const muscle = model.muscle.glass.index!.count / 3;
    drawTris += skin * 2 + muscle * 2;
    const backdropHeadroom = detail === 'full' ? 14_000 : 10_000;
    expect(drawTris + backdropHeadroom).toBeLessThan(budget);
  });
});

describe.each([
  ['wide', false, 960, 480],
  ['compact', true, 390, 312],
  ['very small', true, 320, 250],
  ['sideways', true, 400, 320],
] as const)('labels in the %s picture', (_, compact, width, height) => {
  it('stay inside the picture whenever visible', () => {
    const model = typesModel(compact ? 'light' : 'full');
    const camera = createCamera();
    const outside: string[] = [];
    let seen = 0;
    for (const time of MOMENTS) {
      placeCamera(camera, cameraAt(time, width / height, compact), width / height);
      for (const id of LABELS) {
        if (labelStrength(id, time) < 0.2) continue;
        seen += 1;
        const { x, y } = project(locate(id, time, model), camera, { width, height });
        if (x < 4 || y < 4 || x > width - 4 || y > height - 4) {
          outside.push(`${id} at ${time.toFixed(1)}s -> (${x.toFixed(1)}, ${y.toFixed(1)})`);
        }
      }
    }
    expect(outside).toEqual([]);
    expect(seen).toBeGreaterThan(40);
  });
});

describe('60 fps smoothness', () => {
  it.each([false, true])('keeps camera position and zoom continuous (compact=%s)', (compact) => {
    const aspect = compact ? 390 / 312 : 960 / 480;
    const poses = FPS60.map((t) => cameraAt(t, aspect, compact));
    const lookX = smoothness(poses.map((p) => p.look[0]));
    const lookY = smoothness(poses.map((p) => p.look[1]));
    const dist = smoothness(poses.map((p) => p.distance));
    expect(lookX.maxStep).toBeLessThan(0.6);
    expect(lookY.maxStep).toBeLessThan(0.45);
    expect(dist.maxStep).toBeLessThan(1.2);
    expect(lookX.maxAccel).toBeLessThan(0.08);
    expect(lookY.maxAccel).toBeLessThan(0.06);
  });

  it('keeps visibility, skin press, muscle twitch and Purkinje turn continuous', () => {
    for (const id of CELLS) {
      const show = smoothness(FPS60.map((t) => cellShow(id, t)));
      expect(show.maxStep).toBeLessThan(0.03);
      expect(show.maxAccel).toBeLessThan(0.006);
      const level = smoothness(FPS60.map((t) => levelsAt(id, t)[0]!));
      expect(level.maxStep).toBeLessThan(0.05);
    }
    expect(smoothness(FPS60.map(skinShow)).maxStep).toBeLessThan(0.03);
    expect(smoothness(FPS60.map((t) => touchAt(t).press)).maxStep).toBeLessThan(0.05);
    expect(smoothness(FPS60.map(muscleContract)).maxStep).toBeLessThan(0.05);
    const turn = smoothness(FPS60.map(purkinjeTurn));
    expect(turn.maxStep).toBeLessThan(0.05);
    expect(turn.maxAccel).toBeLessThan(0.006);
  });
});

describe('scientific order and motion', () => {
  it('shows the motor neuron right at second 0', () => {
    expect(cellShow('motor', 0)).toBe(1);
    expect(cellShow('sensory', 0)).toBe(0);
    expect(cellShow('pyramidal', 0)).toBe(0);
    expect(cellShow('purkinje', 0)).toBe(0);
  });

  it('presses the skin during both touches and shortens the muscle during both twitches', () => {
    for (const touch of TOUCHES) {
      const mid = (touch.start + touch.end) / 2;
      expect(touchAt(mid).press).toBeGreaterThan(0.3);
      expect(touchAt(touch.start - 0.1).press).toBe(0);
    }
    for (const twitch of TWITCHES) {
      const mid = (twitch.start + twitch.end) / 2;
      expect(muscleContract(mid)).toBeGreaterThan(0.4);
      expect(muscleContract(twitch.start - 0.1)).toBe(0);
    }
  });

  it('turns the Purkinje cell sideways during its step and brings it back', () => {
    const { start, end } = phaseRange(neuronTypes, 'purkinje');
    expect(Math.abs(purkinjeTurn(start + 0.5))).toBeLessThan(0.01);
    expect(Math.abs(purkinjeTurn(start + 4.8))).toBeGreaterThan(1.2);
    expect(Math.abs(purkinjeTurn(end))).toBeLessThan(0.05);
  });

  it('passes the signal in strict causal order in the chain and only contracts after arrival', () => {
    // Sensory -> Interneuron -> Motor gather -> Motor out -> Muscle contraction
    expect(INTERNEURON_RUNS[4].start).toBeGreaterThanOrEqual(SENSORY_RUNS[1].end);
    expect(MOTOR_RUNS[1].gather.start).toBeGreaterThanOrEqual(INTERNEURON_RUNS[4].end);
    expect(TWITCHES[1].start).toBeGreaterThanOrEqual(MOTOR_RUNS[1].out.end);
    expect(TWITCHES[0].start).toBeGreaterThanOrEqual(MOTOR_RUNS[0].out.end);
    // Muscle must still be relaxed right before the axon signal finishes
    expect(muscleContract(MOTOR_RUNS[1].out.end - 0.02)).toBe(0);
    expect(muscleContract(MOTOR_RUNS[0].out.end - 0.02)).toBe(0);
  });

  it('isolates interneuron along values so a signal never slices into another cell or free dendrite', () => {
    const model = typesModel('full');
    const along = model.cells.interneurons.glass.getAttribute('along');
    // For cell n (base = GROUP_STEP*(n+1)), active signal sweeps ~[base-4, base+4].
    // Nothing should land in the forbidden zone [base+5.5, base+8.5] or leak across cell boundaries.
    for (let i = 0; i < along.count; i += 1) {
      const value = along.getX(i);
      const cellIndex = Math.floor((value + 8) / GROUP_STEP) - 1;
      const base = GROUP_STEP * (cellIndex + 1);
      const offset = value - base;
      // Either strictly inside the cell's active path [-6, +11.5] or parked on a free dendrite [+16.5, +20.5].
      const inActive = offset >= -6 && offset <= 11.5;
      const inFree = offset >= 16.5 && offset <= 20.5;
      expect(inActive || inFree, `vertex ${i} has along=${value.toFixed(2)} (offset=${offset.toFixed(2)})`).toBe(true);
    }
  });

  it('uses a broad visible signal tail during the wide chain step', () => {
    const model = typesModel('full');
    const sensoryMid = (SENSORY_RUNS[1].start + SENSORY_RUNS[1].end) / 2;
    const motorOutMid = (MOTOR_RUNS[1].out.start + MOTOR_RUNS[1].out.end) / 2;
    expect(signalsAt('sensory', sensoryMid, model)[0]!.tail).toBeGreaterThanOrEqual(1.2);
    expect(signalsAt('motor', motorOutMid, model)[0]!.tail).toBeGreaterThanOrEqual(1.4);
  });

  it('frames pyramidal and purkinje close enough to fill most of the picture height', () => {
    const model = typesModel('full');
    const camera = createCamera();
    const width = 960;
    const height = 480;
    for (const [phase, id] of [['pyramidal', 'pyramidal'], ['purkinje', 'purkinje']] as const) {
      const { start, end } = phaseRange(neuronTypes, phase);
      const mid = (start + end) / 2;
      placeCamera(camera, cameraAt(mid, width / height, false), width / height);
      const pos = model.cells[id].glass.getAttribute('position');
      const place = model.cells[id].place;
      let minY = Infinity;
      let maxY = -Infinity;
      const v = { x: 0, y: 0, z: 0 };
      const e = place.elements;
      for (let i = 0; i < pos.count; i += 8) {
        const lx = pos.getX(i);
        const ly = pos.getY(i);
        const lz = pos.getZ(i);
        v.x = e[0] * lx + e[4] * ly + e[8] * lz + e[12];
        v.y = e[1] * lx + e[5] * ly + e[9] * lz + e[13];
        v.z = e[2] * lx + e[6] * ly + e[10] * lz + e[14];
        const p = project([v.x, v.y, v.z], camera, { width, height });
        minY = Math.min(minY, p.y);
        maxY = Math.max(maxY, p.y);
      }
      const share = (maxY - minY) / height;
      expect(share, `${phase} fills ${(share * 100).toFixed(0)}% of height`).toBeGreaterThanOrEqual(0.68);
    }
  });

  it('produces finite signals for all cells throughout the scene', () => {
    const model = typesModel('light');
    for (const time of MOMENTS) {
      for (const id of CELLS) {
        const list = signalsAt(id, time, model);
        expect(list.length).toBeLessThanOrEqual(3);
        for (const sig of list) {
          expect(Number.isFinite(sig.at)).toBe(true);
          expect(Number.isFinite(sig.strength)).toBe(true);
          expect(sig.strength).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });
});
