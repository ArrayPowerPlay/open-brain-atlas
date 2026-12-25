/**
 * Tests of "When you…": the words fit the pictures, every story follows the rules of the lessons on the 3D brain, and the
 * visitor can change anything at any moment without a jump.
 */
import { Raycaster, Vector2 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { experiments } from '../../../data/lab/index.ts';
import { compareSteps, compareWith, followPart, followSteps, PART_IDS, partsOf, SITUATIONS, when, type Situation } from '../../../data/lab/when/index.ts';
import { BRAIN_NOTES } from '../../../data/lessons/index.ts';
import { getRegionMeshes, isRegionId } from '../../../data/regions/index.ts';
import { MOST_SPOTS } from '../../lessons/brain3d/brainGlass.ts';
import type { BrainShapes } from '../../lessons/brain3d/brainModel3d.ts';
import { problemWith } from '../../lessons/brain3d/labelCheck.ts';
import { loadShapes } from '../../lessons/brain3d/loadModel.ts';
import { MOST_PATHS, SCALE, type BrainPlay } from '../../lessons/brain3d/story.ts';
import { createCamera, placeCamera, project } from '../../lessons/stage3d/projection.ts';
import { initialSettings, parseSettings } from '../settings.ts';
import { createWhen } from './live.ts';
import { everyTale, OWN_POINTS, PATHS, tellComparison, tellPart, tellSteps, type Tale } from './stories.ts';

const situations: readonly Situation[] = SITUATIONS;
const start = initialSettings(when);
const indexOf = (id: string) => situations.findIndex((situation) => situation.id === id);

let shapes: Record<'full' | 'light', BrainShapes>;
beforeAll(async () => {
  shapes = { full: await loadShapes('full'), light: await loadShapes('light') };
}, 60_000);

describe('the words', () => {
  it('fit beside the picture, in both languages', () => {
    const said = [...situations.flatMap(({ steps }) => steps), ...PART_IDS.flatMap(followSteps)];
    for (const { title, text } of said) {
      for (const language of ['en', 'vi'] as const) {
        expect(title[language].length, title[language]).toBeLessThanOrEqual(48);
        expect(text[language].length, text[language]).toBeLessThanOrEqual(170);
      }
    }
  });

  it('leave time to read: at most 21 letters per second', () => {
    for (const { steps } of situations) for (const { seconds, text } of steps) expect(Math.max(text.en.length, text.vi.length) / seconds, text.en).toBeLessThanOrEqual(21);
  });

  it('say that light and lines are illustrations', () => {
    for (const note of BRAIN_NOTES) expect(when.simplified).toContain(note);
  });

  it('put every part of two situations in exactly one step of the comparison', () => {
    for (const first of situations) {
      for (const second of situations.filter((other) => other !== first)) {
        const steps = compareSteps(first, second);
        const all = steps.flatMap(({ parts }) => parts);
        expect(new Set(all).size).toBe(all.length);
        expect(new Set(all)).toEqual(new Set([...partsOf(first), ...partsOf(second)]));
        expect(steps.at(-1)!.kind).toBe('shared');
      }
    }
  });

  it('find some part in all five situations, and none that is in no situation', () => {
    const counts = PART_IDS.map((part) => followSteps(part).length);
    expect(Math.min(...counts)).toBeGreaterThan(0);
    expect(Math.max(...counts)).toBe(situations.length);
  });
});

const tales: Tale[] = everyTale();

describe.each(tales.map((tale) => [tale.id, tale] as const))('the story %s', (_id, { phases, story, play }) => {
  const frames = Array.from({ length: Math.ceil(play.duration * 6) }, (_unused, frame) => frame / 6);

  it('shows at most three strong lights and four labels at once, on phones two', () => {
    for (const time of frames) {
      const { lit } = play.stateAt(time);
      const strong = [...lit].filter(([, halves]) => Math.max(...halves) >= 0.6).map(([mesh]) => mesh);
      const things = new Set(
        strong.map((mesh) => {
          if (['midbrain', 'pons', 'medulla'].includes(mesh)) return 'brainstem';
          if (['prefrontal-cortex', 'motor-cortex'].includes(mesh)) return 'frontal-lobe';
          return mesh === 'somatosensory-cortex' ? 'parietal-lobe' : mesh;
        }),
      );
      expect(things.size, `lights at ${time}: ${[...things].join()}`).toBeLessThanOrEqual(3);
      for (const compact of [false, true]) {
        const labels = play.labels.filter(({ id }) => play.labelAt(id, time, compact) > 0.5);
        expect(labels.length, `labels at ${time}`).toBeLessThanOrEqual(compact ? 2 : 4);
      }
    }
  });

  it('waits until the text could be noticed, and goes on for most of each step', () => {
    let begin = 0;
    for (const { id, seconds } of phases) {
      const { first, last } = play.eventsOf(id);
      expect(first - begin, id).toBeGreaterThanOrEqual(1.2);
      expect(first - begin, id).toBeLessThanOrEqual(2.6);
      expect(begin + seconds - last, id).toBeLessThanOrEqual(2);
      begin += seconds;
    }
  });

  it.each([['wide', false, 960, 480], ['compact', true, 390, 312], ['very small', true, 320, 250]] as const)('ends its labels on what they name in the %s picture', (_size, compact, width, height) => {
    const camera = createCamera();
    const wrong = new Set<string>();
    for (let step = 0; step <= 60; step += 1) {
      const time = (play.duration * step) / 60;
      placeCamera(camera, play.cameraAt(time, width / height, compact), width / height);
      for (const { id, at } of play.labels) {
        if (play.labelAt(id, time, compact) < 0.2) continue;
        const { x, y } = project([at[0] * SCALE, at[1] * SCALE, at[2] * SCALE], camera, { width, height });
        if (x < 6 || y < 6 || x > width - 6 || y > height - 6) wrong.add(`${id} is outside at ${time.toFixed(1)} s`);
        const ray = new Raycaster();
        ray.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
        const problem = problemWith(shapes[compact ? 'light' : 'full'], story, play, id, time, ray);
        if (problem) wrong.add(problem);
      }
    }
    expect([...wrong]).toEqual([]);
  });
});

describe('all stories together', () => {
  it('fit into the shader', () => {
    expect(Object.keys(PATHS).length).toBeLessThanOrEqual(MOST_PATHS);
    const { play } = createWhen(start);
    for (const region of new Set(play.spots.map((spot) => spot.region))) if (region) expect(play.spots.filter((spot) => spot.region === region).length, region).toBeLessThanOrEqual(MOST_SPOTS);
    for (const mesh of play.stateAt(0).lit.keys()) expect(isRegionId(mesh) && getRegionMeshes(mesh).length > 0, mesh).toBe(true);
    for (const { id } of play.labels) expect(Object.keys(when.labels)).toContain(id);
  });

  it('put the places that only they need on or in their region', () => {
    for (const [name, { at, region }] of Object.entries(OWN_POINTS)) {
      const { attributes, index, drawRange } = shapes.full.parts.get(getRegionMeshes(region!)[0]!)!;
      let nearest = Infinity;
      for (let corner = drawRange.start; corner < drawRange.start + drawRange.count; corner += 1) {
        const point = index!.getX(corner);
        nearest = Math.min(nearest, Math.hypot(attributes.position!.getX(point) - at[0], attributes.position!.getY(point) - at[1], attributes.position!.getZ(point) - at[2]));
      }
      expect(nearest, name).toBeLessThan(0.1);
    }
  });

  it('use every line, and every label', () => {
    const used = tales.flatMap(({ story }) => story.cues.flatMap((cue) => ('path' in cue ? cue.path : [])));
    expect(Object.keys(PATHS).filter((id) => !used.includes(id))).toEqual([]);
    const { play } = createWhen(start);
    expect(play.labels.map(({ id }) => id).sort()).toEqual(Object.keys(when.labels).sort());
  });

  it('light up each part that the roles of a situation name', () => {
    for (const [index, situation] of situations.entries()) {
      for (const part of partsOf(situation)) expect(tellPart(part).phases.map(({ id }) => id)).toContain(situation.id);
      expect(tellSteps(index).phases).toHaveLength(situation.steps.length);
    }
    expect(tellComparison(0, 1).phases.at(-1)!.id).toBe('shared');
  });
});

/** Returns everything that is drawn now, by name. */
function read(play: BrainPlay): Record<string, number> {
  const { layers, network, cord, lit, spots, spotlight, lines } = play.stateAt(0);
  const values: Record<string, number> = { network, cord, spotlight };
  for (const [name, { opacity, density }] of Object.entries(layers)) Object.assign(values, { [`${name} opacity`]: opacity, [`${name} density`]: density });
  for (const [mesh, [left, right]] of lit) Object.assign(values, { [`${mesh} left`]: left, [`${mesh} right`]: right });
  for (const [ref, level] of spots) values[ref] = level;
  lines.forEach(({ level }, index) => (values[play.paths[index]!.id] = level));
  for (const { id } of play.labels) values[`label ${id}`] = play.labelAt(id, 0, false);
  const { look, azimuth, elevation, distance } = play.cameraAt(0, 2, false);
  return Object.assign(values, { x: look[0] / 5, y: look[1] / 5, z: look[2] / 5, azimuth, elevation, distance: distance / 10 });
}

describe('changing something while it runs', () => {
  it('lets nothing jump, whatever is changed and however fast', () => {
    const simulation = createWhen(start);
    const changes: [time: number, change: () => void][] = [
      [5, () => simulation.set({ ...start, what: 1 })],
      [5.4, () => simulation.set({ ...start, what: 2 })],
      [5.6, () => simulation.set({ ...start, what: 4, pace: 200 })],
      [12, () => simulation.goTo!(3)],
      [15, () => simulation.set({ what: 4, lens: compareWith('read'), pace: 150 })],
      [21, () => simulation.set({ what: 4, lens: followPart('thalamus'), pace: 100 })],
      [27, () => simulation.set({ ...start, pace: 200 })],
      [30, () => simulation.reset!()],
    ];
    let before = read(simulation.play);
    let heads = simulation.play.stateAt(0).lines.map((line) => line.heads.map((head) => ({ ...head })));
    const wrong = new Set<string>();
    for (let frame = 0; frame < 55 * 60; frame += 1) {
      const time = frame / 60;
      if (changes[0] && time >= changes[0][0]) changes.shift()![1]();
      simulation.advance(time);
      const now = read(simulation.play);
      for (const [name, value] of Object.entries(now)) if (Math.abs(value - before[name]!) > 0.14) wrong.add(`${name} jumps by ${(value - before[name]!).toFixed(2)} at ${time.toFixed(2)} s`);
      const moved = simulation.play.stateAt(0).lines.map((line) => line.heads.map((head) => ({ ...head })));
      moved.forEach((line, index) =>
        line.forEach(({ at, strength }, slot) => {
          const last = heads[index]![slot]!;
          if (Math.min(strength, last.strength) > 0.05 && (at < last.at || at - last.at > 0.08)) wrong.add(`a signal on ${simulation.play.paths[index]!.id} jumps at ${time.toFixed(2)} s`);
        }),
      );
      [before, heads] = [now, moved];
    }
    expect([...wrong]).toEqual([]);
  }, 60_000);

  it('goes round and round', () => {
    const simulation = createWhen(start);
    const seen: string[] = [];
    for (let time = 0; time < 45; time += 0.1) {
      simulation.advance(time);
      const { outcome } = simulation.getReport();
      if (seen.at(-1) !== outcome) seen.push(outcome);
    }
    expect(seen).toEqual(['fear/1', 'fear/2', 'fear/3', 'fear/4', 'fear/1', 'fear/2']);
  });

  it('runs at the pace that is set', () => {
    /** Returns the step after some seconds. */
    const stepAfter = (seconds: number, pace: number) => {
      const simulation = createWhen({ ...start, pace });
      for (let time = 0; time <= seconds; time += 0.05) simulation.advance(time);
      return simulation.getReport().outcome;
    };
    expect(stepAfter(10, 100)).toBe('fear/2');
    expect(stepAfter(10, 200)).toBe('fear/3');
    expect(stepAfter(10, 50)).toBe('fear/1');
  });
});

describe('the challenges', () => {
  /** Runs for a while and returns what is done. */
  const doneAfter = (settings: Partial<typeof start>, seconds: number) => {
    const simulation = createWhen({ ...start, ...settings } as typeof start);
    for (let time = 0; time <= seconds; time += 0.05) simulation.advance(time);
    return simulation.getReport().done;
  };
  it('are done by watching the night, comparing, and following a part that is everywhere', () => {
    expect(when.challenges.map(({ id }) => id)).toEqual(['night', 'shared', 'everywhere']);
    expect(doneAfter({ what: indexOf('sleep') }, 20)).toEqual([]);
    expect(doneAfter({ what: indexOf('sleep') }, 28)).toEqual(['night']);
    expect(doneAfter({ lens: compareWith('remember') }, 2)).toEqual([]);
    expect(doneAfter({ lens: compareWith('remember') }, 30)).toEqual(['shared']);
    expect(doneAfter({ lens: followPart('amygdala') }, 30)).toEqual([]);
    expect(doneAfter({ lens: followPart('thalamus') }, 1)).toEqual(['everywhere']);
  });
});

it('explains what to do when a situation is compared with itself', () => {
  expect(createWhen({ ...start, lens: compareWith('fear') }).getReport().telling!.title.en).toBe('That is the same situation');
});

it('takes only values from a link that the controls offer', () => {
  expect(parseSettings(when, 'what=3&lens=14&pace=50')).toEqual({ what: 3, lens: 14, pace: 50 });
  expect(parseSettings(when, 'what=5&lens=7&pace=60')).toEqual(start);
});

it('stays the last experiment, so that the lab opens with the first one', () => {
  expect(experiments.map(({ id }) => id)).toEqual(['stimulate', 'myelin', 'teach', 'network', 'when']);
});
