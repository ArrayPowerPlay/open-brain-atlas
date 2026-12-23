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

  it.each(['midbrain', 'pons', 'medulla'] as const)('turns the cerebellum and the rest of the brainstem to glass around the %s', (id) => {
    const chosen = view({ highlighted: [id] });
    expect(getMeshLook('cerebellum', chosen)).toMatchObject({ visible: true, solid: false, muted: true });
    for (const other of ['midbrain', 'pons', 'medulla']) expect(getMeshLook(other, chosen).solid).toBe(other === id);
    expect(getMeshLook('cerebellum', view({ highlighted: [id, 'cerebellum'] })).solid).toBe(true);
    expect(getMeshLook('cerebellum', view({ highlighted: ['occipital-lobe'] })).solid).toBe(true);
  });

  it('shows deep regions only once the white matter around them is gone', () => {
    const whiteMatter = view({ visibleLayers: LAYERS.slice(1) });
    expect(getMeshLook('white-matter', whiteMatter).visible).toBe(true);
    expect(getMeshLook('cerebellum', whiteMatter).visible).toBe(true);
    for (const id of ['amygdala', 'hippocampus', 'hypothalamus']) expect(getMeshLook(id, whiteMatter).visible).toBe(false);
    // It is white matter itself, and closes the gap between the two halves.
    expect(getMeshLook('corpus-callosum', whiteMatter).visible).toBe(true);
    expect(getMeshLook('amygdala', view({ visibleLayers: LAYERS.slice(1), highlighted: ['amygdala'] })).visible).toBe(true);
    expect(getMeshLook('amygdala', view({ visibleLayers: LAYERS.slice(2) })).visible).toBe(true);
  });

  it('knows which highlighted regions are only seen through others', () => {
    for (const id of ['hippocampus', 'insula', 'pons'] as const) expect(getMeshLook(id, view({ highlighted: [id] })).inside).toBe(true);
    for (const id of ['motor-cortex', 'cerebellum'] as const) expect(getMeshLook(id, view({ highlighted: [id] })).inside).toBe(false);
    expect(getMeshLook('temporal-lobe', view({ highlighted: ['hippocampus'] })).inside).toBe(false);
  });

  it('draws both sides of a cortical sheet only when its neighbours no longer cover its back', () => {
    expect(getMeshLook('frontal-lobe', view()).doubleSided).toBe(false);
    // Glass around it lets the visitor see into the sheet.
    expect(getMeshLook('frontal-lobe', view({ highlighted: ['frontal-lobe'] })).doubleSided).toBe(true);
    expect(getMeshLook('frontal-lobe', view({ highlighted: ['frontal-lobe'], dimOthers: false })).doubleSided).toBe(false);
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

  it('sets every region apart from the white matter in the same way, only while that is on the outside', () => {
    const opened = view({ palette: 'neutral', visibleLayers: LAYERS.slice(1), kept: ['insula', 'cingulate-cortex'] });
    for (const mesh of MESH_IDS) expect(getMeshLook(mesh, opened).shaded).toBe(mesh !== 'white-matter');
    for (const other of [view({ palette: 'neutral' }), view({ palette: 'neutral', visibleLayers: LAYERS.slice(2) }), view({ visibleLayers: LAYERS.slice(1) })]) {
      for (const mesh of MESH_IDS) expect(getMeshLook(mesh, other).shaded).toBe(false);
    }
  });

  describe('as glowing glass', () => {
    it('turns everything around a chosen region to glass that still blocks the pointer', () => {
      const chosen = view({ highlighted: ['motor-cortex'] });
      expect(getMeshLook('motor-cortex', chosen).glassy).toBe(false);
      expect(getMeshLook('temporal-lobe', chosen)).toMatchObject({ visible: true, solid: true, glassy: true });
      expect(getMeshLook('cerebellum', chosen).glassy).toBe(true);
      // It would only cloud the glass in front of it.
      expect(getMeshLook('white-matter', chosen).visible).toBe(false);
      // Hardly seen through that glass, so not worth drawing.
      expect(getMeshLook('thalamus', chosen).visible).toBe(false);
      expect(getMeshLook('thalamus', { ...chosen, glowing: true }).visible).toBe(true);
      expect(getMeshLook('white-matter', view({ highlighted: ['cerebellum'], visibleLayers: LAYERS.slice(1) }))).toMatchObject({ visible: true, glassy: true });
    });

    it('leaves the brain solid while nothing is chosen or dimming is off', () => {
      for (const plain of [view(), view({ hovered: 'insula' }), view({ palette: 'neutral' }), view({ highlighted: ['pons'], dimOthers: false })]) {
        for (const mesh of MESH_IDS) expect(getMeshLook(mesh, plain).glassy).toBe(false);
      }
    });

    it('does so for the whole brain in the glowing mode, on every level', () => {
      for (const level of LAYERS.keys()) {
        const glowing = view({ glowing: true, visibleLayers: LAYERS.slice(level) });
        for (const mesh of MESH_IDS) {
          const look = getMeshLook(mesh, glowing);
          if (look.visible) expect(look).toMatchObject({ solid: true, glassy: true });
        }
      }
      expect(getMeshLook('temporal-lobe', view({ glowing: true, visibleLayers: LAYERS.slice(2) })).visible).toBe(false);
      expect(getMeshLook('white-matter', view({ glowing: true })).visible).toBe(false);
      expect(getMeshLook('white-matter', view({ glowing: true, visibleLayers: LAYERS.slice(1) })).visible).toBe(true);
    });

    it('keeps the chosen region solid in the glowing mode, and still tells a hovered one apart', () => {
      expect(getMeshLook('motor-cortex', view({ glowing: true, highlighted: ['motor-cortex'] }))).toMatchObject({ glassy: false, lit: 'selected' });
      expect(getMeshLook('motor-cortex', view({ glowing: true, hovered: 'motor-cortex' }))).toMatchObject({ glassy: true, lit: 'hovered' });
    });
  });

  describe('beside a region that was chosen by mistake', () => {
    it('marks the mistake lightly, and never the right region or a part of it', () => {
      const compared = view({ highlighted: ['motor-cortex'], missed: 'frontal-lobe' });
      expect(getMeshLook('frontal-lobe', compared)).toMatchObject({ visible: true, solid: true, missed: true, lit: 'none' });
      expect(getMeshLook('motor-cortex', compared)).toMatchObject({ solid: true, missed: false, lit: 'selected' });
      expect(getMeshLook('temporal-lobe', compared)).toMatchObject({ muted: true, missed: false });
    });

    it('lets the right region show through an outer one', () => {
      const compared = view({ highlighted: ['hippocampus'], missed: 'temporal-lobe' });
      expect(getMeshLook('hippocampus', compared).solid).toBe(true);
      expect(getMeshLook('temporal-lobe', compared)).toMatchObject({ visible: true, solid: false, missed: true });
    });

    it('lets a deep mistake show through the right region', () => {
      const compared = view({ highlighted: ['temporal-lobe'], missed: 'hippocampus' });
      expect(getMeshLook('hippocampus', compared)).toMatchObject({ visible: true, solid: true, missed: true });
      expect(getMeshLook('temporal-lobe', compared)).toMatchObject({ solid: false, lit: 'selected', muted: false });
      expect(getMeshLook('white-matter', compared).visible).toBe(false);
      expect(getMeshLook('thalamus', view({ highlighted: ['thalamus'], missed: 'hippocampus' })).solid).toBe(true);
    });

    it('keeps a mistake inside the brain apart from the clear shell around it', () => {
      const inside = { visible: true, solid: false, missed: true, tier: 1 };
      expect(getMeshLook('insula', view({ highlighted: ['pons'], missed: 'insula' }))).toMatchObject(inside);
      expect(getMeshLook('hypothalamus', view({ highlighted: ['thalamus'], missed: 'hypothalamus' }))).toMatchObject(inside);
      expect(getMeshLook('temporal-lobe', view({ highlighted: ['pons'], missed: 'temporal-lobe' })).tier).toBe(0);
    });
  });

  it('keeps the other regions as they are when dimming is off', () => {
    const plain = view({ highlighted: ['hippocampus'], dimOthers: false });
    expect(getMeshLook('temporal-lobe', plain)).toMatchObject({ solid: true, muted: false });
  });
});
