/**
 * Tests for what the model draws while a view changes. Which of two overlapping meshes is drawn first cannot change
 * gradually, so it must change only while nobody can see it.
 */
import { BoxGeometry, DoubleSide, FrontSide, Group, Mesh, type Material, type Object3D } from 'three';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { LAYERS } from '../../../data/regions/index.ts';
import { BrainModel } from './brainModel.ts';
import { MESH_IDS, type SceneView } from './meshLook.ts';

vi.mock('../../../styles/tokens.ts', () => ({ readToken: () => '#808080' }));

const WHOLE: SceneView = { visibleLayers: LAYERS, highlighted: [], hovered: null, dimOthers: true, palette: 'regions' };
const HIPPOCAMPUS: SceneView = { ...WHOLE, highlighted: ['hippocampus'] };
const CEREBELLUM: SceneView = { ...WHOLE, highlighted: ['cerebellum'] };

const source = new Group();

beforeAll(() => {
  for (const id of MESH_IDS) {
    const mesh = new Mesh(new BoxGeometry());
    mesh.name = id;
    source.add(mesh);
  }
});

/** Returns the mesh of one part of the model. */
function meshOf(model: BrainModel, id: string): Object3D {
  const mesh = model.group.getObjectByName(id);
  if (!mesh) throw new Error(`No mesh ${id}`);
  return mesh;
}

/** Lets the model finish its change, and calls `look` after every frame. */
function play(model: BrainModel, look: () => void) {
  for (let frame = 0; frame < 300 && model.tick(1 / 60); frame += 1) look();
}

describe('drawing order', () => {
  it('draws a chosen region before the glass around it from the first frame to the last', () => {
    const model = new BrainModel(source, CEREBELLUM);
    play(model, () => undefined);
    model.setView(HIPPOCAMPUS);
    const chosen = meshOf(model, 'hippocampus');
    const around = meshOf(model, 'thalamus');
    const early: boolean[] = [];
    // The glass writes its depth just before its colour, so there must be room for that as well.
    play(model, () => early.push(chosen.renderOrder < around.renderOrder - 1));
    expect(early.length).toBeGreaterThan(20);
    expect(early).not.toContain(false);
    expect(chosen.renderOrder).toBe(0);
  });

  it('keeps the region that was chosen before in its place until it has become glass', () => {
    const model = new BrainModel(source, CEREBELLUM);
    play(model, () => undefined);
    const before = meshOf(model, 'cerebellum');
    const glass = meshOf(model, 'pons');
    model.setView(HIPPOCAMPUS);
    const orders: number[] = [];
    play(model, () => orders.push(before.renderOrder));
    expect(orders.slice(0, 20).every((order) => order < 1)).toBe(true);
    expect(before.renderOrder).toBe(glass.renderOrder);
  });

  it('shows the inner side of a region that was chosen before until it has become glass', () => {
    const model = new BrainModel(source, { ...WHOLE, highlighted: ['motor-cortex'] });
    play(model, () => undefined);
    const before = meshOf(model, 'motor-cortex') as Mesh<BoxGeometry, Material>;
    expect(before.material.side).toBe(DoubleSide);
    model.setView(CEREBELLUM);
    const sides: number[] = [];
    play(model, () => sides.push(before.material.side));
    expect(sides.slice(0, 20).every((side) => side === DoubleSide)).toBe(true);
    expect(before.material.side).toBe(FrontSide);
  });

  it('never lets a layer that fades away hide what stays', () => {
    const model = new BrainModel(source, WHOLE);
    model.setView({ ...WHOLE, visibleLayers: LAYERS.slice(2) });
    model.tick(1 / 60);
    const fading = meshOf(model, 'white-matter').renderOrder;
    for (const id of ['cerebellum', 'thalamus']) expect(meshOf(model, id).renderOrder).toBeLessThan(fading - 1);
  });
});

describe('the first picture', () => {
  it.each([
    ['a chosen region', HIPPOCAMPUS],
    ['the glowing brain', { ...WHOLE, glowing: true }],
    ['a chosen region in the glowing brain', { ...HIPPOCAMPUS, glowing: true }],
  ])('is finished at once with %s: nothing fades in that nobody saw change', (_, view) => {
    const model = new BrainModel(source, view);
    model.setQuality({ sheen: false, signals: 0.35 });
    expect(model.tick(1 / 60)).toBe(false);
  });

  it('is followed by gradual changes', () => {
    const model = new BrainModel(source, WHOLE);
    model.tick(1 / 60);
    model.setView(HIPPOCAMPUS);
    let frames = 0;
    play(model, () => (frames += 1));
    expect(frames).toBeGreaterThan(20);
  });
});

describe('getting ready for later', () => {
  /** Prepares a model and tells whether it made the signals. */
  function prepared(view: SceneView) {
    const model = new BrainModel(source, view);
    const before = model.group.children.length;
    const compile = vi.fn();
    model.prepareLooks(compile);
    expect(compile).toHaveBeenCalledOnce();
    return model.group.children.length > before;
  }

  it('makes the signals only where the glowing mode can be turned on', () => {
    expect(prepared(WHOLE)).toBe(false);
    expect(prepared({ ...WHOLE, glowing: false })).toBe(true);
  });
});

describe('glowing from the start', () => {
  it('never draws a solid part first, so the page does not flash in the colours of the regions', () => {
    const model = new BrainModel(source, { ...WHOLE, glowing: true });
    const solid = new BrainModel(source, WHOLE);
    /** Tells for every visible part whether it is drawn as solid tissue. */
    const solidParts = (shown: BrainModel) =>
      MESH_IDS.map((id) => meshOf(shown, id) as Mesh<BoxGeometry, Material>)
        .filter(({ visible }) => visible)
        .map(({ material }) => !material.transparent);
    expect(solidParts(solid)).toContain(true);
    expect(solidParts(model)).not.toContain(true);
    play(model, () => expect(solidParts(model)).not.toContain(true));
    expect(model.hasSignals).toBe(true);
  });
});
