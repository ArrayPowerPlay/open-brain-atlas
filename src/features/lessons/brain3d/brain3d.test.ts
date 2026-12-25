/**
 * Tests for the lessons on the 3D brain. Those in the first part check the stage itself; the others run for every lesson in
 * stories.ts: its data make sense, everything moves smoothly, labels end on what they name, and the picture stays light.
 */
import { Raycaster, ShaderLib, Vector2, type WebGLProgramParametersWithUniforms, type WebGLRenderer } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { BRAIN_NOTES, phaseRange, sceneDuration } from '../../../data/lessons/index.ts';
import { WHOLE_BRAIN_ACTIVE } from '../../../data/lessons/sources.ts';
import { getRegionMeshes, isRegionId } from '../../../data/regions/index.ts';
import { createTissueLight } from '../../brain/scene/tissueMaterial.ts';
import { createCamera, placeCamera, project } from '../stage3d/projection.ts';
import { createCordGlass, createLayerGlass, createLitGlass, MOST_SPOTS } from './brainGlass.ts';
import { PARTS, type BrainShapes } from './brainModel3d.ts';
import { createCourse, placeOn, SAMPLES } from './course.ts';
import { problemWith } from './labelCheck.ts';
import { loadShapes } from './loadModel.ts';
import { POINTS, type BrainPoint } from './points.ts';
import { BRAIN_STORIES } from './stories.ts';
import { MOST_PATHS, playStory, resolvePoint, SCALE, type BrainPlay, type BrainStory } from './story.ts';

let shapes: Record<'full' | 'light', BrainShapes>;
beforeAll(async () => {
  shapes = { full: await loadShapes('full'), light: await loadShapes('light') };
}, 60_000);

const STEPS = [{ id: 'one', seconds: 6 }, { id: 'two', seconds: 6 }] as const;
const VIEW = { azimuth: 90, elevation: 0, width: 2, height: 2 };
/** Plays a small story with some changes. */
const small = (changes: Partial<BrainStory<'one' | 'two'>>) =>
  playStory({ phases: STEPS }, { paths: {}, cues: [], labels: {}, steps: { one: VIEW, two: VIEW }, ...changes });

