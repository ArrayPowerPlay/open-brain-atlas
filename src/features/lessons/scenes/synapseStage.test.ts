/**
 * Tests for the 3D view of the synapse: labels end on what they name, everything moves smoothly, and the order of
 * events is right: Ca²⁺ and Na⁺ pass only through open proteins, and molecules leave only through open vesicles.
 */
import { Raycaster, Vector2, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { phaseRange, sceneDuration, synapse } from '../../../data/lessons/index.ts';
import { cameraPosition } from '../stage3d/cameraPath.ts';
import { placeLabels } from '../stage3d/labelLayout.ts';
import { createCamera, placeCamera, project } from '../stage3d/projection.ts';
import { CALCIUM_DEPARTURES, CALCIUM_SECONDS, CLEARING, CLEARING_SECONDS, DOCKING, DOCKING_SECONDS, RECEPTORS_OPEN, RELEASE_TIMES } from './synapseModel.ts';
import { ASTROCYTE, FACE_EDGE, RECEPTORS, receiverFace, RELEASE_SITES, senderFace, synapseShapes, TRANSPORTERS, VESICLE } from './synapseShapes.ts';
import {
  calciumAt, calciumOpening, cameraAt, createLocator, impulseAt, labelStrength, levels, LOAD, moleculeAt, openness, partAt, pocketAt, receptorOpening,
  reserveAt, responseAt, revealAt, SIDES, SMALL, sodiumAt, type LabelId, type Mote, type Pocket,
} from './synapseStage.ts';

const LABELS = Object.keys(synapse.labels) as LabelId[];
const END = sceneDuration(synapse);
const MOMENTS = Array.from({ length: 181 }, (_, step) => (END * step) / 180);
/** Every picture of a screen that shows sixty of them per second. */
const FRAMES = Array.from({ length: Math.floor(END * 60) }, (_, frame) => frame / 60);

const mote = (): Mote => ({ x: 0, y: 0, z: 0, strength: 0 });
const pocket = (): Pocket => ({ x: 0, radius: 0, spread: 0, mouth: 0, depth: 0, strength: 0 });
const molecules = RELEASE_SITES.flatMap((_, site) => Array.from({ length: LOAD }, (__, index) => ({ site, index })));

describe.each([
  ['wide', false, 960, 480],
  ['compact', true, 390, 312],
  ['very small', true, 320, 250],
  ['sideways', true, 400, 320],
] as const)('labels in the %s picture', (_, compact, width, height) => {
  it('end on the thing they name, inside the picture', () => {
    const shapes = synapseShapes(compact ? 'light' : 'full');
    const locate = createLocator(shapes);
    const camera = createCamera();
    const wrong = new Set<string>();
    const seen = new Set<string>();
    for (const time of MOMENTS) {
      placeCamera(camera, cameraAt(time, width / height, compact), width / height);
      for (const id of LABELS) {
        if (labelStrength(id, time) < 0.2) continue;
        seen.add(id);
        const { x, y } = project(locate(id, time), camera, { width, height });
        if (x < 6 || y < 6 || x > width - 6 || y > height - 6) wrong.add(`${id} is outside at ${time.toFixed(1)} s`);
        const ray = new Raycaster();
        ray.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
        const part = partAt(shapes, ray, time, SMALL.includes(id));
        if (part !== id) wrong.add(`${id} ends on ${part} at ${time.toFixed(1)} s`);
      }
    }
    expect([...wrong].join('\n')).toBe('');
    expect([...seen].sort()).toEqual([...LABELS].sort());
  }, 30_000); // Many rays against the full shapes: seconds of pure computing on a busy machine.
});

describe.each([
  ['wide', false, 960, 480],
  ['compact', true, 390, 312],
  ['very small', true, 320, 250],
] as const)('words in the %s picture', (_, compact, width, height) => {
  /** Rough size of a word on the stage: the longest of both languages in a small font. */
  const wordSize = (id: LabelId) => ({ width: Math.max(synapse.labels[id].en.length, synapse.labels[id].vi.length) * 7.4 + 16, height: 24 });
  const locate = createLocator(synapseShapes(compact ? 'light' : 'full'));
  const camera = createCamera();

  /** Returns the places of all words for a moment, with their strength. */
  const wordsAt = (time: number) => {
    placeCamera(camera, cameraAt(time, width / height, compact), width / height);
    const shown = LABELS.filter((id) => labelStrength(id, time) > 0);
    const requests = shown.map((id) => ({ id, side: SIDES[id], target: project(locate(id, time), camera, { width, height }), ...wordSize(id) }));
    return placeLabels(requests, { width, height, reserved: 48 }).map((word) => ({ ...word, strength: labelStrength(word.id as LabelId, time) }));
  };

  it('never cover a spot that is pointed at', () => {
    const covered = new Set<string>();
    for (const time of MOMENTS) {
      const words = wordsAt(time).filter(({ strength }) => strength > 0.3);
      for (const word of words) {
        for (const { id, target } of words) {
          if (Math.abs(target.x - word.x) < word.width / 2 && Math.abs(target.y - word.y) < word.height / 2 + 4) covered.add(`${word.id} covers the spot of ${id} at ${time.toFixed(1)} s`);
        }
      }
    }
    expect([...covered].join('\n')).toBe('');
  });

  it('glide with the camera and never jump, also when another word appears', () => {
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
  /** All things that move, as functions from time to a list of numbers. */
  const MOVERS: [name: string, track: (time: number) => number[], fastest: number][] = [
    ...molecules.map(({ site, index }): [string, (time: number) => number[], number] => [
      `molecule ${site}-${index}`, (time) => { const { x, y, z } = moleculeAt(site, index, time, mote()); return [x, y, z]; }, 5,
    ]),
    ...Array.from({ length: 6 }, (_, index): [string, (time: number) => number[], number] => [
      `Ca²⁺ ${index}`, (time) => { const { x, y, z } = calciumAt(index, time, mote()); return [x, y, z]; }, 4,
    ]),
    ...Array.from({ length: 6 }, (_, index): [string, (time: number) => number[], number] => [
      `Na⁺ ${index}`, (time) => { const { x, y, z } = sodiumAt(index, time, mote()); return [x, y, z]; }, 4.5,
    ]),
    ['waiting vesicle', (time) => { const { x, y, z } = reserveAt([-3, 0, 0], 3, time, mote()); return [x, y, z]; }, 0.3],
    ...RELEASE_SITES.map((_, site): [string, (time: number) => number[], number] => [
      `docked vesicle ${site}`, (time) => { const { mouth, depth } = pocketAt(site, time, pocket()); return [mouth, depth]; }, 1.2,
    ]),
    ['light', (time) => [openness(time), ...Object.values(levels).map((level) => level(time))], 1.2],
    ['spreading light', (time) => [revealAt(time) / 10], 1.2],
    ['wide camera', (time) => { const pose = cameraAt(time, 2, false); return [...cameraPosition(pose), ...pose.look].map((value) => value / 4); }, 4.5],
    ['narrow camera', (time) => { const pose = cameraAt(time, 1.25, true); return [...cameraPosition(pose), ...pose.look].map((value) => value / 4); }, 4.5],
  ];

  it.each(MOVERS)('%s: neither place nor speed ever jumps', (_, track, fastest) => {
    const rows = FRAMES.map(track);
    let [largestStep, largestChange] = [0, 0];
    for (let frame = 2; frame < rows.length; frame += 1) {
      rows[frame]!.forEach((value, axis) => {
        const [before, earlier] = [rows[frame - 1]![axis]!, rows[frame - 2]![axis]!];
        largestStep = Math.max(largestStep, Math.abs(value - before));
        largestChange = Math.max(largestChange, Math.abs(value - 2 * before + earlier));
      });
    }
    expect(largestStep * 60).toBeLessThan(fastest);
    // From one picture to the next the speed changes by a small part of the top speed.
    expect(largestChange * 60).toBeLessThan(fastest * 0.2);
  });

  it('keeps the vesicle and its opening joined to the membrane while it melts in', () => {
    for (const [site, y] of RELEASE_SITES.entries()) {
      for (let time = RELEASE_TIMES[site]! + 0.02; time < RELEASE_TIMES[site]! + 1.45; time += 0.05) {
        const { x, radius, spread, mouth } = pocketAt(site, time, pocket());
        expect(radius * Math.sin(spread)).toBeCloseTo(mouth, 5);
        expect(x - radius * Math.cos(spread)).toBeCloseTo(senderFace(y), 5);
      }
    }
  });

  it('shows and hides signals only while they are invisible', () => {
    for (const signals of [impulseAt, responseAt]) {
      let before = 0;
      for (const time of FRAMES) {
        const strength = signals(time)[0]?.strength ?? 0;
        expect(Math.abs(strength - before)).toBeLessThan(0.05);
        before = strength;
      }
    }
  });
});

describe('order of events', () => {
  it('lets Ca²⁺ and Na⁺ pass only through open proteins, from the cleft into the cell', () => {
    for (let index = 0; index < 6; index += 1) {
      for (const time of FRAMES) {
        const calcium = calciumAt(index, time, mote());
        if (Math.abs(calcium.x - senderFace(calcium.y)) < 0.3) expect(calciumOpening(time)).toBeGreaterThan(0.85);
        const sodium = sodiumAt(index, time, mote());
        if (Math.abs(sodium.x - receiverFace(sodium.y)) < 0.3) {
          const receptor = RECEPTORS.findIndex((y) => Math.abs(y - sodium.y) < 0.1);
          expect(receptor).toBeGreaterThanOrEqual(0);
          expect(receptorOpening(receptor, time)).toBeGreaterThan(0.85);
        }
      }
      expect(calciumAt(index, 0, mote()).x).toBeGreaterThan(senderFace(0) + 0.3);
      expect(calciumAt(index, END, mote()).x).toBeLessThan(senderFace(0) - 0.3);
      expect(sodiumAt(index, 0, mote()).x).toBeLessThan(receiverFace(0) - 0.3);
      expect(sodiumAt(index, phaseRange(synapse, 'cleanup').start, mote()).x).toBeGreaterThan(receiverFace(0) + 0.3);
    }
  });

  it('releases molecules only through the open mouth of their vesicle', () => {
    for (const { site, index } of molecules) {
      for (const time of FRAMES.filter((moment) => moment < CLEARING.start)) {
        const { x, y, z } = moleculeAt(site, index, time, mote());
        const face = senderFace(RELEASE_SITES[site]!);
        if (time < RELEASE_TIMES[site]!) expect(x).toBeLessThan(face - 0.1);
        else if (x > face - 0.03 && x < face + 0.03) {
          const { mouth } = pocketAt(site, time, pocket());
          expect(Math.hypot(y - RELEASE_SITES[site]!, z)).toBeLessThan(mouth + 0.02);
        }
      }
    }
  });

  it('has two molecules on every receptor before it opens, and none after the clearing', () => {
    for (const [site, y] of RECEPTORS.entries()) {
      for (const index of [0, 1]) {
        expect(DOCKING[site]![index]! + DOCKING_SECONDS).toBeLessThan(RECEPTORS_OPEN);
        const bound = moleculeAt(site, index, RECEPTORS_OPEN, mote());
        expect(Math.abs(bound.y - y)).toBeLessThan(0.35);
        expect(receiverFace(y) - bound.x).toBeLessThan(0.7);
      }
    }
    for (const { site, index } of molecules) expect(moleculeAt(site, index, CLEARING.end + CLEARING_SECONDS, mote()).strength).toBe(0);
  });

  it('takes the molecules back through the transporters or into the foot of the astrocyte, never through the bare membrane', () => {
    let [back, helped] = [0, 0];
    for (const { site, index } of molecules) {
      const times = FRAMES.filter((time) => time > CLEARING.start && moleculeAt(site, index, time, mote()).strength > 0);
      const last = moleculeAt(site, index, times.at(-1)!, mote());
      for (const time of times) {
        const { x, y } = moleculeAt(site, index, time, mote());
        if (Math.abs(y) < FACE_EDGE && Math.abs(x - senderFace(y)) < 0.12) expect(Math.min(...TRANSPORTERS.map((door) => Math.abs(door - y)))).toBeLessThan(0.08);
      }
      if (last.x < senderFace(2.2)) back += 1;
      else if (Math.hypot(last.x - ASTROCYTE.foot[0], last.y - ASTROCYTE.foot[1]) < 0.4) helped += 1;
    }
    expect(back).toBeGreaterThan(helped);
    expect(helped).toBeGreaterThan(2);
    expect(back + helped).toBe(molecules.length);
  });
});

describe('shapes', () => {
  it('stay within the budget for triangles', () => {
    /** Triangles of the whole scene, counting shapes as often as they are drawn. */
    const count = (detail: 'full' | 'light') => {
      const { sender, receiver, astrocyte, subunit, reserve, vesicle } = synapseShapes(detail);
      const of = (geometry: typeof sender) => geometry.index!.count / 3;
      return of(sender) * 3 + of(receiver) * 3 + of(astrocyte) * 3 + of(subunit) * 2 * 28 + vesicle[0] * vesicle[1] * 2 * reserve.length;
    };
    // The rest, above all the blurred neurons behind, needs about 45,000 more.
    expect(count('full')).toBeLessThan(175_000);
    expect(count('light')).toBeLessThan(65_000);
  });

  it('turn their surface outwards, or glass and reflections would be on the wrong side', () => {
    const { sender, receiver } = synapseShapes('full');
    const [at, normal] = [new Vector3(), new Vector3()];
    for (const { shape, from, to } of [{ shape: sender, from: -8, to: -1.5 }, { shape: receiver, from: 1.5, to: 4 }]) {
      const [places, normals, index] = [shape.getAttribute('position'), shape.getAttribute('normal'), shape.index!];
      let checked = 0;
      for (let item = 0; item < index.count; item += 3) {
        const [a, b, c] = [0, 1, 2].map((corner) => new Vector3().fromBufferAttribute(places, index.getX(item + corner))) as [Vector3, Vector3, Vector3];
        if (a.x < from || a.x > to) continue;
        checked += 1;
        at.set(0, a.y, a.z);
        expect(normal.fromBufferAttribute(normals, index.getX(item)).dot(at)).toBeGreaterThan(0);
        expect(b.sub(a).cross(c.sub(a)).dot(at)).toBeGreaterThanOrEqual(0);
      }
      expect(checked).toBeGreaterThan(500);
    }
  });

  it('gives every waiting vesicle a place of its own in the picture, away from the Ca²⁺ and the docked vesicles', () => {
    for (const detail of ['full', 'light'] as const) {
      const { reserve } = synapseShapes(detail);
      expect(reserve.length).toBeGreaterThanOrEqual(14);
      reserve.forEach(([x, y], index) => {
        for (const [otherX, otherY] of reserve.slice(index + 1)) expect(Math.hypot(otherX - x, otherY - y)).toBeGreaterThan(VESICLE * 1.85);
        for (let ion = 0; ion < 6; ion += 1) {
          const { x: ionX, y: ionY } = calciumAt(ion, phaseRange(synapse, 'release').start + 1, mote());
          expect(Math.hypot(ionX - x, ionY - y)).toBeGreaterThan(VESICLE + 0.1);
        }
        for (const site of RELEASE_SITES) expect(Math.hypot(senderFace(site) - 0.76 - x, site - y)).toBeGreaterThan(VESICLE * 2);
      });
    }
  });

  it('keeps the Ca²⁺ apart, so that every symbol can be read', () => {
    for (const time of FRAMES.filter((moment) => moment > CALCIUM_DEPARTURES[5]! + CALCIUM_SECONDS && moment < phaseRange(synapse, 'release').end)) {
      const ions = Array.from({ length: 6 }, (_, index) => calciumAt(index, time, mote()));
      ions.forEach(({ x, y }, index) => ions.slice(index + 1).forEach((other) => expect(Math.hypot(other.x - x, other.y - y)).toBeGreaterThan(0.42)));
    }
  });
});
