/**
 * Tests for how each mesh should look: what is shown, muted, turned to glass or lit up.
 */
import { describe, expect, it } from 'vitest';
import { LAYERS, REGIONS, getRegionMeshes, type RegionId } from '../../../data/regions/index.ts';
import { getMeshLook, MESH_IDS, regionOfMesh, type SceneView } from './meshLook.ts';

/** Builds a view of the whole brain with a few changes. */
const view = (changes: Partial<SceneView> = {}): SceneView => ({
  visibleLayers: LAYERS,
  highlighted: [],
  hovered: null,
  dimOthers: true,
  palette: 'regions',
  ...changes,
});

describe('regionOfMesh', () => {
  it('returns the owner of a mesh, and null for meshes shown only for context', () => {
    expect(regionOfMesh('motor-cortex')).toBe('motor-cortex');
    expect(regionOfMesh('white-matter')).toBeNull();
  });
});

describe('getMeshLook', () => {
  it('shows every mesh solid and in full colour at first', () => {
    expect(MESH_IDS).toHaveLength(21);
    for (const mesh of MESH_IDS) {
      expect(getMeshLook(mesh, view())).toMatchObject({ visible: true, solid: true, muted: false, lit: 'none' });
    }
  });

  it('hides the layers that were peeled off', () => {
    const peeled = view({ visibleLayers: LAYERS.slice(2) });
    expect(getMeshLook('frontal-lobe', peeled).visible).toBe(false);
    expect(getMeshLook('white-matter', peeled).visible).toBe(false);
    expect(getMeshLook('thalamus', peeled).visible).toBe(true);
  });

  it('lights up a lobe together with its parts, and mutes the rest without hiding it', () => {
    const lobe = view({ highlighted: ['frontal-lobe'] });
    for (const mesh of getRegionMeshes('frontal-lobe')) {
      expect(getMeshLook(mesh, lobe)).toMatchObject({ solid: true, muted: false, lit: 'selected' });
    }
    expect(getMeshLook('temporal-lobe', lobe)).toMatchObject({ visible: true, solid: true, muted: true, lit: 'none' });
  });

  it('highlights only the part when a part is chosen', () => {
    const part = view({ highlighted: ['motor-cortex'] });
    expect(getMeshLook('motor-cortex', part).lit).toBe('selected');
    expect(getMeshLook('frontal-lobe', part).muted).toBe(true);
  });

  it.each(REGIONS.map((region) => region.id))('leaves nothing opaque in front of %s when it lies inside', (id: RegionId) => {
    const chosen = view({ highlighted: [id] });
    expect(getMeshLook(id, chosen)).toMatchObject({ visible: true, solid: true, muted: false });
    const isDeep = ['insula', 'cingulate-cortex', 'midbrain', 'pons'].includes(id) || getMeshLook(id, chosen).tier === 1;
    if (!isDeep) return;
    expect(getMeshLook('temporal-lobe', chosen)).toMatchObject({ visible: true, solid: false });
    expect(getMeshLook('white-matter', chosen).visible).toBe(false);
  });

  it('draws both sides of a cortical sheet only when its neighbours no longer cover its back', () => {
    expect(getMeshLook('frontal-lobe', view()).doubleSided).toBe(false);
    expect(getMeshLook('frontal-lobe', view({ highlighted: ['frontal-lobe'] })).doubleSided).toBe(false);
    expect(getMeshLook('insula', view({ highlighted: ['insula'] })).doubleSided).toBe(true);
  });

  it('shows a highlighted region even when its layer was peeled off', () => {
    const peeled = view({ visibleLayers: ['brainstem-cerebellum'], highlighted: ['insula'] });
    expect(getMeshLook('insula', peeled).visible).toBe(true);
    expect(getMeshLook('temporal-lobe', peeled).visible).toBe(false);
  });

  it('keeps chosen regions when their layer is peeled off, without lighting them up', () => {
    const peeled = view({ visibleLayers: LAYERS.slice(1), kept: ['insula'] });
    expect(getMeshLook('insula', peeled)).toMatchObject({ visible: true, solid: true, lit: 'none', doubleSided: true });
    expect(getMeshLook('temporal-lobe', peeled).visible).toBe(false);
  });

  it('lights up the hovered region with its parts, but less than a selected one', () => {
    const hovered = view({ hovered: 'parietal-lobe' });
    expect(getMeshLook('somatosensory-cortex', hovered).lit).toBe('hovered');
    expect(getMeshLook('occipital-lobe', hovered).lit).toBe('none');
    const both = view({ highlighted: ['parietal-lobe'], hovered: 'parietal-lobe' });
    expect(getMeshLook('parietal-lobe', both).lit).toBe('selected');
  });

  it('gives no region away by its colour in the neutral palette', () => {
    for (const mesh of MESH_IDS) {
      expect(getMeshLook(mesh, view({ palette: 'neutral' }))).toMatchObject({ visible: true, solid: true, muted: true, accented: true });
    }
    const asked = view({ palette: 'neutral', highlighted: ['parietal-lobe'] });
    for (const mesh of getRegionMeshes('parietal-lobe')) {
      expect(getMeshLook(mesh, asked)).toMatchObject({ muted: false, accented: true, lit: 'selected' });
    }
    expect(getMeshLook('parietal-lobe', view({ highlighted: ['parietal-lobe'] })).accented).toBe(false);
  });

  it('keeps the other regions as they are when dimming is off', () => {
    const plain = view({ highlighted: ['hippocampus'], dimOthers: false });
    expect(getMeshLook('temporal-lobe', plain)).toMatchObject({ solid: true, muted: false });
  });
});