describe('a story', () => {
  it('lights one half only, and hands over without a dip', () => {
    const play = small({
      cues: [
        { light: 'thalamus', side: 'left', in: 'one', from: 0.2, to: 1 },
        { light: 'amygdala', in: 'one', until: 'two', from: 0.5, to: 0.5 },
        { light: 'amygdala', in: 'two', from: 0.3, to: 1 },
      ],
    });
    expect(play.stateAt(3).lit.get('thalamus')![0]).toBeGreaterThan(0.85);
    expect(play.stateAt(3).lit.get('thalamus')![1]).toBe(0);
    for (let time = 4; time < 11; time += 0.1) expect(play.stateAt(time).lit.get('amygdala')![0]).toBeGreaterThan(0.6);
  });

  it('lights a mesh without its children, and a place on the side it names', () => {
    const play = small({ cues: [{ light: ['mesh:frontal-lobe', 'spot:motor-hand'], side: 'right', in: 'one' }] });
    const { lit, spots } = play.stateAt(3);
    expect([...lit.keys()]).toEqual(['frontal-lobe']);
    expect([...spots.keys()]).toEqual(['motor-hand:right']);
    expect(play.spots[0]!.at[0]).toBeLessThan(0);
  });

  it('shows a region with its children in one colour, and several regions too if it is told so', () => {
    const play = small({
      cues: [
        { light: 'parietal-lobe', in: 'one', to: 0.5 },
        { light: 'somatosensory-cortex', in: 'one', from: 0.5 },
        { light: ['pons', 'medulla'], tone: 'pons', in: 'two' },
      ],
    });
    expect(play.stateAt(1).tones.get('somatosensory-cortex')).toBe('parietal-lobe');
    expect(play.stateAt(4).tones.get('somatosensory-cortex')).toBe('somatosensory-cortex');
    expect(play.stateAt(8).tones.get('medulla')).toBe('pons');
    // A colour may only change while the light is out.
    expect(() => small({ cues: [{ light: 'parietal-lobe', in: 'one' }, { light: 'somatosensory-cortex', in: 'one', from: 0.5 }] })).toThrow('two colours');
  });

  it('lights only the surface of a dense layer, and all of a mesh in clear glass', () => {
    const play = small({
      cues: [{ light: 'parietal-lobe', in: 'one' }, { light: 'parietal-lobe', in: 'two' }],
      steps: { one: { ...VIEW, layers: { cortex: 'dense' } }, two: VIEW },
    });
    expect(play.stateAt(3).surface.get('parietal-lobe')).toBe(true);
    expect(play.stateAt(9).surface.get('parietal-lobe')).toBe(false);
    const spot = small({ cues: [{ dim: 'spot:wernicke', side: 'left', in: 'one' }], steps: { one: { ...VIEW, layers: { cortex: 'dense' } }, two: VIEW } });
    expect(spot.stateAt(3).surface.get('temporal-lobe')).toBe(true);
    expect(small({ cues: [{ light: 'cerebellum', surface: true, in: 'one' }] }).stateAt(3).surface.get('cerebellum')).toBe(true);
  });

  it('lets a part go dark, on one side or at one place, and slowly', () => {
    const play = small({
      cues: [
        { light: 'motor-cortex', in: 'one', until: 'two' },
        { dim: ['motor-cortex', 'spot:substantia-nigra'], side: 'left', in: 'one', from: 0.5, until: 'two', fade: 3 },
      ],
    });
    const { dim, dimSpots, lit } = play.stateAt(9);
    expect(dim.get('motor-cortex')![0]).toBeGreaterThan(0.85);
    expect(dim.get('motor-cortex')![1]).toBe(0);
    expect(lit.get('motor-cortex')![1]).toBeGreaterThan(0.85);
    expect(dimSpots.get('substantia-nigra:left')).toBeGreaterThan(0.85);
    expect(play.spots.map(({ ref }) => ref)).toEqual(['substantia-nigra:left']);
    const later = play.stateAt(4.5).dim.get('motor-cortex')![0];
    expect(later).toBeGreaterThan(0.1);
    expect(later).toBeLessThan(0.9);
    expect(small({ cues: [{ dim: 'parietal-lobe', surface: true, in: 'one' }] }).stateAt(3).surface.get('parietal-lobe')).toBe(true);
    expect(() => small({ cues: [{ dim: 'spinal-cord', in: 'one' }] })).toThrow('spinal cord');
  });

  it('sends signals at an even speed that leave before their line goes', () => {
    const play = small({ paths: { way: { through: ['thalamus:left', 'visual:left'] } }, cues: [{ path: 'way', in: 'one', signals: { after: 0.5, every: 1.2, speed: 1 } }] });
    const headAt = (time: number) => play.stateAt(time).lines[0]!.heads[0]!.at;
    expect(headAt(1.5) - headAt(1.2)).toBeCloseTo(0.3, 5);
    expect(play.stateAt(6 - 0.05).lines[0]!.heads.every(({ strength }) => strength === 0)).toBe(true);
    expect(() => small({ paths: { way: { through: ['thalamus:left', 'visual:left'] } }, cues: [{ path: 'way', in: 'one', to: 0.2, signals: {} }] })).toThrow('No signal');
  });

  it('gives the same state for a moment, wherever the visitor came from', () => {
    const play = playStory(BRAIN_STORIES[0]!.scene, BRAIN_STORIES[0]!.story);
    const read = (time: number) => JSON.stringify(play.stateAt(time), (_, value: unknown) => (value instanceof Map ? [...value] : value));
    const first = read(20);
    read(3);
    read(44);
    expect(read(20)).toBe(first);
  });

  it('refuses places that do not exist or lack a side', () => {
    expect(() => resolvePoint({}, 'nowhere:left')).toThrow('Unknown');
    expect(() => resolvePoint({}, 'thalamus')).toThrow('add :left or :right');
    expect(() => resolvePoint({}, 'chiasm:left')).toThrow('no sides');
    expect(resolvePoint({}, 'thalamus:right').at[0]).toBe(-POINTS.thalamus.at[0]);
  });
});

