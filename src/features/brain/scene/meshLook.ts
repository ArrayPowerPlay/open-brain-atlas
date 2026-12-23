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
  /** A region chosen by mistake: lightly marked, and shown together with the highlighted ones. */
  missed?: RegionId | null;
  /** Mute everything that is not highlighted, and turn what covers a highlighted region to glass. */
  dimOthers: boolean;
  palette: Palette;
  /** The "glowing brain": everything that is not highlighted is glass, with room for signals inside. Undefined where it is never used. */
  glowing?: boolean;
}

/** The look of one mesh. */
export interface MeshLook {
  visible: boolean;
  /** False makes the mesh clear glass: it shows what is behind it, and the pointer reaches through. */
  solid: boolean;
  /** True draws a mesh as glowing glass although the pointer meets it like a solid one. */
  glassy: boolean;
  /** True replaces the region colour with a neutral tissue colour. */
  muted: boolean;
  /** True replaces the region colour with the accent colour that all regions share. */
  accented: boolean;
  /** True makes the neutral tissue colour a little darker, to tell regions from the white matter around them. */
  shaded: boolean;
  lit: 'none' | 'hovered' | 'selected';
  /** True tints the mesh with the colour of wrong answers. Add a sign to the page: colour alone is not enough. */
  missed: boolean;
  /** Glass meshes of tier 1 lie inside those of tier 0, so they are drawn first. */
  tier: 0 | 1;
  /** True when other parts of the brain lie in front of a highlighted region, whatever side it is seen from. */
  inside: boolean;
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

/** Returns the layer that a mesh belongs to. */
export function layerOfMesh(mesh: string): Layer {
  return MESHES.get(mesh)?.layer ?? 'cortex';
}

/** For each cover: which layers turn to glass and which disappear. Layers not listed stay solid. */
const UNCOVER: Readonly<Record<Cover, { glass: readonly Layer[]; hidden: readonly Layer[] }>> = {
  surface: { glass: [], hidden: [] },
  inside: { glass: ['cortex', 'deep', 'brainstem-cerebellum'], hidden: ['white-matter'] },
};

/** Tells whether the white matter is now on the outside. */
const isWhiteMatterOutside = (visibleLayers: readonly Layer[]) =>
  visibleLayers.includes('white-matter') && !visibleLayers.includes('cortex');

/**
 * Tells whether a mesh lies inside the white matter that is now on the outside. Without the cortex a few deep regions
 * would stick out of it as coloured lumps. The corpus callosum is white matter itself, so it stays.
 */
function isBuried(mesh: string, layer: Layer, visibleLayers: readonly Layer[]): boolean {
  return isWhiteMatterOutside(visibleLayers) && layer === 'deep' && mesh !== 'corpus-callosum';
}

/** Returns what has to move out of the way of one region. */
const uncoverOf = (id: RegionId) => UNCOVER[REGION_VIEWS[id].cover];

/**
 * Returns the look of one mesh. A highlighted or missed region is always visible, even on a layer that was peeled off.
 * Of the two, the highlighted one matters more: a missed one in front of it becomes glass. An outer region in front of
 * a deep missed one becomes glass as well, but keeps its colour.
 */
export function getMeshLook(mesh: string, view: SceneView): MeshLook {
  const layer = layerOfMesh(mesh);
  const { visibleLayers, kept = [], highlighted, hovered, missed = null, dimOthers, palette, glowing = false } = view;
  const isNeutral = palette === 'neutral';
  const isHighlighted = highlighted.some((id) => getRegionMeshes(id).includes(mesh));
  const isKept = kept.some((id) => getRegionMeshes(id).includes(mesh));
  const isHovered = hovered !== null && getRegionMeshes(hovered).includes(mesh);
  const isMissed = !isHighlighted && missed !== null && getRegionMeshes(missed).includes(mesh);
  const forHighlighted = dimOthers ? highlighted.map(uncoverOf) : [];
  const forMissed = dimOthers && missed !== null ? [uncoverOf(missed)] : [];
  const uncover = [...forHighlighted, ...forMissed];
  const isGlassFor = (covers: typeof uncover) => covers.some(({ glass }) => glass.includes(layer));
  let solid = !isGlassFor(uncover);
  if (isHighlighted) solid = isGlassFor(forHighlighted) || layer !== 'cortex' || !isGlassFor(forMissed);
  else if (isMissed) solid = !isGlassFor(forHighlighted);
  const othersAreGlass = glowing || (dimOthers && highlighted.length > 0);
  const glassy = solid && othersAreGlass && !isHighlighted && !isMissed;
  const isPeeledOff = !visibleLayers.includes(layer) || (isBuried(mesh, layer, visibleLayers) && !glassy);
  // White matter behind glass cortex would only cloud it. Deep structures shine through where the glass is clear, which
  // it is in the glowing mode; elsewhere drawing them would be wasted.
  const isClouding =
    glassy && visibleLayers.includes('cortex') && (layer === 'white-matter' || (layer === 'deep' && !glowing));
  const cortexOpened = !visibleLayers.includes('cortex') || othersAreGlass || uncover.some(({ glass }) => glass.includes('cortex'));

  return {
    visible: isHighlighted || isMissed || isKept || (!isPeeledOff && !isClouding && !uncover.some(({ hidden }) => hidden.includes(layer))),
    solid,
    glassy,
    muted: !isHighlighted && (isNeutral || (dimOthers && highlighted.length > 0)),
    accented: isNeutral,
    shaded: isNeutral && regionOfMesh(mesh) !== null && isWhiteMatterOutside(visibleLayers),
    lit: isHighlighted ? 'selected' : isHovered ? 'hovered' : 'none',
    missed: isMissed,
    tier: layer === 'deep' || (isMissed && REGION_VIEWS[missed].cover !== 'surface') ? 1 : 0,
    inside: isHighlighted && isGlassFor(forHighlighted),
    doubleSided: layer === 'cortex' && (isHighlighted || isMissed || isKept) && cortexOpened,
  };
}
