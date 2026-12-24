/**
 * Tests for the 3D view of LTP and LTD: labels end on what they name and stay clear of the chart, everything moves
 * smoothly, ions pass only through open receptors, and the picture shows as many receptors as the response is large.
 */
import { Matrix4, Raycaster, Vector2, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { ltpLtd, phaseRange, sceneDuration } from '../../../data/lessons/index.ts';
import { cameraPosition } from '../stage3d/cameraPath.ts';
import { placeLabels } from '../stage3d/labelLayout.ts';
import { createCamera, placeCamera, project } from '../stage3d/projection.ts';
import { AMPA_AT, AMPA_ROOM, CARRIER, DOCKS, ltpLtdShapes, NMDA_AT, senderFace, spineFace, VESICLE } from './ltpLtdShapes.ts';
import {
  AMPA_COUNT, ampaCount, ampaOpening, calciumAt, cameraAt, carrierAt, chargeAt, createPocket, createLocator, createMote, dockAt, impulsesAt, ION_RADIUS,
  labelStrength, LABEL_IDS, levels, LOAD, magnesiumAt, MOLECULES, moleculeAt, NEXT, nmdaOpening, openness, PANEL_SHARE, partAt, reserveAt, responsesAt,
  revealAt, SIDES, SLOTS, SMALL, sodiumAt, SODIUM_IONS, storedAt, subunitAt, SUBUNITS, TRICKLE, trickleAt, veilAt, type LabelId, type Mote,
} from './ltpLtdStage.ts';
import { BURST, CALCIUM_ENTRIES, responseSize, SIGNALS, SLOW, TESTS } from './plasticityModel.ts';

const END = sceneDuration(ltpLtd);
const MOMENTS = Array.from({ length: 181 }, (_, step) => (END * step) / 180);
/** Every picture of a screen that shows sixty of them per second. */
const FRAMES = Array.from({ length: Math.floor(END * 60) }, (_, frame) => frame / 60);
const SCREENS = [
  ['wide', false, 960, 480],
  ['compact', true, 390, 312],
  ['very small', true, 320, 250],
  ['sideways', true, 400, 320],
] as const;
const DISTANCE = (a: Mote, b: Mote) => Math.hypot(a.x - b.x, a.y - b.y);

describe.each(SCREENS)('labels in the %s picture', (_, compact, width, height) => {
  const shapes = ltpLtdShapes(compact ? 'light' : 'full');
  const locate = createLocator(shapes);
  const camera = createCamera();

  it('end on the thing they name, inside the free part of the picture', () => {
    const wrong = new Set<string>();
    const seen = new Set<string>();
    for (const time of MOMENTS) {
      placeCamera(camera, cameraAt(time, width / height, compact), width / height);
      for (const id of LABEL_IDS) {
        if (labelStrength(id, time) < 0.2) continue;
        seen.add(id);
        const { x, y } = project(locate(id, time), camera, { width, height });
        const right = width * (1 - PANEL_SHARE[compact ? 'compact' : 'wide']);
        if (x < 6 || y < 6 || x > right - 6 || y > height - 6) wrong.add(`${id} is outside at ${time.toFixed(1)} s: ${x.toFixed(0)}, ${y.toFixed(0)}`);
        const ray = new Raycaster();
        ray.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
        const part = partAt(shapes, ray, time, SMALL.includes(id));
        if (part !== id) wrong.add(`${id} ends on ${part} at ${time.toFixed(1)} s`);
      }
    }
    expect([...wrong].join('\n')).toBe('');
    expect([...seen].sort()).toEqual([...LABEL_IDS].sort());
  }, 30_000);

  /** Rough size of a word on the stage: the longest of both languages. */
  const wordSize = (id: LabelId) => ({ width: Math.max(ltpLtd.labels[id].en.length, ltpLtd.labels[id].vi.length) * 6.9 + 16, height: 24 });
  /** Returns the places of all words for a moment, with their strength. */
  const wordsAt = (time: number) => {
    placeCamera(camera, cameraAt(time, width / height, compact), width / height);
    const shown = LABEL_IDS.filter((id) => labelStrength(id, time) > 0);
    const requests = shown.map((id) => ({ id, side: SIDES[id], target: project(locate(id, time), camera, { width, height }), ...wordSize(id) }));
    return placeLabels(requests, { width, height, reserved: 48 }).map((word) => ({ ...word, strength: labelStrength(word.id as LabelId, time) }));
  };

  it('never cover a spot that is pointed at, nor stand under the chart', () => {
    const wrong = new Set<string>();
    for (const time of MOMENTS) {
      const words = wordsAt(time).filter(({ strength }) => strength > 0.3);
      for (const word of words) {
        if (word.x + word.width / 2 > width * (1 - PANEL_SHARE[compact ? 'compact' : 'wide'])) wrong.add(`${word.id} is under the chart at ${time.toFixed(1)} s`);
        for (const { id, target } of words) {
          if (Math.abs(target.x - word.x) < word.width / 2 && Math.abs(target.y - word.y) < word.height / 2 + 4) wrong.add(`${word.id} covers the spot of ${id} at ${time.toFixed(1)} s`);
        }
      }
    }
    expect([...wrong].join('\n')).toBe('');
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
  /** Things that come and go: their places count only while they can be seen. */
  type Track = (time: number) => { values: number[]; seen: number };
  const moving = (read: (time: number) => Mote): Track => (time) => {
    const { x, y, z, strength } = read(time);
    return { values: [x, y, z], seen: strength };
  };
  const always = (read: (time: number) => number[]): Track => (time) => ({ values: read(time), seen: 1 });
  const list = (count: number, name: string, read: (index: number, time: number) => Mote, fastest: number) =>
    Array.from({ length: count }, (_, index): [string, Track, number] => [`${name} ${index}`, moving((time) => read(index, time)), fastest]);
  const MOVERS: [name: string, track: Track, fastest: number][] = [
    ...list(SLOTS * MOLECULES, 'molecule', (index, time) => moleculeAt(Math.floor(index / MOLECULES), index % MOLECULES, time, createMote()), 11),
    ...list(DOCKS.length * LOAD, 'stored molecule', (index, time) => storedAt(Math.floor(index / LOAD), index % LOAD, time, createMote()), 4),
    ...list(SODIUM_IONS, 'Na⁺', (index, time) => sodiumAt(index, time, createMote()), 6.5),
    ...list(TRICKLE, 'small Na⁺', (index, time) => trickleAt(index, time, createMote()), 5),
    ...list(CALCIUM_ENTRIES.length, 'Ca²⁺', (index, time) => calciumAt(index, time, createMote()), 5.5),
    ...list(NMDA_AT.length, 'Mg²⁺', (index, time) => magnesiumAt(index, time, createMote()), 3),
    ...AMPA_AT.map((_, index): [string, Track, number] => [
      `receptor ${index}`, (time) => { const { receptorX, y, scale, mouth } = carrierAt(index, time, createPocket()); return { values: [receptorX, y, mouth], seen: time < NEXT === time - 1 / 30 < NEXT ? scale : 0 }; }, 4.5,
    ]),
    ['waiting vesicle', moving((time) => reserveAt([-3, 0, 0], 3, time, createMote())), 0.3],
    ['light', always((time) => [openness(time), ...Object.values(levels).map((level) => level(time))]), 1.6],
    ['warm light', always((time) => [chargeAt(time)]), 7],
    ['opening receptors', always((time) => [nmdaOpening(time), ampaOpening(0, time)]), 12],
    ['spreading light', always((time) => [revealAt(time) / 10]), 1.2],
    ['veil', always((time) => [veilAt(time)]), 3.2],
    ...([['wide', 1.33, false], ['narrow', 0.78, true]] as const).map(([name, aspect, compact]): [string, Track, number] => [
      `${name} camera`,
      (time) => { const pose = cameraAt(time, aspect, compact); return { values: [...cameraPosition(pose), ...pose.look].map((value) => value / 4), seen: time < NEXT === time - 1 / 30 < NEXT ? 1 : 0 }; }, 4.5,
    ]),
  ];

  it.each(MOVERS)('%s: neither place nor speed ever jumps', (_, track, fastest) => {
    const rows = FRAMES.map(track);
    let [largestStep, largestChange, where] = [0, 0, 0];
    for (let frame = 2; frame < rows.length; frame += 1) {
      if ([0, 1, 2].some((back) => rows[frame - back]!.seen < 0.02)) continue;
      rows[frame]!.values.forEach((value, axis) => {
        const [before, earlier] = [rows[frame - 1]!.values[axis]!, rows[frame - 2]!.values[axis]!];
        largestStep = Math.max(largestStep, Math.abs(value - before));
        const change = Math.abs(value - 2 * before + earlier);
        if (change > largestChange) [largestChange, where] = [change, FRAMES[frame]!];
      });
    }
    expect(largestStep * 60).toBeLessThan(fastest);
    // From one picture to the next the speed changes by a small part of the top speed.
    expect(largestChange * 60, `at ${where.toFixed(2)} s`).toBeLessThan(fastest * 0.2);
  });

  it('fades everything in and out gently', () => {
    const things: [string, (time: number) => number][] = [
      ...Array.from({ length: SODIUM_IONS }, (_, index): [string, (time: number) => number] => [`Na⁺ ${index}`, (time) => sodiumAt(index, time, createMote()).strength]),
      ...CALCIUM_ENTRIES.map((_, index): [string, (time: number) => number] => [`Ca²⁺ ${index}`, (time) => calciumAt(index, time, createMote()).strength]),
      ...LABEL_IDS.map((id): [string, (time: number) => number] => [id, (time) => labelStrength(id, time)]),
      ['impulse', (time) => impulsesAt(time).reduce((sum, { strength }) => sum + strength, 0)],
      ['response', (time) => responsesAt(time).reduce((sum, { strength }) => sum + strength, 0)],
    ];
    for (const [name, read] of things) {
      let before = read(0);
      for (const time of FRAMES) {
        const strength = read(time);
        expect(Math.abs(strength - before), `${name} at ${time.toFixed(2)} s`).toBeLessThan(0.16);
        before = strength;
      }
    }
  });

  it('changes to the other synapse only while nothing can be seen', () => {
    for (const time of [NEXT - 1 / 60, NEXT, NEXT + 1 / 60]) {
      expect(veilAt(time)).toBe(1);
      for (const id of LABEL_IDS) expect(labelStrength(id, time)).toBe(0);
    }
    for (const time of FRAMES.filter((moment) => Math.abs(moment - NEXT) > 0.7)) expect(veilAt(time)).toBe(0);
  });
});

describe('receptors', () => {
  it('are as many in the membrane as the size of the response says, and the picture shows the same number', () => {
    const shown = (time: number) => AMPA_AT.filter((_, index) => { const { scale, open } = carrierAt(index, time, createPocket()); return scale > 0.99 && open > 0.999; }).length;
    for (const test of ['before', 'potentiated', 'depressed'] as const) {
      expect(shown(TESTS[test])).toBe(ampaCount(TESTS[test]));
      expect(shown(TESTS[test]) / shown(TESTS.before)).toBeCloseTo(responseSize(test));
    }
    expect([shown(TESTS.before), shown(TESTS.potentiated), shown(TESTS.depressed)]).toEqual([4, 6, 2]);
    expect(AMPA_COUNT).toBe(6);
  });

  it('stay in the wall of their bubble, whose mouth stays joined to the membrane', () => {
    for (const index of [2, 3, 4, 5]) {
      let melting = 0;
      for (const time of FRAMES) {
        const { x, y, radius, spread, mouth, open, scale, receptorX } = carrierAt(index, time, createPocket());
        if (scale < 0.5) continue;
        if (open > 0 && open < 0.98) {
          melting += 1;
          expect(radius * Math.sin(spread)).toBeCloseTo(mouth, 4);
          expect(x + radius * Math.cos(spread)).toBeCloseTo(spineFace(AMPA_AT[index]!), 4);
          // The receptor's head never sticks through the membrane beside the mouth.
          if (receptorX - 0.6 < spineFace(y)) expect(mouth).toBeGreaterThan(AMPA_ROOM * 0.75);
        }
        if (open < 0.98) expect(receptorX).toBeCloseTo(x + radius, 4);
      }
      expect(melting).toBeGreaterThan(30);
    }
  });

  it('travel clear of their neighbours and of the Ca²⁺ in the spine', () => {
    const near = new Set<string>();
    for (const time of FRAMES) {
      AMPA_AT.forEach((_, index) => {
        const { x, y, open, scale, radius } = carrierAt(index, time, createPocket());
        if (scale < 0.5 || open > 0) return;
        CALCIUM_ENTRIES.forEach((__, ion) => {
          const at = calciumAt(ion, time, createMote());
          if (at.strength > 0.3 && Math.hypot(at.x - x, at.y - y) < radius + ION_RADIUS * 0.8) near.add(`receptor ${index} meets Ca²⁺ ${ion} at ${time.toFixed(1)} s`);
        });
      });
    }
    expect([...near].join('\n')).toBe('');
    // Neighbours along the membrane leave room for the widest bubble.
    const places = [...AMPA_AT, ...NMDA_AT].sort((a, b) => a - b);
    places.slice(1).forEach((y, index) => expect(y - places[index]!).toBeGreaterThan(CARRIER + AMPA_ROOM));
  });
});

describe('order of events', () => {
  it('lets Na⁺ through AMPA receptors only, and only through open ones', () => {
    for (const [count, read] of [[SODIUM_IONS, sodiumAt], [TRICKLE, trickleAt]] as const) {
      let passed = 0;
      for (let index = 0; index < count; index += 1) {
        for (const time of FRAMES) {
          const ion = read(index, time, createMote());
          if (ion.strength < 0.1 || Math.abs(ion.x - spineFace(ion.y)) > 0.3) continue;
          passed += 1;
          const receptor = AMPA_AT.findIndex((y) => Math.abs(y - ion.y) < 0.12);
          expect(receptor).toBeGreaterThanOrEqual(0);
          expect(ampaOpening(receptor, time), `${index} at ${time.toFixed(2)} s`).toBeGreaterThan(0.6);
        }
      }
      expect(passed).toBeGreaterThan(100);
    }
  });

  it('lets in more Na⁺ after LTP and less after LTD, for the same glutamate', () => {
    /** Counts the ions that end up in the spine after a test signal. */
    const entered = (test: number) =>
      Array.from({ length: SODIUM_IONS }, (_, index) => FRAMES.some((time) => time > test && time < test + 3.6 && sodiumAt(index, time, createMote()).strength > 0.5 && sodiumAt(index, time, createMote()).x > spineFace(0) + 0.4)).filter(Boolean).length;
    expect([entered(TESTS.before), entered(TESTS.potentiated), entered(TESTS.depressed)]).toEqual([8, 12, 4]);
    /** Counts the molecules in the cleft a moment after a signal. */
    const released = (signal: number) =>
      Array.from({ length: SLOTS * MOLECULES }, (_, index) => moleculeAt(Math.floor(index / MOLECULES), index % MOLECULES, signal + 0.6, createMote())).filter(({ strength }) => strength > 0.5).length;
    expect(new Set(Object.values(TESTS).map(released))).toEqual(new Set([MOLECULES]));
  });

  it('keeps Mg²⁺ in the NMDA receptors except while Ca²⁺ passes, and never lets the two touch', () => {
    const plugged = (index: number, time: number) => Math.hypot(magnesiumAt(index, time, createMote()).x - (spineFace(NMDA_AT[index]!) - 0.55), magnesiumAt(index, time, createMote()).y - NMDA_AT[index]!) < 0.1;
    for (const index of [0, 1]) {
      for (const time of FRAMES.filter((moment) => moment < BURST[0]! || (moment > phaseRange(ltpLtd, 'stronger').start && moment < SLOW[0]!))) expect(plugged(index, time)).toBe(true);
    }
    CALCIUM_ENTRIES.forEach((_, ion) => {
      for (const time of FRAMES) {
        const at = calciumAt(ion, time, createMote());
        if (at.strength < 0.3) continue;
        for (const index of [0, 1]) expect(DISTANCE(at, magnesiumAt(index, time, createMote())), `Ca²⁺ ${ion} at ${time.toFixed(2)} s`).toBeGreaterThan(ION_RADIUS * 1.2);
      }
    });
  });

  it('gathers Ca²⁺ in the spine with room between the ions, and much more during strong activity', () => {
    const inside = (time: number) => CALCIUM_ENTRIES.map((_, ion) => calciumAt(ion, time, createMote())).filter(({ strength, x }) => strength > 0.5 && x > spineFace(0) + 0.4);
    const strongest = inside(phaseRange(ltpLtd, 'insertion').start + 0.6);
    expect(strongest).toHaveLength(7);
    strongest.forEach((ion, index) => strongest.slice(index + 1).forEach((other) => expect(DISTANCE(ion, other)).toBeGreaterThan(ION_RADIUS * 2)));
    expect(Math.max(...FRAMES.filter((time) => time > NEXT).map((time) => inside(time).length))).toBe(2);
  });

  it('releases molecules only through the open mouth of their vesicle', () => {
    for (let index = 0; index < SLOTS * MOLECULES; index += 1) {
      for (const time of FRAMES) {
        const { x, y, z, strength } = moleculeAt(Math.floor(index / MOLECULES), index % MOLECULES, time, createMote());
        if (strength < 0.1 || Math.abs(x - senderFace(y)) > 0.03) continue;
        const site = DOCKS.findIndex((dock) => Math.abs(dock - y) < 0.4);
        expect(Math.hypot(y - DOCKS[site]!, z)).toBeLessThan(dockAt(site, time, createPocket()).mouth + 0.06);
      }
    }
  });

  it('has every vesicle docked again in time for its next signal', () => {
    for (const signal of SIGNALS) {
      const open = DOCKS.filter((_, site) => dockAt(site, signal + 0.25, createPocket()).mouth > 0.1);
      expect(open).toHaveLength(2);
      for (const y of open) expect(dockAt(DOCKS.indexOf(y), signal, createPocket()).radius).toBeCloseTo(VESICLE);
    }
  });
});

describe('shapes', () => {
  it('stay within the budget for triangles', () => {
    /** Triangles of the whole scene, counting shapes as often as they are drawn. */
    const count = (detail: 'full' | 'light') => {
      const { sender, spine, subunit, reserve, vesicle } = ltpLtdShapes(detail);
      const of = (geometry: typeof sender) => geometry.index!.count / 3;
      return of(sender) * 3 + of(spine) * 3 + of(subunit) * 2 * SUBUNITS * (AMPA_AT.length + NMDA_AT.length) + vesicle[0] * vesicle[1] * 2 * reserve.length;
    };
    // The rest, above all the blurred neurons behind, needs about 45,000 more.
    expect(count('full')).toBeLessThan(170_000);
    expect(count('light')).toBeLessThan(62_000);
  });

  it('turn their surface outwards, or glass and reflections would be on the wrong side', () => {
    const { sender, spine } = ltpLtdShapes('full');
    const normal = new Vector3();
    for (const { shape, from, to } of [{ shape: sender, from: -9, to: -1.6 }, { shape: spine, from: 1.6, to: 4.6 }]) {
      const [places, normals, index] = [shape.getAttribute('position'), shape.getAttribute('normal'), shape.index!];
      let checked = 0;
      for (let item = 0; item < index.count; item += 3) {
        const [a, b, c] = [0, 1, 2].map((corner) => new Vector3().fromBufferAttribute(places, index.getX(item + corner))) as [Vector3, Vector3, Vector3];
        if (a.x < from || a.x > to) continue;
        checked += 1;
        const out = new Vector3(0, a.y, a.z);
        expect(normal.fromBufferAttribute(normals, index.getX(item)).dot(out)).toBeGreaterThan(0);
        expect(b.sub(a).cross(c.sub(a)).dot(out)).toBeGreaterThanOrEqual(0);
      }
      expect(checked).toBeGreaterThan(500);
    }
  });

  it('gives every waiting vesicle a place of its own, and hides receptors that are not there', () => {
    for (const detail of ['full', 'light'] as const) expect(ltpLtdShapes(detail).reserve.length).toBeGreaterThanOrEqual(12);
    const [matrix, size] = [new Matrix4(), new Vector3()];
    expect(size.setFromMatrixScale(subunitAt('ampa', 4, 0, TESTS.before, matrix)).length()).toBeLessThan(1e-3);
    expect(size.setFromMatrixScale(subunitAt('ampa', 4, 0, TESTS.potentiated, matrix)).length()).toBeGreaterThan(1);
  });
});
