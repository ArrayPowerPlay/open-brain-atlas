/**
 * Decides how every mesh of the model should look for a given state of the page. Pure rules, no Three.js:
 * brainModel.ts turns the result into materials and fades from one look to the next.
 */
import {
  CONTEXT_MESHES,
  getRegionMeshes,
  REGIONS,
  type Layer,
  type RegionId,
} from '../../../data/regions/index.ts';
import { REGION_VIEWS, type Cover } from './regionViews.ts';

/**
 * How regions are coloured. `regions` gives each its own colour. `neutral` gives nothing away: every region has the
 * same tissue colour, and hovered and highlighted ones the same accent colour.
 */
export type Palette = 'regions' | 'neutral';

/** What the visitor sees, as far as the model is concerned. */
export interface SceneView {
  visibleLayers: readonly Layer[];
  /** Regions that stay although their layer was peeled off. Unlike highlighted ones they look like the rest. */
  kept?: readonly RegionId[];
  /** Regions to emphasise. Their child regions are included. */
  highlighted: readonly RegionId[];
  hovered: RegionId | null;
  /** Mute everything that is not highlighted, and turn what covers a highlighted region to glass. */
  dimOthers: boolean;
  palette: Palette;
}

/** The look of one mesh. */
export interface MeshLook {
  visible: boolean;
  /** False draws the mesh as clear glass that shows what is behind it. */
  solid: boolean;
  /** True replaces the region colour with a neutral tissue colour. */
  muted: boolean;
  /** True replaces the region colour with the accent colour that all regions share. */
  accented: boolean;
  lit: 'none' | 'hovered' | 'selected';
  /** Glass meshes of tier 1 lie inside those of tier 0, so they are drawn first. */
  tier: 0 | 1;
  /** Cortical meshes are open sheets; their back must be drawn when it can be seen. */
  doubleSided: boolean;
}

/** Owner region and layer of every mesh in the model. */
const MESHES = new Map<string, { region: RegionId | null; layer: Layer }>([
  ...REGIONS.flatMap(({ id, layer, meshes }) => meshes.map((mesh) => [mesh, { region: id, layer }] as const)),
  ...CONTEXT_MESHES.map(({ id, layer }) => [id, { region: null, layer }] as const),
]);

/** Name of every mesh in the model. */
export const MESH_IDS: readonly string[] = [...MESHES.keys()];

/** Returns the region that a mesh belongs to, or null when the mesh is only shown for context. */
export function regionOfMesh(mesh: string): RegionId | null {
  return MESHES.get(mesh)?.region ?? null;
}

/** For each cover: which layers turn to glass and which disappear. Layers not listed stay solid. */
const UNCOVER: Readonly<Record<Cover, { glass: readonly Layer[]; hidden: readonly Layer[] }>> = {
  surface: { glass: [], hidden: [] },
  inside: { glass: ['cortex', 'deep', 'brainstem-cerebellum'], hidden: ['white-matter'] },
  stem: { glass: ['cortex', 'deep'], hidden: ['white-matter'] },
};

/** Returns the look of one mesh. A highlighted region is always visible, even on a layer that was peeled off. */
export function getMeshLook(mesh: string, view: SceneView): MeshLook {
  const { layer } = MESHES.get(mesh) ?? { layer: 'cortex' as const };
  const { visibleLayers, kept = [], highlighted, hovered, dimOthers, palette } = view;
  const isNeutral = palette === 'neutral';
  const isHighlighted = highlighted.some((id) => getRegionMeshes(id).includes(mesh));
  const isKept = kept.some((id) => getRegionMeshes(id).includes(mesh));
  const isHovered = hovered !== null && getRegionMeshes(hovered).includes(mesh);
  const uncover = dimOthers ? highlighted.map((id) => UNCOVER[REGION_VIEWS[id].cover]) : [];
  const cortexOpened = !visibleLayers.includes('cortex') || uncover.some(({ glass }) => glass.includes('cortex'));

  return {
    visible: isHighlighted || isKept || (visibleLayers.includes(layer) && !uncover.some(({ hidden }) => hidden.includes(layer))),
    solid: isHighlighted || !uncover.some(({ glass }) => glass.includes(layer)),
    muted: !isHighlighted && (isNeutral || (dimOthers && highlighted.length > 0)),
    accented: isNeutral,
    lit: isHighlighted ? 'selected' : isHovered ? 'hovered' : 'none',
    tier: layer === 'deep' ? 1 : 0,
    doubleSided: layer === 'cortex' && (isHighlighted || isKept) && cortexOpened,
  };
}
