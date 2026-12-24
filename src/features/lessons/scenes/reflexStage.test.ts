/**
 * Tests for the 3D reflex-arc scene: well-made bodies, causes before effects, even motion, and labels that end on the
 * thing they name inside the picture.
 */
import { Raycaster, Vector2 } from 'three';
import { describe, expect, it } from 'vitest';
import { reflexArc, sceneDuration } from '../../../data/lessons/index.ts';
import { bendSpot } from '../stage3d/bend.ts';
import { createLights, createDepthMaterial, createGlass, createHalo } from '../stage3d/glowMaterials.ts';
import { placeLabels } from '../stage3d/labelLayout.ts';
import type { StagePalette } from '../stage3d/palette.ts';
import { createCamera, placeCamera, project } from '../stage3d/projection.ts';
import { flaws } from '../stage3d/support/flaws.ts';
import { BRAIN_PAIN, MODULATION_TRIP, MOTOR_TRIP, PAIN_TRIP, RELAY_EXCITE, RELAY_INHIBIT, SENSORY_TRIP, STIMULUS, WITHDRAW } from './reflexModel.ts';
import { FINGERTIP, JOINT, PLATE, START } from './reflexShapes.ts';
import {
  anchorAt, cameraAt, contraction, elbowAngle, glowWeights, hazeAt, LABEL_SIDES, labelStrength, partAt, reflexModel, shapesOf, signalsAt, type LabelId,
} from './reflexStage.ts';

const LABELS = Object.keys(reflexArc.labels) as LabelId[];
const DURATION = sceneDuration(reflexArc);
const MOMENTS = Array.from({ length: 91 }, (_, step) => (DURATION * step) / 90);
/** Every moment at 60 pictures per second. */
const FRAMES = Array.from({ length: Math.floor(DURATION * 60) }, (_, frame) => frame / 60);

/** Returns the largest step of a value between two pictures, and the largest change of that step. */
function unevenness(valueAt: (time: number) => number) {
  const values = FRAMES.map(valueAt);
  const steps = values.slice(1).map((value, index) => value - values[index]!);
  return {
    step: Math.max(...steps.map(Math.abs)),
    jerk: Math.max(...steps.slice(1).map((step, index) => Math.abs(step - steps[index]!))),
  };
}

describe.each([['full', 220_000], ['light', 110_000]] as const)('bodies (%s)', (detail, most) => {
  const model = reflexModel(detail);

  it.each(['arm', 'cord', 'grey', 'brain'] as const)('makes the %s closed, solid and smooth', (id) => {
    const { open, inward, volume } = flaws(shapesOf(model)[id]!);
    expect(open).toBe(0);
    // Only tiny triangles deep in the folds may turn away.
    expect(inward).toBeLessThan(0.006);
    expect(volume).toBeGreaterThan(1);
  });

  it('has smooth normals everywhere', () => {
    for (const [id, shape] of Object.entries(shapesOf(model))) {
      const normal = shape.getAttribute('normal');
      for (let item = 0; item < normal.count; item += 1) {
        const length = Math.hypot(normal.getX(item), normal.getY(item), normal.getZ(item));
        if (Math.abs(length - 1) > 0.01) throw new Error(`${id} has a normal of length ${length}`);
      }
    }
  });

  it('stays within the budget of triangles', () => {
    expect(Object.values(shapesOf(model)).reduce((sum, { index }) => sum + index!.count / 3, 0)).toBeLessThan(most);
  });
});

describe('causes come before effects', () => {
  const model = reflexModel('light');
  const { lengths } = model.nerves;
  /** Returns the first moment at which the front of a signal has come as far as `at` on a way that begins at `from`. */
  const arrival = (from: number, at: number, after: number) =>
    FRAMES.find((time) => time >= after && signalsAt(time, model).warm.some((signal) => signal.strength > 0.5 && signal.at >= at - 0.05 && signal.at < from + 20 && signal.at >= from))!;

  it('goes in order from the skin to the brain and back', () => {
    const order = [STIMULUS, SENSORY_TRIP, RELAY_EXCITE, RELAY_INHIBIT, MOTOR_TRIP, WITHDRAW, PAIN_TRIP, BRAIN_PAIN, MODULATION_TRIP].map(({ start }) => start);
    expect(order).toEqual(order.toSorted((a, b) => a - b));
  });

  it('keeps the hand still until the signal has reached the flexor', () => {
    const reached = arrival(START.flexor, START.flexor + lengths.flexor, MOTOR_TRIP.start);
    const moves = FRAMES.find((time) => elbowAngle(time) !== 0)!;
    expect(reached).toBeLessThanOrEqual(moves);
    expect(moves - reached).toBeLessThan(0.3);
    expect(FRAMES.find((time) => signalsAt(time, model).flexor.length > 0)!).toBeGreaterThanOrEqual(reached);
  });

  it('lets the brain hurt only when the message has arrived, long after the hand has moved', () => {
    const reached = arrival(START.ascending, START.ascending + lengths.ascending, PAIN_TRIP.start);
    const hurts = FRAMES.find((time) => signalsAt(time, model).brain.length > 0)!;
    expect(hurts).toBeGreaterThanOrEqual(reached);
    expect(elbowAngle(PAIN_TRIP.start)).toBeLessThan(-0.6);
  });

  it('never has more signals under way than the lights can show', () => {
    for (const time of FRAMES) for (const group of Object.values(signalsAt(time, model))) expect(group.length).toBeLessThanOrEqual(3);
  });
});

