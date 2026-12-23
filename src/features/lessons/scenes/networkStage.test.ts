/**
 * Tests for the 3D view of the network: sound geometry within its budget, strands that lead from cell to cell, labels
 * that end on the right kind of neuron, and movement without jumps.
 */
import { Raycaster, Vector2, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { networkFiring, phaseRange, sceneDuration } from '../../../data/lessons/index.ts';
import { cameraPosition } from '../stage3d/cameraPath.ts';
import { createCamera, placeCamera, project } from '../stage3d/projection.ts';
import { placeLabels } from '../stage3d/labelLayout.ts';
import { CELL_COUNT, INHIBITORY, LINKS, SPIKES, TRAVEL } from './networkModel.ts';
import { networkShape } from './networkShape.ts';
import {
  anchorsOf, cameraAt, cellAt, chartStart, clearOfChart, flashOf, frontOf, GONE, heldAt, LABELS, labelStrength, levelOf, PANEL, ROWS, togetherAt, type LabelId,
} from './networkStage.ts';

const duration = sceneDuration(networkFiring);
/** Every moment that a screen with 60 pictures per second shows. */
const FRAMES = Array.from({ length: Math.floor(duration * 60) }, (_, frame) => frame / 60);
const CELLS = Array.from({ length: CELL_COUNT }, (_, cell) => cell);

describe.each(['full', 'light'] as const)('the %s network', (detail) => {
  const shape = networkShape(detail);
  const { attributes, index } = shape.glass;

  it('has only real numbers, unit normals, and few enough triangles to be drawn three times', () => {
    for (const attribute of Object.values(attributes)) expect([...attribute.array].every(Number.isFinite)).toBe(true);
    for (let item = 0; item < attributes.normal!.count; item += 11) {
      expect(new Vector3().fromBufferAttribute(attributes.normal!, item).length()).toBeCloseTo(1, 2);
    }
    expect([...index!.array].every((item) => item < attributes.position!.count)).toBe(true);
    // The background needs about 13 thousand on top.
    expect((index!.count * 2 + shape.limbs) / 3).toBeLessThan(detail === 'full' ? 200_000 : 95_000);
  });

  it('turns the front of nearly all triangles outwards', () => {
    const at = (name: 'position' | 'normal', item: number) => new Vector3().fromBufferAttribute(attributes[name]!, item);
    let outwards = 0;
    for (let corner = 0; corner < index!.count; corner += 3) {
      const [a, b, c] = [0, 1, 2].map((offset) => index!.getX(corner + offset)) as [number, number, number];
      const front = at('position', b).sub(at('position', a)).cross(at('position', c).sub(at('position', a)));
      if (front.dot(at('normal', a).add(at('normal', b)).add(at('normal', c))) >= 0) outwards += 1;
    }
    expect(outwards / (index!.count / 3)).toBeGreaterThan(0.95);
  });

  it('leads every strand from its sender to its receiver, past all other cell bodies', () => {
    expect(shape.strands.map(({ from, to }) => ({ from, to }))).toEqual(LINKS);
    const centres = shape.cells.map((place) => new Vector3(...place));
    for (const { from, to, points } of shape.strands) {
      const name = `strand from ${from} to ${to}`;
      expect(points[0]!.distanceTo(centres[from]!), name).toBeLessThan(shape.radius);
      const end = points.at(-1)!;
      expect(end.distanceTo(centres[to]!), name).toBeLessThan(shape.radius * 5);
      expect(Math.min(...centres.map((centre) => end.distanceTo(centre))), name).toBe(end.distanceTo(centres[to]!));
      for (const [cell, centre] of centres.entries()) {
        if (cell === from || cell === to) continue;
        expect(Math.min(...points.map((point) => point.distanceTo(centre))), `${name} at ${cell}`).toBeGreaterThan(shape.radius);
      }
    }
  });
});

describe.each([
  ['wide', false, 960, 480, 120, 27],
  ['compact', true, 390, 312, 92, 24],
  ['very small', true, 320, 256, 92, 24],
  ['flat', true, 768, 300, 92, 24],
] as const)('the %s picture', (_, compact, width, height, wordWidth, wordHeight) => {
  const shape = networkShape(compact ? 'light' : 'full');
  const anchors = anchorsOf(shape);
  const camera = createCamera();
  const { width: share, edge } = PANEL[compact ? 'light' : 'full'];
  const free = width * (1 - share - edge);

  it('has labels that end on a neuron of their kind and stay clear of the chart', () => {
    const wrong = new Set<string>();
    const seen = new Set<string>();
    for (let time = 0; time <= duration; time += 0.2) {
      placeCamera(camera, cameraAt(time, width / height, compact), width / height);
      const shown = (Object.keys(LABELS) as LabelId[]).filter((id) => labelStrength(id, time) > 0.05);
      const requests = shown.map((id) => ({ id, side: LABELS[id].side, target: project(anchors[id], camera, { width, height }), width: wordWidth, height: wordHeight }));
      const placed = placeLabels(requests, { width, height, reserved: 48 });
      if (placed.length < shown.length) wrong.add(`a label is missing at ${time.toFixed(1)} s`);
      for (const { id, x, target } of placed) {
        seen.add(id);
        if (x + wordWidth / 2 > free) wrong.add(`${id} lies under the chart at ${time.toFixed(1)} s`);
        const ray = new Raycaster();
        ray.setFromCamera(new Vector2((target.x / width) * 2 - 1, 1 - (target.y / height) * 2), camera);
        const cell = cellAt(shape, ray);
        if (cell !== LABELS[id as LabelId].cell) wrong.add(`${id} ends on ${cell} at ${time.toFixed(1)} s`);
      }
    }
    expect([...wrong]).toEqual([]);
    expect([...seen].sort()).toEqual(Object.keys(LABELS).sort());
  }, 30_000);

  it('shows every neuron beside the chart whenever the whole network is meant to be seen', () => {
    const outside = new Set<string>();
    for (const [phase, from] of [['quiet', 0], ['rhythm', 2], ['fading', 2]] as const) {
      const { start, end } = phaseRange(networkFiring, phase);
      for (let time = start + from; time < end; time += 0.5) {
        placeCamera(camera, cameraAt(time, width / height, compact), width / height);
        shape.cells.forEach((place, cell) => {
          const { x, y } = project(place, camera, { width, height });
          if (x < 8 || x > free - 8 || y < 8 || y > height - 8) outside.add(`${cell} at ${time.toFixed(1)} s: ${x.toFixed(0)}, ${y.toFixed(0)}`);
        });
      }
    }
    expect([...outside]).toEqual([]);
  });
});

describe('where to look', () => {
  /** Returns the light of all cells but some at a moment. */
  const others = (time: number, named: readonly number[]) => CELLS.filter((cell) => !named.includes(cell)).map((cell) => levelOf(cell, time));

  it('gives the neurons that a label names clearly more light than all others', () => {
    for (const { from, to } of Object.values(LABELS)) {
      const time = (from + to) / 2;
      const named = (Object.keys(LABELS) as LabelId[]).filter((id) => labelStrength(id, time) > 0.5).map((id) => LABELS[id].cell);
      // While inhibition is explained, all four inhibitory neurons matter.
      const rivals = LABELS.brake.from === from ? others(time, INHIBITORY) : others(time, named);
      expect(Math.min(...named.map((cell) => levelOf(cell, time))), `at ${time} s`).toBeGreaterThan(Math.max(...rivals) * 1.5);
    }
  });

  it('keeps neurons dim until the wave reaches them', () => {
    const { start, end } = phaseRange(networkFiring, 'spread');
    for (const cell of ROWS.excitatory.slice(1)) {
      const fires = SPIKES.find((spike) => spike.cell === cell && spike.time > start)!.time;
      if (fires < start + 1.6 || fires > end - 1.5) continue;
      expect(levelOf(cell, fires + 0.5)).toBeGreaterThan(levelOf(cell, fires - 0.2) * 1.5);
    }
  });

  it('lets everything fade out before the edge of the chart', () => {
    for (const compact of [false, true]) {
      const { width, edge } = PANEL[compact ? 'light' : 'full'];
      const chart = 1 - 2 * (width + edge);
      expect(clearOfChart(chart, compact)).toBe(0);
      expect(clearOfChart(chart - 0.2, compact)).toBe(1);
    }
  });
});

describe('the chart', () => {
  it('has one row per neuron, and the wave runs down the rows', () => {
    expect([...ROWS.excitatory, ...ROWS.inhibitory].sort((a, b) => a - b)).toEqual(CELLS);
    expect(ROWS.inhibitory).toEqual(INHIBITORY);
    const { start } = phaseRange(networkFiring, 'spread');
    const wave = ROWS.excitatory.map((cell) => SPIKES.find((spike) => spike.cell === cell && spike.time > start)!.time);
    expect(wave).toEqual([...wave].sort((a, b) => a - b));
  });

  it.each([true, false])('always shows the present, and glides without a jerk (compact: %s)', (compact) => {
    const { seconds } = PANEL[compact ? 'light' : 'full'];
    const starts = FRAMES.map((time) => chartStart(time, compact));
    starts.forEach((start, frame) => {
      expect(start).toBeGreaterThanOrEqual(0);
      expect(start + seconds).toBeLessThanOrEqual(duration + 1e-9);
      expect(FRAMES[frame]!).toBeGreaterThanOrEqual(start);
      expect(FRAMES[frame]!).toBeLessThanOrEqual(start + seconds);
    });
    const steps = starts.slice(1).map((start, frame) => start - starts[frame]!);
    expect(Math.min(...steps)).toBeGreaterThanOrEqual(-1e-9);
    expect(Math.max(...steps.slice(1).map((step, frame) => Math.abs(step - steps[frame]!)))).toBeLessThan(0.0002);
  });
});

describe('movement at 60 pictures per second', () => {
  /** Returns the largest change between two pictures, and the largest change of that change. */
  const roughness = (values: readonly number[]) => {
    const steps = values.slice(1).map((value, index) => value - values[index]!);
    const bends = steps.slice(1).map((step, index) => Math.abs(step - steps[index]!));
    return { step: Math.max(...steps.map(Math.abs)), bend: Math.max(...bends) };
  };

  it.each([[false, 1.34], [true, 1.25]] as const)('the camera neither jumps nor jerks (compact: %s)', (compact, aspect) => {
    const poses = FRAMES.map((time) => cameraAt(time, aspect, compact));
    for (const axis of [0, 1, 2] as const) {
      const { step, bend } = roughness(poses.map((pose) => cameraPosition(pose)[axis]));
      expect(step).toBeLessThan(0.3);
      expect(bend).toBeLessThan(0.02);
    }
  });

  it('signals run evenly along the strands, and start and arrive when the model says so', () => {
    for (const { cell, time } of SPIKES) {
      expect(frontOf(cell, time)).toBeCloseTo(0);
      expect(frontOf(cell, time + TRAVEL)).toBeCloseTo(1);
    }
    for (const cell of CELLS) {
      const fronts = FRAMES.map((time) => frontOf(cell, time));
      fronts.slice(1).forEach((front, index) => {
        // A step is even, or a new signal starts from the cell body.
        if (front < GONE && front > 0.04) expect(front - fronts[index]!).toBeCloseTo(1 / 60 / TRAVEL, 5);
      });
    }
  });

  it('hands a signal over to its tail without a gap when the next one starts', () => {
    for (const cell of CELLS) {
      const times = SPIKES.filter((spike) => spike.cell === cell).map(({ time }) => time);
      for (const time of times.slice(1)) {
        expect(frontOf(cell, time, 1)).toBeCloseTo(Math.min(GONE, frontOf(cell, time - 1e-6)), 3);
      }
    }
  });

  it('all lights rise and fade without a jump', () => {
    for (const light of [heldAt, togetherAt, ...CELLS.flatMap((cell) => [(time: number) => flashOf(cell, time), (time: number) => levelOf(cell, time)])]) {
      const values = FRAMES.map(light);
      expect(Math.min(...values)).toBeGreaterThanOrEqual(0);
      expect(roughness(values).step).toBeLessThan(0.2);
    }
  });
});
