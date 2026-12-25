/**
 * Finds out what the line of a label ends on, for the tests: the thing that a visitor sees at that spot. Three.js, no page.
 */
import { Raycaster } from 'three';
import { getRegion, getRegionMeshes, isRegionId } from '../../../data/regions/index.ts';
import { meshesOn, PARTS, type BrainShapes } from './brainModel3d.ts';
import { resolvePoint, SCALE, type BrainPlay, type BrainStory } from './story.ts';

/** How far, in units of the model, a line may end from a place that has no surface of its own, and from a surface. */
const NEAR = 0.05;

/**
 * Returns what is wrong with a label at a moment, or undefined. A label on a region must meet it, with nothing in front
 * that is dense or lies on the same layer. The ray starts at the camera, in the coordinates of the stage.
 */
export function problemWith(shapes: BrainShapes, story: BrainStory, play: BrainPlay, id: string, time: number, ray: Raycaster): string | undefined {
  const label = story.labels[id]!;
  if (label === 'inset') return `${id} is written in the extra picture and has no place on the brain`;
  const { at } = label;
  if (typeof at !== 'string') return undefined;
  const { region, at: place } = resolvePoint(story, at);
  if (!region) return undefined;
  const own = new Raycaster(ray.ray.origin.clone().divideScalar(SCALE), ray.ray.direction.clone());
  const state = play.stateAt(time);
  /** Tells whether a mesh can hide what lies behind it: dense glass, or glass of the layer that the label is about. */
  const covers = (mesh: string) => {
    const owner = isRegionId(mesh) ? getRegion(mesh).layer : 'white-matter';
    const { opacity, density } = state.layers[owner];
    return opacity > 0.5 && (density > 0.4 || owner === getRegion(region).layer);
  };
  const top = getRegion(region).parent ?? region;
  const wanted = new Set(getRegionMeshes(top));
  const hits = meshesOn(shapes, own, PARTS.filter((mesh) => wanted.has(mesh) || covers(mesh)));
  const [first] = hits;
  if (!first) return `${id} ends beside the brain at ${time.toFixed(1)} s`;
  if (!wanted.has(first.id)) return `${id} ends on ${first.id} at ${time.toFixed(1)} s`;
  const away = Math.hypot(...([0, 1, 2] as const).map((axis) => first.at[axis] - (place)[axis]));
  // The place may lie a little below the surface, but not on the far side.
  return away > 0.3 + NEAR ? `${id} points at the far side at ${time.toFixed(1)} s` : undefined;
}
