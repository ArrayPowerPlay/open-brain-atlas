/**
 * Tests for the 3D view of the dopamine scene: the neuron fires exactly the spikes of the chart, everything moves
 * smoothly, messengers leave only after a signal has arrived, and labels end on the thing they name.
 */
import { Raycaster, Vector2, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { dopaminePredictionError, phaseRange, sceneDuration } from '../../../data/lessons/index.ts';
import { createCamera, placeCamera, project } from '../stage3d/projection.ts';
import { firstFrom, heatAt } from '../stage3d/pulseTrain.ts';
import { BLOCKS, COMPARISON, DELAY, JUICE, LIGHT, ROWS, TRIAL_END, TRIAL_START } from './dopamineModel.ts';
import {
  cameraAt, chargeAt, chartAt, COURSE, dopamineAt, dopamineModel, GRAINS, labelStrength, levelsAt, omissionDue, PANEL, RELEASE_SECONDS, rowSpikes, signsAt,
  SPIKES, thingAt, type LabelId,
} from './dopamineStage.ts';

const DURATION = sceneDuration(dopaminePredictionError);
/** Every picture of the scene at 60 per second. */
const FRAMES = Array.from({ length: Math.ceil(DURATION * 60) + 1 }, (_, frame) => frame / 60);

/** Counts the spikes of the neuron on stage around a moment of a trial, in trial seconds. */
function countAround(block: number, moment: number, row = 0) {
  const { start, seconds, oneByOne } = BLOCKS[block]!;
  const stretch = seconds / (TRIAL_END - TRIAL_START);
  const at = start + (oneByOne ? row * seconds : 0) + (moment - TRIAL_START) * stretch;
  return SPIKES.filter(({ time }) => time > at - 0.2 * stretch && time < at + 0.25 * stretch).length;
}

describe('spikes of the neuron on stage', () => {
  it('are those of the chart, at the moment at which the chart reaches them', () => {
    BLOCKS.forEach(({ start, seconds, oneByOne }, block) => {
      for (let row = 0; row < (oneByOne ? ROWS : 1); row += 1) {
        const begin = start + row * seconds;
        const fired = SPIKES.filter(({ time }) => time >= begin - 1e-9 && time < begin + seconds - 1e-9).map(({ time }) => time);
        const marks = rowSpikes(block, row).map((spike) => begin + ((spike - TRIAL_START) / (TRIAL_END - TRIAL_START)) * seconds);
        expect(fired.length).toBe(marks.length);
        fired.forEach((time, index) => expect(time).toBeCloseTo(marks[index]!, 6));
      }
    });
  });

  it('crowd together at the surprise, move to the light, and stop when the juice stays away', () => {
    const [after, light] = [JUICE + DELAY, LIGHT + DELAY];
    expect(countAround(1, after)).toBeGreaterThanOrEqual(4);
    expect(countAround(2, after, 0)).toBeGreaterThan(countAround(2, light, 0));
    expect(countAround(2, light, ROWS - 1)).toBeGreaterThan(countAround(2, after, ROWS - 1));
    expect(countAround(3, light)).toBeGreaterThanOrEqual(4);
    expect(countAround(3, after)).toBeLessThanOrEqual(3);
    expect(countAround(4, light)).toBeGreaterThanOrEqual(4);
    expect(countAround(4, after + 0.05)).toBe(0);
  });

  it('act out each outcome while its curve is drawn: a burst, nothing special, silence', () => {
    const counts = COMPARISON.map(({ start }) => SPIKES.filter(({ time }) => time > start + 0.69 && time < start + 0.98).length);
    expect(counts[0]).toBeGreaterThanOrEqual(4);
    expect(counts[1]).toBeGreaterThanOrEqual(1);
    expect(counts[1]).toBeLessThan(counts[0]!);
    expect(counts[2]).toBe(0);
  });

  it('never stop for long, also between the trials', () => {
    const gaps = SPIKES.slice(1).map(({ time }, index) => time - SPIKES[index]!.time);
    expect(Math.max(...gaps)).toBeLessThan(2);
  });
});

describe('movement', () => {
  it('has no jumps from one picture to the next', () => {
    const { neuron } = dopamineModel(false);
    /** Everything that is drawn from the time, each with the largest step allowed in a sixtieth of a second. */
    const values: Record<string, [(time: number) => number, number]> = {
      charge: [chargeAt, 0.32],
      dopamine: [(time) => dopamineAt(time, neuron.reach.terminals), 0.06],
      level: [(time) => levelsAt(time)[1]!, 0.13],
      crown: [(time) => levelsAt(time)[4]!, 0.13],
      lamp: [(time) => signsAt(time).lamp, 0.05],
      drop: [(time) => signsAt(time).drop, 0.1],
      shining: [(time) => signsAt(time).shining, 0.5],
      glowing: [(time) => signsAt(time).glowing, 0.45],
      fill: [(time) => signsAt(time).fill, 0.35],
      missing: [(time) => signsAt(time).missing, 0.07],
      chart: [(time) => chartAt(time).shown, 0.07],
      summary: [(time) => chartAt(time).summary, 0.05],
      labels: [(time) => labelStrength('juice', time, false), 0.07],
    };
    for (const [name, [value, most]] of Object.entries(values)) {
      let worst = 0;
      FRAMES.slice(1).forEach((time, index) => (worst = Math.max(worst, Math.abs(value(time) - value(FRAMES[index]!)))));
      expect(worst, name).toBeLessThanOrEqual(most);
    }
  });

  it('lets the camera fly without a jump in place or speed', () => {
    for (const compact of [false, true]) {
      const poses = FRAMES.map((time) => cameraAt(time, compact ? 1.25 : 2, compact));
      const values = poses.map(({ look, azimuth, elevation, distance, aside }) => [...look, azimuth * 10, elevation * 10, distance, aside!]);
      const steps = values.slice(1).map((now, index) => now.map((value, axis) => value - values[index]![axis]!));
      expect(Math.max(...steps.flat().map(Math.abs))).toBeLessThan(0.15);
      expect(Math.max(...steps.slice(1).flatMap((step, index) => step.map((value, axis) => Math.abs(value - steps[index]![axis]!))))).toBeLessThan(0.02);
    }
  });

  it('carries every signal along the axon at one speed', () => {
    const train = [{ time: 1, strength: 1 }];
    for (const along of [3, 6, 9]) {
      const arrival = 1 + (along - COURSE.from) / COURSE.speed;
      expect(heatAt(train, COURSE, along, arrival)).toBeCloseTo(1, 5);
      expect(heatAt(train, COURSE, along, arrival - 0.1)).toBeLessThan(0.01);
      expect(heatAt(train, COURSE, along, arrival + 0.3)).toBeLessThan(0.01);
    }
    expect(heatAt(train, COURSE, 3, 0.99)).toBe(0);
  });
});

describe.each([['full', false], ['light', true]] as const)('messengers in the %s picture', (detail, compact) => {
  it('leave a bulb when a signal reaches it, and all fit into the pool', () => {
    const { releases, bulbs } = dopamineModel(compact);
    for (const { time, bulb } of releases.slice(0, 400)) {
      const start = time - (bulbs[bulb]!.along - COURSE.from) / COURSE.speed;
      expect(Math.abs(SPIKES[firstFrom(SPIKES, start - 1e-6)]!.time - start)).toBeLessThan(1e-5);
    }
    const most = Math.max(...FRAMES.map((time) => firstFrom(releases, time) - firstFrom(releases, time - RELEASE_SECONDS)));
    expect(most).toBeLessThanOrEqual(GRAINS[detail]);
  });

  it('has a neuron within the budget of triangles', () => {
    const { neuron, lamp, drop } = dopamineModel(compact);
    const cell = neuron.cell.index!.count / 3;
    // Every mesh is drawn as depth, glass and halo.
    const total = 3 * (cell + lamp.glass.index!.count / 3 + drop.index!.count / 3) + lamp.base.index!.count / 3;
    expect(total).toBeLessThan(compact ? 95_000 : 200_000);
  });
});

const LABELS: readonly LabelId[] = ['neuron', 'light', 'juice', 'noJuice'];

describe.each([
  ['wide', false, 960, 480],
  ['compact', true, 390, 312],
  ['very small', true, 320, 256],
  ['sideways', true, 400, 320],
] as const)('labels in the %s picture', (_, compact, width, height) => {
  it('end on the thing they name, clear of the chart', () => {
    const model = dopamineModel(compact);
    const camera = createCamera();
    const { width: share, edge } = PANEL[compact ? 'compact' : 'wide'];
    const wrong = new Set<string>();
    let seen = 0;
    for (let step = 0; step <= 90; step += 1) {
      const time = (DURATION * step) / 90;
      placeCamera(camera, cameraAt(time, width / height, compact), width / height);
      for (const id of LABELS) {
        if (labelStrength(id, time, compact) < 0.2) continue;
        seen += 1;
        const { x, y } = project(model.anchors[id], camera, { width, height });
        if (x < 6 || y < 6 || x > width * (1 - share - edge) - 6 || y > height - 6) wrong.add(`${id} is outside at ${time.toFixed(1)} s`);
        const ray = new Raycaster();
        ray.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
        const thing = thingAt(model, ray, time);
        if (thing !== (id === 'noJuice' ? 'juice' : id)) wrong.add(`${id} ends on ${thing} at ${time.toFixed(1)} s`);
      }
    }
    expect([...wrong]).toEqual([]);
    expect(seen).toBeGreaterThan(20);
  }, 30_000);

  it('leave the whole crown and both signs in view, and no branch runs behind a sign', () => {
    const model = dopamineModel(compact);
    const camera = createCamera();
    const { width: share, edge } = PANEL[compact ? 'compact' : 'wide'];
    const frame = { width, height };
    const position = model.neuron.cell.getAttribute('position');
    const axis = new Vector3(0, 0, 1);
    const cell = Array.from({ length: Math.ceil(position.count / 9) }, (_, item) => new Vector3().fromBufferAttribute(position, item * 9).applyAxisAngle(axis, model.turn));
    const wrong = new Set<string>();
    for (const { id } of dopaminePredictionError.phases) {
      const { start, end } = phaseRange(dopaminePredictionError, id);
      // Leave out the flight of the camera at the beginning of a step.
      for (const time of [start + 2, (start + end) / 2, end - 0.1]) {
        placeCamera(camera, cameraAt(time, width / height, compact), width / height);
        for (const { at } of model.bulbs) {
          const { x, y } = project(at, camera, frame);
          if (x > width * (1 - share - edge) || y < 0 || y > height) wrong.add(`a bulb is hidden during ${id}`);
        }
        const points = cell.map((point) => project(point.toArray(), camera, frame));
        for (const [name, reach] of [['lamp', 0.62], ['drop', 0.58]] as const) {
          const [x, y, z] = model.places[name];
          const centre = project([x, y, z], camera, frame);
          const radius = Math.abs(project([x + reach * model.signSize, y, z], camera, frame).x - centre.x);
          const covered = points.filter((point) => Math.hypot(point.x - centre.x, point.y - centre.y) < radius).length;
          if (covered > 0) wrong.add(`${covered} points behind the ${name} during ${id}`);
        }
      }
    }
    expect([...wrong]).toEqual([]);
  });
});

describe('signs', () => {
  it('keep the promised drop empty when the juice does not come', () => {
    const { start, end } = phaseRange(dopaminePredictionError, 'omission');
    for (const time of FRAMES.filter((frame) => frame > start + 0.2 && frame < end)) {
      expect(signsAt(time).fill).toBe(0);
      expect(signsAt(time).drop).toBe(1);
    }
    expect(signsAt(omissionDue + 1).missing).toBe(1);
  });

  it('show neither lamp nor drop before the surprise', () => {
    for (const time of FRAMES.filter((frame) => frame < phaseRange(dopaminePredictionError, 'surprise').start)) {
      expect(signsAt(time)).toMatchObject({ lamp: 0, drop: 0, shining: 0, glowing: 0 });
    }
  });
});
