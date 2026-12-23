/**
 * Tests for the 3D view of the two axons: labels that end on what they name, movement without jumps, and signals, light
 * and channels that agree with the model of the scene.
 */
import { Raycaster, Vector2 } from 'three';
import { describe, expect, it } from 'vitest';
import { myelin, phaseRange, sceneDuration } from '../../../data/lessons/index.ts';
import { cameraPosition } from '../stage3d/cameraPath.ts';
import { placeLabels } from '../stage3d/labelLayout.ts';
import { createCamera, placeCamera, project } from '../stage3d/projection.ts';
import { NODE_COUNT, RACE_LAUNCH, RUNS, sincePassing, type Axon } from './myelinModel.ts';
import {
  along, brightness, cameraAt, createSignals, flash, gliaBrightness, goalLight, headAt, ionHeight, ionStrength, labelStrength, myelinModel, openness, partsAt,
  revealAt, setSignals, type LabelId,
} from './myelinStage.ts';

const DURATION = sceneDuration(myelin);
const model = myelinModel('light');
const LABELS = Object.keys(model.anchors) as LabelId[];
const ABOVE: readonly LabelId[] = ['bare', 'channels', 'arrivedBare'];
/** Every picture of the scene at 60 pictures per second. */
const FRAMES = Array.from({ length: Math.round(DURATION * 60) + 1 }, (_, frame) => frame / 60);

/** Returns the largest step of a value from one picture to the next, and the moment of it. */
function largestStep(read: (time: number) => number): { step: number; time: number } {
  let worst = { step: 0, time: 0 };
  for (let frame = 1; frame < FRAMES.length; frame += 1) {
    const step = Math.abs(read(FRAMES[frame]!) - read(FRAMES[frame - 1]!));
    if (step > worst.step) worst = { step, time: FRAMES[frame]! };
  }
  return worst;
}

describe.each([
  ['wide', false, 864, 430],
  ['wide, largest', false, 960, 470],
  ['compact', true, 390, 312],
  ['very small', true, 320, 256],
  ['sideways', true, 400, 320],
] as const)('labels in the %s picture', (_, compact, width, height) => {
  const shapes = myelinModel(compact ? 'light' : 'full');
  const camera = createCamera();

  it('end on the thing they name, well inside the picture, at every moment', () => {
    const wrong = new Set<string>();
    const seen = new Set<string>();
    for (let time = 0; time <= DURATION; time += 0.2) {
      placeCamera(camera, cameraAt(time, width / height, compact), width / height);
      for (const id of LABELS) {
        if (labelStrength(id, time) < 0.15) continue;
        seen.add(id);
        const { x, y } = project(shapes.anchors[id], camera, { width, height });
        if (x < 6 || y < 6 || x > width - 6 || y > height - 48) wrong.add(`${id} is outside at ${time.toFixed(1)} s`);
        const ray = new Raycaster();
        ray.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
        const parts = partsAt(shapes, ray);
        if (!parts.includes(id)) wrong.add(`${id} ends on ${parts.join() || 'nothing'} at ${time.toFixed(1)} s`);
      }
    }
    expect([...wrong]).toEqual([]);
    expect([...seen].sort()).toEqual([...LABELS].sort());
  }, 60_000);

  it('neither overlap nor leave the picture', () => {
    const wrong = new Set<string>();
    const [letter, tall] = compact ? [7.6, 25] : [8.8, 28];
    for (let time = 0; time <= DURATION; time += 0.1) {
      placeCamera(camera, cameraAt(time, width / height, compact), width / height);
      const requests = LABELS.filter((id) => labelStrength(id, time) > 0).map((id) => {
        const words = myelin.labels[id.startsWith('arrived') ? 'arrived' : (id as keyof typeof myelin.labels)];
        return {
          id, side: ABOVE.includes(id) ? ('above' as const) : ('below' as const), height: tall,
          width: Math.max(words.en.length, words.vi.length) * letter + (compact ? 16 : 24), target: project(shapes.anchors[id], camera, { width, height }),
        };
      });
      const placed = placeLabels(requests, { width, height, reserved: 48 });
      if (placed.length < requests.length) wrong.add(`a label vanishes at ${time.toFixed(1)} s`);
      placed.forEach((label, index) => {
        if (label.x - label.width / 2 < 0 || label.x + label.width / 2 > width) wrong.add(`${label.id} is cut off at ${time.toFixed(1)} s`);
        for (const other of placed.slice(index + 1)) {
          const apart = Math.abs(label.x - other.x) >= (label.width + other.width) / 2 || Math.abs(label.y - other.y) >= tall;
          if (!apart) wrong.add(`${label.id} covers ${other.id} at ${time.toFixed(1)} s`);
        }
        // The word must not cover what another label points at.
        for (const { id, target } of placed) {
          if (Math.abs(target.x - label.x) < label.width / 2 && Math.abs(target.y - label.y) < tall / 2 + 4) wrong.add(`${label.id} covers the spot of ${id} at ${time.toFixed(1)} s`);
        }
      });
    }
    expect([...wrong]).toEqual([]);
  });
});

