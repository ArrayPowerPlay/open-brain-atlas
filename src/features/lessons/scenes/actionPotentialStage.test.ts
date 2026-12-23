/**
 * Tests for the 3D view of the action potential: both sides of the membrane keep their ions, ions pass only through open
 * channels, everything moves smoothly, light and graph agree, and each leader line ends on the thing that it names.
 */
import { Raycaster, Vector2, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { actionPotential, phaseRange, sceneDuration } from '../../../data/lessons/index.ts';
import { placeLabels } from '../stage3d/labelLayout.ts';
import { createCamera, placeCamera, project } from '../stage3d/projection.ts';
import { buildChannel, buildMembrane, CHANNEL, HALF, RADIUS } from './actionPotentialMembrane.ts';
import { REST, voltage } from './actionPotentialModel.ts';
import {
  chargeAt, clearOf, COMPACT, delayAt, flowAt, labelStrength, levelsAt, openness, placeBead, placeIon, placePlug, thingAt, warmthAt, WIDE,
  type Kind, type LabelId,
} from './actionPotentialStage.ts';

const DURATION = sceneDuration(actionPotential);
const LABELS = ['sodiumChannel', 'potassiumChannel', 'stimulus'] as const satisfies LabelId[];
/** Returns evenly spread moments of the whole scene, including both ends. */
const moments = (count: number) => Array.from({ length: count + 1 }, (_, step) => (DURATION * step) / count);
/** Every picture of a screen that shows 60 per second. */
const FRAMES = moments(Math.round(DURATION * 60));

describe.each([
  ['WIDE', WIDE],
  ['COMPACT', COMPACT],
] as const)('ions in the %s picture', (_, layout) => {
  /** Counts the ions of one kind on one side of the membrane. */
  const count = (kind: Kind, side: 'outside' | 'inside', time: number) =>
    layout.ions.filter((ion) => ion.kind === kind && placeIon(ion, time, new Vector3()).y > 0 === (side === 'outside')).length;

  it('always shows much more Na+ outside and much more K+ inside', () => {
    for (const time of moments(300)) {
      expect(count('sodium', 'outside', time)).toBeGreaterThanOrEqual(2 * count('potassium', 'outside', time));
      expect(count('potassium', 'inside', time)).toBeGreaterThanOrEqual(2 * count('sodium', 'inside', time));
      expect(count('sodium', 'outside', time)).toBeGreaterThanOrEqual(2 * count('sodium', 'inside', time));
      expect(count('potassium', 'inside', time)).toBeGreaterThanOrEqual(2 * count('potassium', 'outside', time));
    }
    // Still, both kinds do cross, and none of the others do.
    expect(count('sodium', 'inside', DURATION)).toBeGreaterThan(count('sodium', 'inside', 0));
    expect(count('potassium', 'outside', DURATION)).toBeGreaterThan(count('potassium', 'outside', 0));
  });

  it('pass the membrane only through a channel of their kind while it is open', () => {
    const at = new Vector3();
    let passages = 0;
    for (const time of FRAMES) {
      for (const ion of layout.ions) {
        placeIon(ion, time, at);
        if (Math.abs(at.y) > HALF) continue;
        passages += 1;
        const channel = layout.channels.find(({ x }) => Math.abs(x - at.x) < 0.06);
        expect(channel?.kind).toBe(ion.kind);
        expect(flowAt(ion.kind, time)).toBeGreaterThan(0.55);
      }
    }
    expect(passages).toBeGreaterThan(30);
  });

  it('never touch the walls of the membrane or lie on top of each other while they rest', () => {
    for (const time of moments(60)) {
      const places = layout.ions
        .filter(({ crossing }) => !crossing || time < crossing.departure || time > crossing.departure + 1.7)
        .map((ion) => ({ at: placeIon(ion, time, new Vector3()), radius: layout.radius[ion.kind] }));
      places.forEach(({ at, radius }, index) => {
        expect(Math.abs(at.y)).toBeGreaterThan(HALF + radius);
        for (const other of places.slice(index + 1)) {
          // As the camera sees them: it looks from slightly above.
          const down = at.y - other.at.y - (at.z - other.at.z) * Math.tan(layout.camera(5, 2).elevation);
          expect(Math.hypot(at.x - other.at.x, down)).toBeGreaterThan(radius + other.radius);
        }
      });
    }
  });

  it('never sink into the far wall or the lower edge of the axon', () => {
    for (const time of moments(60)) {
      for (const ion of layout.ions) {
        const { x, y, z } = placeIon(ion, time, new Vector3());
        // The lipid heads stand out from the inner side of the wall by about 0.14.
        // Nearer to the upper edge they may be on their way through a channel.
        if (y < -1.5 && Math.abs(x) < layout.window) expect(Math.hypot(y + RADIUS, z) + layout.radius[ion.kind] + 0.14).toBeLessThan(RADIUS - HALF);
      }
    }
  });

  it('move without a jump in place or speed, as do the plug and its chain', () => {
    const plug = new Vector3();
    const things: ((time: number) => Vector3)[] = [
      ...layout.ions.map((ion) => (time: number) => placeIon(ion, time, new Vector3())),
      (time) => placePlug(time, new Vector3()),
      (time) => placeBead(4, placePlug(time, plug), new Vector3()),
    ];
    for (const place of things) {
      let before = place(0);
      let speed = place(1 / 60).sub(before);
      for (const time of FRAMES.slice(1)) {
        const now = place(time);
        const step = now.clone().sub(before);
        // In units per picture: at most 9 per second, and no sudden change of speed.
        expect(step.length()).toBeLessThan(0.15);
        if (step.distanceTo(speed) > 0.02) throw new Error(`The speed jumps by ${step.distanceTo(speed).toFixed(3)} at ${time.toFixed(2)} s`);
        [before, speed] = [now, step];
      }
    }
  });
});

describe('light and graph', () => {
  it('show the same voltage at the same moment where the channels are', () => {
    expect(delayAt(0)).toBe(0);
    const start = phaseRange(actionPotential, 'depolarization').start + 1.7;
    for (const layout of [WIDE, COMPACT]) {
      for (const time of FRAMES.filter((moment) => moment > start)) {
        expect(warmthAt(0, time, layout)).toBeCloseTo((voltage(time) - REST) / 100, 5);
      }
      for (const { x } of layout.channels) expect(Math.abs(delayAt(x))).toBeLessThan(0.3);
    }
  });

  it('spread away from the channels, never back', () => {
    const delays = Array.from({ length: 60 }, (_, step) => delayAt(step / 2));
    expect(delays).toEqual([...delays].sort((a, b) => a - b));
  });

  it('change smoothly, and so does everything else that shines', () => {
    const values: ((time: number) => number)[] = [
      ...[-9, -5, 0, 5, 12, 20].map((x) => (time: number) => warmthAt(x, time, WIDE)),
      ...LABELS.map((id) => (time: number) => labelStrength(id, time)),
      (time) => levelsAt(time).membrane,
      ...(['sodium', 'potassium'] as const).flatMap((kind) => [
        (time: number) => levelsAt(time).channel[kind],
        (time: number) => levelsAt(time).ion[kind],
        (time: number) => openness(kind, time),
      ]),
      (time) => (chargeAt(time).inside === '+' ? 1 : -1) * chargeAt(time).strength,
    ];
    for (const value of values) {
      for (const [index, time] of FRAMES.slice(1).entries()) expect(Math.abs(value(time) - value(FRAMES[index]!))).toBeLessThan(0.075);
    }
  });

  it('turn the charges around when the voltage passes zero', () => {
    expect(chargeAt(2)).toEqual({ inside: '−', strength: 1 });
    expect(chargeAt(phaseRange(actionPotential, 'peak').start + 1.9).inside).toBe('+');
  });
});

describe.each([
  ['WIDE', WIDE, 2],
  ['COMPACT', COMPACT, 1.25],
] as const)('the camera in the %s picture', (_, layout, aspect) => {
  it('flies without a jump in place or speed', () => {
    const camera = createCamera();
    /** Returns where the camera stands and a place in front of it, which also shows how it turns. */
    const view = (time: number) => {
      placeCamera(camera, layout.camera(time, aspect), aspect);
      return [camera.position.clone(), new Vector3(0, 0, -20).applyMatrix4(camera.matrixWorld)];
    };
    let before = view(0);
    let speed = view(1 / 60).map((place, index) => place.sub(before[index]!));
    for (const time of FRAMES.slice(1)) {
      const now = view(time);
      const step = now.map((place, index) => place.clone().sub(before[index]!));
      step.forEach((move, index) => {
        expect(move.length()).toBeLessThan(0.4);
        if (move.distanceTo(speed[index]!) > 0.02) throw new Error(`The speed jumps by ${move.distanceTo(speed[index]!).toFixed(3)} at ${time.toFixed(2)} s`);
      });
      [before, speed] = [now, step];
    }
  });
});

describe('ions behind a name or the panel', () => {
  const name = { left: 10, right: 110, top: 200, bottom: 224 };

  it('fade out smoothly before the name could cut them in half', () => {
    expect(clearOf(name, 60, 212, 15)).toBe(0);
    expect(clearOf(name, 115, 212, 15)).toBe(0);
    expect(clearOf(name, 130, 212, 15)).toBe(1);
    expect(clearOf(name, 60, 180, 15)).toBe(1);
    for (let x = 100; x < 140; x += 1) expect(Math.abs(clearOf(name, x + 1, 212, 15) - clearOf(name, x, 212, 15))).toBeLessThan(0.2);
  });
});

describe('shapes', () => {
  it('leave room for an ion in an open pore and none in a shut one', () => {
    const channel = buildChannel(false);
    const [position, inward] = [channel.getAttribute('position'), channel.getAttribute('inward')];
    let [open, shut] = [Infinity, Infinity];
    for (let index = 0; index < position.count; index += 1) {
      const [x, y, z] = [position.getX(index), position.getY(index), position.getZ(index)];
      open = Math.min(open, Math.hypot(x, z));
      expect(Math.hypot(x, z)).toBeLessThan(CHANNEL.reach + 0.12);
      if (Math.abs(y + 0.3) < 0.08) shut = Math.min(shut, Math.hypot(x + inward.getX(index) * 0.46, z + inward.getY(index) * 0.46));
    }
    expect(open).toBeGreaterThan(WIDE.radius.sodium);
    expect(shut).toBeLessThan(0.12);
  });

  it.each([[WIDE, false, 160_000], [COMPACT, true, 60_000]] as const)('stay light enough to draw (%#)', (layout, light, most) => {
    const { heads, tail, tails, walls } = buildMembrane(layout.window, layout.channels.map(({ x }) => x), light);
    const channel = buildChannel(light);
    const triangles =
      (heads.length / 4) * 2 + ((tail.index!.count * tails.length) + walls.index!.count + channel.index!.count * layout.channels.length * 2) / 3;
    expect(triangles).toBeLessThan(most);
  });
});

describe.each([
  ['wide', WIDE, 960, 480],
  ['very wide', WIDE, 1100, 480],
  ['compact', COMPACT, 390, 312],
  ['very small', COMPACT, 320, 250],
  ['sideways', COMPACT, 400, 320],
] as const)('labels in the %s picture', (_, layout, width, height) => {
  const camera = createCamera();

  it('end on the thing they name, inside the free part of the picture', () => {
    const wrong = new Set<string>();
    let seen = 0;
    for (const time of moments(174)) {
      placeCamera(camera, layout.camera(time, width / height), width / height);
      for (const id of LABELS) {
        if (labelStrength(id, time) < 0.2) continue;
        seen += 1;
        const { x, y } = project(layout.anchors[id], camera, { width, height });
        if (x < 6 || y < 6 || x > width * layout.free - 6 || y > height - 56) wrong.add(`${id} is outside at ${time.toFixed(1)} s`);
        const ray = new Raycaster();
        ray.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
        const thing = thingAt(layout, ray, time);
        if (thing !== (id === 'stimulus' ? 'membrane' : id)) wrong.add(`${id} ends on ${thing} at ${time.toFixed(1)} s`);
      }
    }
    expect([...wrong]).toEqual([]);
    expect(seen).toBeGreaterThan(100);
  });

  // On the narrowest phones two names fill nearly the whole free width, so there ions may pass behind them.
  it.runIf(width >= 390)('do not cover ions that rest', () => {
    const covered = new Set<string>();
    const edge = new Vector3();
    for (const time of moments(174)) {
      placeCamera(camera, layout.camera(time, width / height), width / height);
      // Words as large as the longest ones on the page.
      const words = placeLabels(
        LABELS.filter((id) => labelStrength(id, time) > 0.5).map((id) => ({
          id, side: id === 'stimulus' ? 'below' : 'above', target: project(layout.anchors[id], camera, { width, height }), width: 84, height: 26,
        })),
        { width, height, reserved: 48 },
      );
      const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
      layout.ions.forEach((ion, index) => {
        if (ion.crossing && time > ion.crossing.departure && time < ion.crossing.departure + 1.7) return;
        const place = placeIon(ion, time, new Vector3());
        edge.copy(place).addScaledVector(right, layout.radius[ion.kind]);
        const [at, side] = [place, edge].map(({ x, y, z }) => project([x, y, z], camera, { width, height })) as [{ x: number; y: number }, { x: number }];
        for (const word of words) {
          const box = { left: word.x - 42, right: word.x + 42, top: word.y - 13, bottom: word.y + 13 };
          if (clearOf(box, at.x, at.y, side.x - at.x) < 0.3) covered.add(`${word.id} covers ion ${index} at ${time.toFixed(1)} s`);
        }
      });
    }
    expect([...covered]).toEqual([]);
  });

  it('leave the ions large enough to read their symbol', () => {
    const [middle, side] = [new Vector3(), new Vector3()];
    let smallest = Infinity;
    for (const time of moments(60)) {
      placeCamera(camera, layout.camera(time, width / height), width / height);
      // The opening shows the whole axon before it comes closer.
      if (time < 2.4) continue;
      const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
      for (const ion of layout.ions) {
        placeIon(ion, time, middle);
        side.copy(middle).addScaledVector(right, layout.radius[ion.kind]);
        const [a, b] = [middle, side].map(({ x, y, z }) => project([x, y, z], camera, { width, height }));
        smallest = Math.min(smallest, b!.x - a!.x);
      }
    }
    // The letters are as high as 0.7 of the radius.
    expect(smallest).toBeGreaterThan(width < 350 ? 8.5 : 11);
  });
});
