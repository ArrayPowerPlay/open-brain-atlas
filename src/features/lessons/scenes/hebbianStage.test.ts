/**
 * Tests for the 3D view of Hebb and STDP: labels end on what they name, everything moves smoothly, the order of events
 * can be seen, and the synapse becomes thicker and thinner together with everything in it.
 */
import { type BufferAttribute, Raycaster, Vector2, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { hebbianStdp, phaseRange, sceneDuration } from '../../../data/lessons/index.ts';
import { cameraPosition } from '../stage3d/cameraPath.ts';
import { placeLabels } from '../stage3d/labelLayout.ts';
import { createCamera, placeCamera, project } from '../stage3d/projection.ts';
import { hebbianShapes, RECEPTORS, RELEASE_SITES, sized, SIZES, STANDS, standMatrix } from './hebbianShapes.ts';
import {
  bodyLight, cameraAt, createLocator, dockedAt, dockPresence, FIRST_SIZE, firingAt, firstLineAt, growthAt, inputLight, LABEL_IDS, labelStrength, levelsAt, LOAD,
  moleculeAt, NARROW_LABELS, openness, PANEL_SHARE, partAtRay, receiverSignals, receptorOpening, receptorPresence, revealAt, senderSignals, SIDES, sizeAt, spineLight, synapseLevel,
  waitingAt, type Docked, type Gathering, type LabelId, type Mote,
} from './hebbianStage.ts';
import { PAIRS, TRAVEL } from './stdpModel.ts';
import { FACE_EDGE, receiverFace, senderFace, VESICLE } from './synapseShapes.ts';

const END = sceneDuration(hebbianStdp);
const MOMENTS = Array.from({ length: 173 }, (_, step) => (END * step) / 172);
/** Every picture of a screen that shows sixty of them per second. */
const FRAMES = Array.from({ length: Math.floor(END * 60) }, (_, frame) => frame / 60);
const phase = (id: (typeof hebbianStdp.phases)[number]['id']) => phaseRange(hebbianStdp, id);

const mote = (): Mote => ({ x: 0, y: 0, z: 0, size: 0, strength: 0 });
const docked = (): Docked => ({ ...mote(), flat: 0 });
const light = (): Gathering => ({ at: new Vector3(), reach: 0, strength: 0 });

const SCREENS = [
  ['wide', false, 960, 480],
  ['compact', true, 390, 312],
  ['very small', true, 320, 250],
] as const;

/** What a label must end on. The names for a change and for the first size belong to the synapse. */
const THING: Record<LabelId, string> = { sender: 'sender', receiver: 'receiver', synapse: 'synapse', stronger: 'synapse', weaker: 'synapse', atFirst: 'line' };

describe.each(SCREENS)('labels in the %s picture', (_, compact, width, height) => {
  const ids = compact ? NARROW_LABELS : LABEL_IDS;
  it('end on the thing they name, inside the picture and clear of the graph', () => {
    const shapes = hebbianShapes(compact ? 'light' : 'full');
    const locate = createLocator(compact);
    const camera = createCamera();
    const [wrong, seen] = [new Set<string>(), new Set<string>()];
    const free = width * (1 - PANEL_SHARE[compact ? 'compact' : 'wide']);
    for (const time of MOMENTS) {
      placeCamera(camera, cameraAt(time, width / height, compact), width / height);
      for (const id of ids) {
        if (labelStrength(id, time) < 0.2) continue;
        seen.add(id);
        const { x, y } = project(locate(id, time), camera, { width, height });
        if (x < 6 || y < 6 || x > free || y > height - 6) wrong.add(`${id} is outside at ${time.toFixed(1)} s`);
        // The dashed line lies on top of everything, so nothing can hide it.
        if (id === 'atFirst') {
          if (firstLineAt(time) < 0.9) wrong.add(`the first size is named at ${time.toFixed(1)} s, when it cannot be seen`);
          continue;
        }
        const ray = new Raycaster();
        ray.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
        const part = partAtRay(shapes, ray, time, compact);
        if (part !== THING[id]) wrong.add(`${id} ends on ${part} at ${time.toFixed(1)} s`);
      }
    }
    expect([...wrong].join('\n')).toBe('');
    expect([...seen].sort()).toEqual([...ids].sort());
  }, 60_000); // Many rays against the full shapes: seconds of pure computing on a busy machine.

  /** Rough size of a word on the stage: the longer of both languages, with an arrow. */
  const wordSize = (id: LabelId) => ({ width: (Math.max(hebbianStdp.labels[id].en.length, hebbianStdp.labels[id].vi.length) + 2) * 7.4 + 16, height: 24 });

  /** Returns the places of all words for a moment, with their strength. */
  const wordsAt = (time: number) => {
    const camera = createCamera();
    const locate = createLocator(compact);
    placeCamera(camera, cameraAt(time, width / height, compact), width / height);
    const shown = ids.filter((id) => labelStrength(id, time) > 0);
    const requests = shown.map((id) => ({ id, side: SIDES[compact ? 'compact' : 'wide'][id], target: project(locate(id, time), camera, { width, height }), ...wordSize(id) }));
    return placeLabels(requests, { width, height, reserved: 48 }).map((word) => ({ ...word, strength: labelStrength(word.id as LabelId, time) }));
  };

  it('never cover a spot that is pointed at, nor reach under the graph', () => {
    const wrong = new Set<string>();
    const edge = width * (1 - PANEL_SHARE[compact ? 'compact' : 'wide']) + 4;
    for (const time of MOMENTS) {
      const words = wordsAt(time).filter(({ strength }) => strength > 0.3);
      for (const word of words) {
        if (word.x + word.width / 2 > edge) wrong.add(`${word.id} is under the graph at ${time.toFixed(1)} s`);
        for (const { id, target } of words) {
          if (Math.abs(target.x - word.x) < word.width / 2 && Math.abs(target.y - word.y) < word.height / 2 + 4) wrong.add(`${word.id} covers the spot of ${id} at ${time.toFixed(1)} s`);
        }
      }
    }
    expect([...wrong].join('\n')).toBe('');
  });

  it('glide and never jump, also when another word appears', () => {
    const jumps = new Set<string>();
    let before = new Map<string, { x: number; y: number; strength: number }>();
    for (const time of FRAMES) {
      const words = new Map(wordsAt(time).map((word) => [word.id, word]));
      for (const [id, { x, y, strength }] of words) {
        const last = before.get(id);
        if (last && Math.min(strength, last.strength) > 0.1 && Math.hypot(x - last.x, y - last.y) > width / 60) jumps.add(`${id} at ${time.toFixed(1)} s: ${Math.hypot(x - last.x, y - last.y).toFixed(0)} px`);
      }
      before = words;
    }
    expect([...jumps].join('\n')).toBe('');
  });
});

describe('movement', () => {
  const { waiting } = hebbianShapes('full');
  /** All things that move: a function from time to numbers, their highest speed, and whether they can be seen at a moment. */
  const MOVERS: [name: string, track: (time: number) => number[], fastest: number, seen?: (time: number) => boolean][] = [
    ...RELEASE_SITES.flatMap((_, site) => Array.from({ length: LOAD }, (__, index): (typeof MOVERS)[number] => [
      `messenger ${site}-${index}`, (time) => { const { x, y, z } = moleculeAt(site, index, time, mote()); return [x, y, z]; }, 8, (time) => moleculeAt(site, index, time, mote()).strength > 0.02,
    ])),
    ...RELEASE_SITES.map((_, site): (typeof MOVERS)[number] => [
      `docked vesicle ${site}`, (time) => { const { x, y, size, flat } = dockedAt(site, time, docked()); return [x, y, size, flat]; }, 6, (time) => { const { size, flat } = dockedAt(site, time, docked()); return size > 0.02 && flat < 0.98; },
    ]),
    ['waiting vesicles', (time) => waiting.flatMap((item, index) => { const { x, y, size } = waitingAt(item, index, time, mote()); return [x, y, size]; }), 11],
    ['size', (time) => [sizeAt(time) * 3], 5],
    ['receptors', (time) => [receptorOpening(time), ...RECEPTORS.map((_, index) => receptorPresence(index, time))], 9],
    ['brightness', (time) => [openness(time), synapseLevel(time), firstLineAt(time), ...levelsAt('sender', time), ...levelsAt('receiver', time)], 7],
    ['flash', (time) => [firingAt('sender', time), firingAt('receiver', time), bodyLight('sender', time, light()).reach / 2], 8],
    ['light from the spine', (time) => { const { at, reach } = inputLight(time, light()); return [at.x, at.y, at.z, reach]; }, 48, (time) => inputLight(time, light()).strength > 0.02],
    ['spreading light', (time) => [revealAt(time) / 10], 1.2],
    ['wide camera', (time) => { const pose = cameraAt(time, 2, false); return [...cameraPosition(pose), ...pose.look].map((value) => value / 8); }, 4.5],
    ['narrow camera', (time) => { const pose = cameraAt(time, 1.25, true); return [...cameraPosition(pose), ...pose.look].map((value) => value / 8); }, 4.5],
  ];

  it.each(MOVERS)('%s: neither place nor speed ever jumps', (_, track, fastest, seen = () => true) => {
    const rows = FRAMES.map((time) => (seen(time) ? track(time) : undefined));
    let [largestStep, largestChange] = [0, 0];
    for (let frame = 2; frame < rows.length; frame += 1) {
      const [now, before, earlier] = [rows[frame], rows[frame - 1], rows[frame - 2]];
      if (!now || !before || !earlier) continue;
      now.forEach((value, axis) => {
        largestStep = Math.max(largestStep, Math.abs(value - before[axis]!));
        largestChange = Math.max(largestChange, Math.abs(value - 2 * before[axis]! + earlier[axis]!));
      });
    }
    expect(largestStep * 60).toBeLessThan(fastest);
    // From one picture to the next the speed changes by a small part of the top speed.
    expect(largestChange * 60).toBeLessThan(fastest * 0.2);
  });

  it('shows and hides lights, signals and messengers only while they are invisible', () => {
    const { neurons } = hebbianShapes('full');
    const strengths: ((time: number) => number[])[] = [
      (time) => [inputLight(time, light()).strength],
      // The strongest signal at each moment, for every pair has a signal of its own.
      (time) => [Math.max(0, ...senderSignals(time, 6).map(({ strength }) => strength))],
      (time) => [Math.max(0, ...receiverSignals(time, neurons.receiver.reach.terminals).map(({ strength }) => strength))],
      (time) => [spineLight(time, light()).strength],
      (time) => RELEASE_SITES.flatMap((_, site) => Array.from({ length: LOAD }, (__, index) => moleculeAt(site, index, time, mote()).strength)),
    ];
    for (const track of strengths) {
      let before = track(0);
      for (const time of FRAMES) {
        const now = track(time);
        now.forEach((strength, index) => expect(Math.abs(strength - before[index]!), `at ${time.toFixed(2)} s`).toBeLessThan(0.16));
        before = now;
      }
    }
  });
});

describe('order of events', () => {
  it('shows which neuron fires first: only one body flashes at the start of a pair', () => {
    for (const { sender, receiver } of PAIRS) {
      const [first, second] = receiver > sender ? (['sender', 'receiver'] as const) : (['receiver', 'sender'] as const);
      const start = Math.min(sender, receiver);
      expect(firingAt(first, start + 0.1)).toBeGreaterThan(0.9);
      expect(firingAt(second, start + 0.1)).toBeLessThan(0.15);
    }
  });

  it('releases messengers when the signal of A arrives, and lights up the spine only after that', () => {
    for (const { sender } of PAIRS) {
      const arrival = sender + TRAVEL;
      const [signal] = senderSignals(arrival, 6);
      expect(signal!.at).toBeCloseTo(6);
      expect(moleculeAt(0, 0, arrival, mote()).x).toBeLessThan(senderFace(0) - 0.2);
      expect(spineLight(arrival + 0.1, light()).strength).toBeLessThan(0.02);
      expect(inputLight(arrival + 0.1, light()).strength).toBeLessThan(0.02);
      const crossed = moleculeAt(0, 0, arrival + 0.45, mote());
      expect(crossed.x).toBeGreaterThan(-0.1);
      expect(crossed.x).toBeLessThan(receiverFace(crossed.y));
      expect(crossed.strength).toBeGreaterThan(0.8);
    }
  });

  it('brings the light of the spine to the body of B before B fires, when A comes first', () => {
    for (const { sender, receiver } of PAIRS) {
      if (receiver < sender) continue;
      const { at, strength } = inputLight(receiver, light());
      expect(at.distanceTo(new Vector3(...STANDS.receiver.at))).toBeLessThan(2);
      expect(strength).toBeGreaterThan(0.7);
    }
  });
});

describe('strength of the link', () => {
  it('can be seen: the synapse is clearly thicker after A led, and clearly thinner after B led', () => {
    const [first, thick, thin] = [sizeAt(phase('before').start), sizeAt(phase('before').end - 0.2), sizeAt(phase('after').end - 0.2)];
    expect(first).toBeCloseTo(FIRST_SIZE, 2);
    expect(thick / first).toBeGreaterThan(1.3);
    expect(thin / first).toBeLessThan(0.85);
    for (const time of FRAMES) {
      expect(growthAt(time)).toBeGreaterThanOrEqual(0);
      expect(growthAt(time)).toBeLessThanOrEqual(1);
    }
  });

  it('shows in the number of receptors and docked vesicles too', () => {
    /** Counts what is fully there. */
    const count = (time: number) => [RECEPTORS.filter((_, index) => receptorPresence(index, time) > 0.95).length, RELEASE_SITES.filter((_, site) => dockPresence(site, time) > 0.95).length];
    expect(count(phase('before').start)).toEqual([4, 3]);
    expect(count(phase('before').end - 0.2)).toEqual([6, 5]);
    expect(count(phase('after').end - 0.2)).toEqual([2, 1]);
  });

  it('keeps every vesicle and receptor inside the glass at every size', () => {
    const { waiting, outlines } = hebbianShapes('full');
    for (const time of FRAMES.filter((_, frame) => frame % 6 === 0)) {
      const size = sizeAt(time);
      const outline = outlines.sender.map(({ x, radius }) => sized('sender', x, radius, size));
      waiting.forEach((item, index) => {
        const { x, y, z, size: scale } = waitingAt(item, index, time, mote());
        if (scale < 0.05) return;
        const nearest = Math.min(...outline.filter(({ radius }) => radius > 0.6).map((point) => Math.hypot(point.x - x, point.radius - Math.hypot(y, z))));
        expect(nearest, `vesicle ${index} at ${time.toFixed(1)} s`).toBeGreaterThan(VESICLE * scale * 0.8);
      });
      RECEPTORS.forEach((y, index) => expect(Math.abs(y) + 0.3).toBeLessThan(receptorPresence(index, time) > 0 ? FACE_EDGE * size + 0.3 * (1 - receptorPresence(index, time)) : 9));
    }
  });
});

describe('shapes', () => {
  it('stay within the budget for triangles', () => {
    /** Triangles of the whole scene, counting shapes as often as they are drawn. */
    const count = (detail: 'full' | 'light') => {
      const { neurons, heads, nuclei, subunit, vesicle, waiting } = hebbianShapes(detail);
      const of = (geometry: typeof nuclei) => geometry.index!.count / 3;
      const cells = Object.values(neurons).reduce((sum, { cell, limbs, myelin }) => sum + of(cell) * 2 + limbs / 3 + of(myelin), 0);
      return cells + (of(heads.sender) + of(heads.receiver)) * 3 + of(nuclei) + of(subunit) * 2 * 4 * RECEPTORS.length + vesicle[0] * vesicle[1] * 2 * (waiting.length + RELEASE_SITES.length);
    };
    // The rest, above all the blurred neurons behind, needs about 23,000 more.
    expect(count('full')).toBeLessThan(195_000);
    expect(count('light')).toBeLessThan(85_000);
  });

  it('turn the surface of bulb and spine outwards at both ends of their growth', () => {
    const { heads } = hebbianShapes('light');
    for (const [side, geometry] of Object.entries(heads)) {
      const [at, grow, index] = [geometry.getAttribute('position'), geometry.getAttribute('grow'), geometry.index!];
      for (const growth of [0, 1]) {
        const corner = (item: number) => new Vector3().fromBufferAttribute(at, index.getX(item)).addScaledVector(new Vector3().fromBufferAttribute(grow, index.getX(item)), growth);
        for (let item = 0; item < index.count; item += 3) {
          const [a, b, c] = [corner(item), corner(item + 1), corner(item + 2)];
          const outward = b.clone().sub(a).cross(c.clone().sub(a));
          const centre = a.clone().add(b).add(c).divideScalar(3);
          // On the side of the glass, away from the face.
          if (Math.abs(centre.x) > 1.6) expect(outward.dot(new Vector3(0, centre.y, centre.z)), side).toBeGreaterThanOrEqual(-1e-9);
        }
      }
    }
  });

  it('join: the axon of A ends in the bulb, and the neck of the spine on the dendrite of B', () => {
    const { neurons, courses } = hebbianShapes('full');
    const end = neurons.sender.axonAt(neurons.sender.reach.axon).applyMatrix4(standMatrix(STANDS.sender));
    expect(Math.hypot(end.y, end.z)).toBeLessThan(0.02);
    // Signals run on without a gap: the same place has the same distance on both shapes.
    expect(courses.sender(end.x)).toBeCloseTo(neurons.sender.reach.axon, 1);
  });

  it('keep the dendrites of both neurons out of the synapse', () => {
    const { neurons, outlines } = hebbianShapes('full');
    const point = new Vector3();
    for (const side of ['sender', 'receiver'] as const) {
      const { position: at, along, lane } = neurons[side].cell.attributes as Record<'position' | 'along' | 'lane', BufferAttribute>;
      let inside = 0;
      for (let item = 0; item < at.count; item += 1) {
        if (along.getX(item) >= 0 || lane.getX(item) < 0) continue;
        point.fromBufferAttribute(at, item).applyMatrix4(standMatrix(STANDS[side]));
        const head = point.x < 0 ? 'sender' : 'receiver';
        const near = outlines[head].map((spot) => sized(head, spot.x, spot.radius, SIZES.most)).filter((spot) => Math.abs(spot.x - point.x) < 0.3);
        if (near.some(({ radius }) => Math.abs(point.y) < radius)) inside += 1;
      }
      expect(inside, side).toBe(0);
    }
  });
});