describe('movement', () => {
  it.each([[false, 2], [true, 1.25]] as const)('the camera moves smoothly in position and speed (compact: %s)', (compact, aspect) => {
    const places = FRAMES.map((time) => {
      const pose = cameraAt(time, aspect, compact);
      return [...cameraPosition(pose), ...pose.look];
    });
    for (let frame = 2; frame < places.length; frame += 1) {
      const [now, last, before] = [places[frame]!, places[frame - 1]!, places[frame - 2]!];
      const speed = Math.max(...now.map((value, axis) => Math.abs(value - last[axis]!)));
      const change = Math.max(...now.map((value, axis) => Math.abs(value - 2 * last[axis]! + before[axis]!)));
      expect(speed, `speed at ${FRAMES[frame]}`).toBeLessThan(0.45);
      expect(change, `change of speed at ${FRAMES[frame]}`).toBeLessThan(0.02);
    }
  });

  it.each([[false, 2], [true, 1.25]] as const)('the camera stands nearly still while both signals race (compact: %s)', (compact, aspect) => {
    const place = (time: number) => cameraPosition(cameraAt(time, aspect, compact));
    for (let time = RACE_LAUNCH + 0.2; time < phaseRange(myelin, 'race').end - 1 / 60; time += 1 / 60) {
      const [now, next] = [place(time), place(time + 1 / 60)];
      // Against a picture nearly 20 wide, so that all movement in it comes from the signals.
      expect(Math.hypot(...now.map((value, axis) => value - next[axis]!)), `speed at ${time}`).toBeLessThan(0.02);
    }
  });

  it('light, labels and channels never jump', () => {
    const smooth: [string, (time: number) => number, number][] = [
      ['bare axon', (time) => brightness('bare', time), 0.04],
      ['myelinated axon', (time) => brightness('wrapped', time), 0.04],
      ['cell', gliaBrightness, 0.04],
      ['reveal', revealAt, 0.3],
      ['goal, bare', (time) => goalLight('bare', time), 0.1],
      ['goal, wrapped', (time) => goalLight('wrapped', time), 0.1],
      ...LABELS.map((id) => [id, (time: number) => labelStrength(id, time), 0.1] as [string, (time: number) => number, number]),
      ...(['bare', 'wrapped'] as const).flatMap((axon) =>
        [0, 0.4, 1].flatMap((place) => [
          [`gate ${axon} ${place}`, (time: number) => openness(sincePassing(axon, place, time)), 0.13],
          [`flash ${axon} ${place}`, (time: number) => flash(sincePassing(axon, place, time)), 0.12],
          // While an ion cannot be seen it may go back to its start.
          [`ion ${axon} ${place}`, (time: number) => {
            const age = sincePassing(axon, place, time);
            return ionStrength(age) * (0.5 + ionHeight(age));
          }, 0.12],
        ] as [string, (time: number) => number, number][]),
      ),
    ];
    const jumps = smooth.map(([name, read, limit]) => ({ name, limit, ...largestStep(read) })).filter(({ step, limit }) => step > limit);
    expect(jumps).toEqual([]);
  });

  it.each([['bare', 0.1], ['wrapped', 0.4]] as const)('visible signals in the %s axon glide without a jump', (axon, limit) => {
    const [now, last] = [createSignals(), createSignals()];
    for (const time of FRAMES) {
      setSignals(now, axon, model, time);
      now.forEach((signal, index) => {
        const before = last[index]!;
        expect(Math.abs(signal.strength - before.strength), `strength at ${time}`).toBeLessThan(0.2);
        if (Math.min(signal.strength, before.strength) > 0.05) expect(Math.abs(signal.at - before.at), `place at ${time}`).toBeLessThan(limit);
        Object.assign(before, signal);
      });
    }
  });
});

