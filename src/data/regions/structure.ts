/**
 * Structure of the clickable brain regions: ids, parents, peel layer and the model meshes they own.
 * Display names and descriptions live elsewhere. Mesh names match the nodes in `public/models/brain.glb`,
 * which is built by `scripts/model`.
 *
 * Meshes never overlap: each one belongs to exactly one region. A parent region is its own mesh (the part of the
 * lobe not covered by a child) plus the meshes of its children.
 */

/** Peel order of the layer slider, from the outside in. */
export const LAYERS = ['cortex', 'white-matter', 'deep', 'brainstem-cerebellum'] as const;

/** One step of the layer slider. */
export type Layer = (typeof LAYERS)[number];

/** One clickable region. */
export interface RegionStructure {
  /** Stable kebab-case id, used in URLs. */
  readonly id: string;
  /** Id of the region that contains this one, or null at the top level. */
  readonly parent: string | null;
  readonly layer: Layer;
  /** Meshes owned by this region alone, without those of its children. */
  readonly meshes: readonly string[];
  /** True when the region exists in both the left and the right half of the brain. */
  readonly paired: boolean;
}

/** A mesh that is drawn for context but is not a clickable region. */
export interface ContextMesh {
  readonly id: string;
  readonly layer: Layer;
}

export const REGION_STRUCTURE = [
  { id: 'frontal-lobe', parent: null, layer: 'cortex', meshes: ['frontal-lobe'], paired: true },
  { id: 'prefrontal-cortex', parent: 'frontal-lobe', layer: 'cortex', meshes: ['prefrontal-cortex'], paired: true },
  { id: 'motor-cortex', parent: 'frontal-lobe', layer: 'cortex', meshes: ['motor-cortex'], paired: true },
  { id: 'parietal-lobe', parent: null, layer: 'cortex', meshes: ['parietal-lobe'], paired: true },
  { id: 'somatosensory-cortex', parent: 'parietal-lobe', layer: 'cortex', meshes: ['somatosensory-cortex'], paired: true },
  { id: 'temporal-lobe', parent: null, layer: 'cortex', meshes: ['temporal-lobe'], paired: true },
  { id: 'occipital-lobe', parent: null, layer: 'cortex', meshes: ['occipital-lobe'], paired: true },
  { id: 'insula', parent: null, layer: 'cortex', meshes: ['insula'], paired: true },
  { id: 'cingulate-cortex', parent: null, layer: 'cortex', meshes: ['cingulate-cortex'], paired: true },
  { id: 'corpus-callosum', parent: null, layer: 'deep', meshes: ['corpus-callosum'], paired: false },
  { id: 'thalamus', parent: null, layer: 'deep', meshes: ['thalamus'], paired: true },
  { id: 'hypothalamus', parent: null, layer: 'deep', meshes: ['hypothalamus'], paired: true },
  { id: 'hippocampus', parent: null, layer: 'deep', meshes: ['hippocampus'], paired: true },
  { id: 'amygdala', parent: null, layer: 'deep', meshes: ['amygdala'], paired: true },
  { id: 'basal-ganglia', parent: null, layer: 'deep', meshes: ['basal-ganglia'], paired: true },
  { id: 'ventricles', parent: null, layer: 'deep', meshes: ['ventricles'], paired: false },
  { id: 'cerebellum', parent: null, layer: 'brainstem-cerebellum', meshes: ['cerebellum'], paired: false },
  { id: 'midbrain', parent: null, layer: 'brainstem-cerebellum', meshes: ['midbrain'], paired: false },
  { id: 'pons', parent: null, layer: 'brainstem-cerebellum', meshes: ['pons'], paired: false },
  { id: 'medulla', parent: null, layer: 'brainstem-cerebellum', meshes: ['medulla'], paired: false },
] as const satisfies readonly RegionStructure[];

/** Id of any clickable region. */
export type RegionId = (typeof REGION_STRUCTURE)[number]['id'];

/** Meshes shown for context only; clicks should pass through them. */
export const CONTEXT_MESHES = [{ id: 'white-matter', layer: 'white-matter' }] as const satisfies readonly ContextMesh[];

/** Returns every mesh of a region, including the meshes of its child regions. */
export function getRegionMeshes(id: RegionId): string[] {
  const regions: readonly RegionStructure[] = REGION_STRUCTURE;
  return regions.filter((region) => region.id === id || region.parent === id).flatMap((region) => region.meshes);
}