describe('motion', () => {
  it('lifts the fingertip off the plate by bending the elbow, while the shoulder stays', () => {
    const lifted = bendSpot(JOINT, FINGERTIP, elbowAngle(WITHDRAW.start + 1.3));
    expect(FINGERTIP[1] - PLATE[1]).toBeLessThan(0.12);
    expect(lifted[1] - PLATE[1]).toBeGreaterThan(1.8);
    expect(bendSpot(JOINT, [0, 0.6, 0], elbowAngle(WITHDRAW.start + 1.3))).toEqual([0, 0.6, 0]);
  });

  it('shortens and thickens the flexor, and lets the extensor go slack', () => {
    expect(contraction('flexor', WITHDRAW.start + 1.3)).toBeCloseTo(1, 1);
    expect(contraction('extensor', WITHDRAW.start + 1.3)).toBeLessThan(-0.6);
  });

  it('moves the camera evenly', () => {
    for (const compact of [false, true]) {
      for (const pick of [0, 1, 2, 3, 4, 5]) {
        const { jerk } = unevenness((time) => {
          const { look, azimuth, elevation, distance } = cameraAt(time, 2, compact);
          return [...look, azimuth * 8, elevation * 8, distance / 3][pick]!;
        });
        expect(jerk).toBeLessThan(0.008);
      }
    }
  });

  it('moves the hand evenly', () => {
    for (const axis of [0, 1] as const) {
      const { step, jerk } = unevenness((time) => bendSpot(JOINT, FINGERTIP, elbowAngle(time))[axis]);
      expect(step).toBeLessThan(0.065);
      expect(jerk).toBeLessThan(0.004);
    }
  });

  it('changes every light evenly', () => {
    for (const key of Object.keys(glowWeights(0)) as (keyof ReturnType<typeof glowWeights>)[]) {
      const { step, jerk } = unevenness((time) => glowWeights(time)[key]);
      expect(step, key).toBeLessThan(0.06);
      expect(jerk, key).toBeLessThan(0.012);
    }
  });

  it('starts each wisp of haze anew only while it cannot be seen', () => {
    for (const index of [0, 3, 8]) {
      let before = hazeAt(index, 0);
      for (const time of FRAMES) {
        const now = hazeAt(index, time);
        if (now.at[1] < before.at[1]) expect(Math.max(now.strength, before.strength)).toBeLessThan(0.001);
        before = now;
      }
    }
  });
});

describe.each([
  ['wide', false, 960, 480],
  ['compact', true, 390, 312],
  ['very small', true, 320, 250],
  ['sideways', true, 400, 320],
] as const)('labels in the %s picture', (_, compact, width, height) => {
  it('end on the thing they name, inside the picture and clear of every pointed-at spot', () => {
    const model = reflexModel(compact ? 'light' : 'full');
    const camera = createCamera();
    const ray = new Raycaster();
    const wrong = new Set<string>();
    let seen = 0;
    for (const time of MOMENTS) {
      placeCamera(camera, cameraAt(time, width / height, compact), width / height);
      const shown = LABELS.filter((id) => labelStrength(id, time) >= 0.2);
      const requests = shown.map((id) => {
        seen += 1;
        const target = project(anchorAt(id, time), camera, { width, height });
        if (target.x < 6 || target.y < 6 || target.x > width - 6 || target.y > height - 6) wrong.add(`${id} is outside at ${time.toFixed(1)} s`);
        ray.setFromCamera(new Vector2((target.x / width) * 2 - 1, 1 - (target.y / height) * 2), camera);
        const part = partAt(model, ray, time);
        if (part !== id) wrong.add(`${id} ends on ${part} at ${time.toFixed(1)} s`);
        const { en, vi } = reflexArc.labels[id];
        return { id, side: LABEL_SIDES[id], target, width: Math.max(en.length, vi.length) * (compact ? 7.4 : 8.6) + 20, height: 26 };
      });
      for (const label of placeLabels(requests, { width, height, reserved: 48 })) {
        for (const { id, target } of requests) {
          if (Math.abs(target.x - label.x) < label.width / 2 && Math.abs(target.y - label.y) < 13) wrong.add(`${label.id} covers the spot of ${id} at ${time.toFixed(1)} s`);
        }
      }
    }
    expect([...wrong]).toEqual([]);
    expect(seen).toBeGreaterThan(40);
  }, 60_000);
});

describe('shared materials', () => {
  it('stay as they were for scenes without a joint or fading glass', () => {
    const lights = createLights();
    const palette = { glowing: true } as StagePalette;
    const look = { density: 0.5 } as Parameters<typeof createGlass>[2];
    expect(createGlass(lights, palette, look).defines).toEqual({});
    expect(createHalo(lights, palette, {} as Parameters<typeof createHalo>[2]).defines).toEqual({});
    expect(createDepthMaterial().defines).toEqual({});
  });
});