describe('a course', () => {
  it('passes through its places and is measured evenly', () => {
    const course = createCourse([[0, 0, 0], [1, 1, 0], [2, 0, 0]]);
    expect(placeOn(course, course.length / 2)[1]).toBeCloseTo(1, 1);
    const gaps = course.places.slice(1).map((place, index) => Math.hypot(...place.map((value, axis) => value - course.places[index]![axis]!)));
    expect(Math.max(...gaps) / Math.min(...gaps)).toBeLessThan(1.05);
    expect(gaps).toHaveLength(SAMPLES - 1);
  });
});

describe('the glass', () => {
  it('still finds every line of the shader that it changes', () => {
    const light = createTissueLight();
    for (const { material } of [createLayerGlass(light, PARTS.length), createLitGlass(light), createCordGlass(light, -0.9, -1.5)]) {
      const { vertexShader, fragmentShader } = ShaderLib.standard;
      const shader = { uniforms: {}, vertexShader, fragmentShader } as unknown as WebGLProgramParametersWithUniforms;
      expect(() => material.onBeforeCompile(shader, null as unknown as WebGLRenderer)).not.toThrow();
    }
  });
});

describe('the lesson model', () => {
  it('has every mesh, and stays within the budget of triangles', () => {
    for (const { parts } of Object.values(shapes)) expect([...parts.keys()].sort()).toEqual([...PARTS].sort());
    expect(shapes.full.triangles).toBeLessThan(190_000);
    // Raised from 115,000 to 150,000 after deduplicating surface-lit glass passes in BrainStage/brainGlass
    // so the phone model can keep smooth cortical and cerebellar folds close to desktop quality.
    expect(shapes.light.triangles).toBeLessThan(150_000);
  });

  it('has the shared places on or in the region that they name, on both sides', () => {
    const wrong: string[] = [];
    for (const [name, { at, region }] of Object.entries<BrainPoint>(POINTS)) {
      if (!region) continue;
      for (const side of [1, -1]) {
        let nearest = Infinity;
        for (const mesh of getRegionMeshes(region)) {
          const { index, drawRange, attributes: { position } } = shapes.full.parts.get(mesh)!;
          for (let corner = drawRange.start; corner < drawRange.start + drawRange.count; corner += 1) {
            const point = index!.getX(corner);
            nearest = Math.min(nearest, Math.hypot(position!.getX(point) - at[0] * side, position!.getY(point) - at[1], position!.getZ(point) - at[2]));
          }
        }
        if (nearest > 0.1) wrong.push(`${name} (${side > 0 ? 'left' : 'right'}): ${nearest.toFixed(2)} away`);
      }
    }
    expect(wrong).toEqual([]);
  });
});