describe('signals', () => {
  /** Returns the front of the strongest signal in an axon. */
  const front = (axon: Axon, time: number) => {
    const signals = createSignals();
    setSignals(signals, axon, model, time);
    return signals.reduce((best, signal) => (signal.strength > best.strength ? signal : best));
  };

  it('creep at one speed along the bare axon', () => {
    const { launch, seconds } = RUNS.bare[1]!;
    const ways = [0.2, 0.4, 0.6, 0.8].map((share) => front('bare', launch + share * seconds).at);
    ways.slice(1).forEach((way, index) => expect(way - ways[index]!).toBeCloseTo((along(1) - along(0)) * 0.2, 5));
  });

  it('weaken under the myelin and are strong again at the next node', () => {
    const { launch, seconds } = RUNS.wrapped[0]!;
    const jump = seconds / (NODE_COUNT - 1);
    for (let node = 1; node < NODE_COUNT - 1; node += 1) {
      const atNode = front('wrapped', launch + node * jump + 0.3);
      expect(atNode.at).toBeCloseTo(along(node / (NODE_COUNT - 1)), 5);
      expect(atNode.strength).toBeGreaterThan(0.9);
      expect(front('wrapped', launch + (node + 0.97) * jump).strength).toBeLessThan(0.35);
    }
  });

  it('open Na⁺ channels all along the bare axon, but only at the nodes of the wrapped one', () => {
    const nodes = Array.from({ length: NODE_COUNT }, (_, node) => node / (NODE_COUNT - 1));
    const places = (axon: Axon) => [...new Set(model.channels.filter((channel) => channel.axon === axon).map(({ place }) => place))];
    expect(places('wrapped')).toEqual(nodes);
    expect(places('bare').length).toBeGreaterThan(3 * NODE_COUNT);
  });

  it('carry their light inside the axon, and drop it where the axon branches', () => {
    const at: [number, number, number] = [0, 0, 0];
    for (const axon of ['bare', 'wrapped'] as const) {
      const { axonAt, reach } = model.axons[axon];
      for (let way = along(0); way < along(1); way += 0.07) {
        expect(headAt(at, model, axon, way)).toBe(1);
        expect(axonAt(way).distanceTo({ x: at[0], y: at[1], z: at[2] })).toBeLessThan(0.02);
      }
      expect(headAt(at, model, axon, reach.axon + 0.3)).toBe(0);
    }
  });

  it.each(['bare', 'wrapped'] as const)('light up the bulbs of the %s axon only once they get there', (axon) => {
    const nearest = Math.min(...model.axons[axon].bulbs.map(({ x }) => x));
    for (const time of FRAMES) {
      // Later the signal has faded and only the bulbs still shine.
      if (goalLight(axon, time) < 0.1 || sincePassing(axon, 1, time) > 1) continue;
      const signals = createSignals();
      setSignals(signals, axon, model, time);
      expect(Math.max(...signals.map(({ at }) => at)), `at ${time}`).toBeGreaterThan(nearest);
    }
    expect(goalLight(axon, RUNS[axon][1]!.launch + RUNS[axon][1]!.seconds + 1.3)).toBe(1);
  });

  it('run in axons whose names are up long before one signal wins the race', () => {
    expect(labelStrength('bare', RACE_LAUNCH + 0.5)).toBe(1);
    expect(labelStrength('wrapped', RACE_LAUNCH + 0.5)).toBe(1);
  });

  it('reach the end of the wrapped axon first, and both arrivals are named', () => {
    const { bare, wrapped } = { bare: RUNS.bare[1]!, wrapped: RUNS.wrapped[1]! };
    const between = RACE_LAUNCH + (wrapped.seconds + bare.seconds) / 2;
    expect(labelStrength('arrivedWrapped', between)).toBe(1);
    expect(labelStrength('arrivedBare', between)).toBe(0);
    expect(labelStrength('arrivedBare', phaseRange(myelin, 'race').end)).toBe(1);
  });
});