describe.each(BRAIN_STORIES.map(({ scene, story }) => [scene.id, scene, story] as const))('%s', (_, scene, story) => {
  const play: BrainPlay = playStory(scene, story);
  const duration = sceneDuration(scene);
  /** Every picture at 60 per second. */
  const frames = Array.from({ length: Math.ceil(duration * 60) + 1 }, (_unused, frame) => frame / 60);

  it('says that light and lines are illustrations', () => {
    for (const note of BRAIN_NOTES) expect(scene.simplified).toContain(note);
    expect(scene.sources).toContain(WHOLE_BRAIN_ACTIVE);
  });

  it('names only things that exist, and few enough', () => {
    expect(play.paths.length).toBeLessThanOrEqual(MOST_PATHS);
    for (const mesh of play.stateAt(0).lit.keys()) expect(['spinal-cord', ...PARTS]).toContain(mesh);
    for (const region of new Set(play.spots.map((spot) => spot.region))) expect(play.spots.filter((spot) => spot.region === region && region).length).toBeLessThanOrEqual(MOST_SPOTS);
    expect(Object.keys(story.steps)).toEqual(scene.phases.map(({ id }) => id));
    expect(Object.keys(story.labels).sort()).toEqual(Object.keys(scene.labels).sort());
  });

  it('shows at most three strong lights and four labels at once, on phones two', () => {
    for (const time of frames.filter((_unused, index) => index % 10 === 0)) {
      const { lit } = play.stateAt(time);
      const strong = new Set([...lit].filter(([, halves]) => Math.max(...halves) >= 0.6).map(([mesh]) => (isRegionId(mesh) ? mesh : 'other')));
      // The brainstem is three regions but one thing, and so is a lobe with the areas inside it.
      const things = new Set([...strong].map((id) => (['midbrain', 'pons', 'medulla'].includes(id) ? 'brainstem' : ['prefrontal-cortex', 'motor-cortex'].includes(id) ? 'frontal-lobe' : id === 'somatosensory-cortex' ? 'parietal-lobe' : id)));
      expect(things.size, `lights at ${time}`).toBeLessThanOrEqual(3);
      for (const compact of [false, true]) {
        const labels = play.labels.filter(({ id }) => play.labelAt(id, time, compact) > 0.5);
        expect(labels.length, `labels at ${time}`).toBeLessThanOrEqual(compact ? 2 : 4);
      }
    }
  });

  it('waits until the text could be noticed, and goes on for most of each step', () => {
    for (const { id } of scene.phases) {
      const { start, end } = phaseRange(scene, id);
      const { first, last } = play.eventsOf(id);
      expect(first - start, id).toBeGreaterThanOrEqual(1.2);
      expect(first - start, id).toBeLessThanOrEqual(2.6);
      expect(end - last, id).toBeLessThanOrEqual(2);
    }
  });

  it('changes nothing with a jump, in value or in speed', () => {
    /** Returns everything that is drawn at a moment, by name. */
    const read = (time: number) => {
      const { layers, network, cord, lit, dim, dimSpots, spots, spotlight, lines } = play.stateAt(time);
      const values: Record<string, number> = { network, cord, spotlight, inset: play.insetAt(time) };
      for (const [name, { opacity, density }] of Object.entries(layers)) Object.assign(values, { [`${name} opacity`]: opacity, [`${name} density`]: density });
      for (const [mesh, [left, right]] of lit) Object.assign(values, { [`${mesh} left`]: left, [`${mesh} right`]: right });
      for (const [mesh, [left, right]] of dim) Object.assign(values, { [`${mesh} dark left`]: left, [`${mesh} dark right`]: right });
      for (const [ref, level] of dimSpots) values[`${ref} dark`] = level;
      for (const [ref, level] of spots) values[ref] = level;
      lines.forEach(({ level }, index) => (values[play.paths[index]!.id] = level));
      for (const { id } of play.labels) values[`label ${id}`] = play.labelAt(id, time, false);
      return values;
    };
    let [before, speed] = [read(0), {} as Record<string, number>];
    const wrong = new Set<string>();
    for (const time of frames.slice(1)) {
      const now = read(time);
      const step: Record<string, number> = {};
      for (const [name, value] of Object.entries(now)) {
        step[name] = value - before[name]!;
        if (Math.abs(step[name]) > 0.07) wrong.add(`${name} jumps at ${time.toFixed(2)} s`);
        if (Math.abs(step[name] - (speed[name] ?? 0)) > 0.012) wrong.add(`${name} jerks at ${time.toFixed(2)} s`);
      }
      [before, speed] = [now, step];
    }
    expect([...wrong]).toEqual([]);
  });

  it('changes the way a part is drawn only while the part is dark', () => {
    const before = new Map<string, { surface: boolean; light: number }>();
    for (let time = 0; time <= play.duration; time += 1 / 60) {
      const { lit, dim, spots, dimSpots, surface } = play.stateAt(time);
      for (const [mesh, now] of surface) {
        const places = play.spots.filter(({ region }) => region && getRegionMeshes(region)[0] === mesh).map(({ ref }) => Math.max(spots.get(ref)!, dimSpots.get(ref) ?? 0));
        const light = Math.max(0, ...(lit.get(mesh) ?? []), ...(dim.get(mesh) ?? []), ...places);
        const last = before.get(mesh);
        if (last && last.surface !== now) expect(Math.min(last.light, light), `${mesh} at ${time.toFixed(2)} s`).toBeLessThan(0.01);
        before.set(mesh, { surface: now, light });
      }
    }
  });

  it('lets signals only move forward, and changes their place only while they are dark', () => {
    let before = play.stateAt(0).lines.map(({ heads }) => heads.map((head) => ({ ...head })));
    for (const time of frames.slice(1)) {
      const now = play.stateAt(time).lines.map(({ heads }) => heads.map((head) => ({ ...head })));
      now.forEach((heads, line) =>
        heads.forEach(({ at, strength }, slot) => {
          const last = before[line]![slot]!;
          if (Math.max(strength, last.strength) < 0.02) return;
          const moved = at - last.at;
          expect(moved, `${play.paths[line]!.id} at ${time.toFixed(2)}`).toBeGreaterThan(0);
          expect(moved).toBeLessThan(0.05);
          expect(Math.abs(strength - last.strength)).toBeLessThan(0.35);
        }),
      );
      before = now;
    }
  });

  it('lets the camera fly without a jump in place or speed', () => {
    for (const compact of [false, true]) {
      const values = frames.map((time) => {
        const { look, azimuth, elevation, distance, aside = 0 } = play.cameraAt(time, compact ? 1.25 : 2, compact);
        return [...look, azimuth * 10, elevation * 10, distance, aside * 10];
      });
      const steps = values.slice(1).map((now, index) => now.map((value, axis) => value - values[index]![axis]!));
      expect(Math.max(...steps.flat().map(Math.abs))).toBeLessThan(0.25);
      expect(Math.max(...steps.slice(1).flatMap((step, index) => step.map((value, axis) => Math.abs(value - steps[index]![axis]!))))).toBeLessThan(0.02);
    }
  });

  it.each([['wide', false, 960, 480], ['compact', true, 390, 312], ['very small', true, 320, 250], ['sideways', true, 400, 320]] as const)(
    'ends its labels on what they name in the %s picture',
    (_size, compact, width, height) => {
      const camera = createCamera();
      const wrong = new Set<string>();
      let seen = 0;
      for (let step = 0; step <= 90; step += 1) {
        const time = (duration * step) / 90;
        placeCamera(camera, play.cameraAt(time, width / height, compact), width / height);
        for (const { id, at } of play.labels) {
          if (play.labelAt(id, time, compact) < 0.2) continue;
          seen += 1;
          const { x, y } = project([at[0] * SCALE, at[1] * SCALE, at[2] * SCALE], camera, { width, height });
          if (x < 6 || y < 6 || x > width - 6 || y > height - 6) wrong.add(`${id} is outside at ${time.toFixed(1)} s`);
          const ray = new Raycaster();
          ray.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
          const problem = problemWith(shapes[compact ? 'light' : 'full'], story, play, id, time, ray);
          if (problem) wrong.add(problem);
        }
      }
      expect([...wrong]).toEqual([]);
      expect(seen).toBeGreaterThan(30);
    },
    60_000,
  );
});
