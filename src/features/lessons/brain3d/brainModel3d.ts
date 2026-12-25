/**
 * The brain model as lessons draw it: one shape per layer, so that glass costs few draw calls, and a slice of that shape
 * for every mesh that can light up. Also answers which mesh a ray meets, for the tests of the labels.
 */
import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, MeshBasicMaterial, Vector3, type Object3D, type Raycaster } from 'three';
import { CONTEXT_MESHES, REGIONS, type Layer } from '../../../data/regions/index.ts';
import { FAR } from './openEdge.ts';
import type { Place } from './points.ts';

/** Files of the lesson model, made by scripts/model/slim.mjs. */
export const MODEL_FILES = { full: 'models/brain-lesson.glb', light: 'models/brain-lesson-light.glb' } as const;

/** Meshes of every layer. The ventricles are cavities: as glass they would only blur what matters, so they show when lit. */
const LAYER_MESHES: Record<Layer, readonly string[]> = {
  cortex: [], 'white-matter': [], deep: [], 'brainstem-cerebellum': [],
};
for (const { layer, meshes } of REGIONS) LAYER_MESHES[layer] = [...LAYER_MESHES[layer], ...meshes.filter((mesh) => mesh !== 'ventricles')];
for (const { layer, id } of CONTEXT_MESHES) LAYER_MESHES[layer] = [...LAYER_MESHES[layer], id];

/** Every mesh in a fixed order. The place in this list is the number that the shader knows a mesh by. */
export const PARTS: readonly string[] = [...Object.values(LAYER_MESHES).flat(), 'ventricles'];

export interface BrainShapes {
  /** All meshes of a layer in one shape. */
  layers: Record<Layer, BufferGeometry>;
  /** One mesh alone. It shares its points with the shape of its layer. */
  parts: ReadonlyMap<string, BufferGeometry>;
  /** Triangles of the largest picture: every layer as depth and as glass. */
  triangles: number;
  dispose: () => void;
}

/** Joins meshes into one shape and returns it with a slice for each. */
function join(source: Object3D, ids: readonly string[]) {
  const meshes = ids.map((id) => {
    const mesh = source.getObjectByName(id);
    if (!(mesh instanceof Mesh)) throw new Error(`The brain model has no mesh named "${id}"`);
    return { id, geometry: mesh.geometry as BufferGeometry };
  });
  const points = meshes.reduce((sum, { geometry }) => sum + geometry.getAttribute('position').count, 0);
  const corners = meshes.reduce((sum, { geometry }) => sum + geometry.index!.count, 0);
  const position = new Float32Array(points * 3);
  const normal = new Float32Array(points * 3);
  const color = new Float32Array(points * 3);
  const part = new Float32Array(points);
  const index = new Uint32Array(corners);
  const ranges: { id: string; start: number; count: number }[] = [];
  let [point, corner] = [0, 0];
  for (const { id, geometry } of meshes) {
    const { position: places, normal: normals, color: tones } = geometry.attributes as Record<'position' | 'normal' | 'color', BufferAttribute>;
    for (let own = 0; own < places.count; own += 1) {
      const at = (point + own) * 3;
      position.set([places.getX(own), places.getY(own), places.getZ(own)], at);
      normal.set([normals.getX(own), normals.getY(own), normals.getZ(own)], at);
      color.set([tones.getX(own), tones.getY(own), tones.getZ(own)], at);
      part[point + own] = PARTS.indexOf(id);
    }
    const { count } = geometry.index!;
    for (let own = 0; own < count; own += 1) index[corner + own] = point + geometry.index!.getX(own);
    ranges.push({ id, start: corner, count });
    point += places.count;
    corner += count;
  }
  const shape = new BufferGeometry();
  shape.setAttribute('position', new BufferAttribute(position, 3));
  shape.setAttribute('normal', new BufferAttribute(normal, 3));
  shape.setAttribute('color', new BufferAttribute(color, 3));
  shape.setAttribute('part', new BufferAttribute(part, 1));
  // Filled in by measureEdge (openEdge.ts) for the parts that a lesson lights.
  shape.setAttribute('inward', new BufferAttribute(new Float32Array(points).fill(FAR), 1));
  shape.setIndex(new BufferAttribute(index, 1));
  shape.computeBoundingSphere();
  const slices = ranges.map(({ id, start, count }) => {
    const slice = new BufferGeometry();
    for (const [name, attribute] of Object.entries(shape.attributes)) slice.setAttribute(name, attribute);
    slice.setIndex(shape.index);
    slice.setDrawRange(start, count);
    slice.boundingSphere = shape.boundingSphere;
    return [id, slice] as const;
  });
  return { shape, slices };
}

const known = new WeakMap<Object3D, BrainShapes>();

/** Returns the shapes of a loaded model. They are built once and used again by the next lesson. */
export function brainShapes(source: Object3D): BrainShapes {
  const ready = known.get(source);
  if (ready) return ready;
  const joined = (Object.keys(LAYER_MESHES) as Layer[]).map((layer) => [layer, join(source, LAYER_MESHES[layer])] as const);
  const ventricles = join(source, ['ventricles']);
  const layers = Object.fromEntries(joined.map(([layer, { shape }]) => [layer, shape])) as Record<Layer, BufferGeometry>;
  const parts = new Map([...joined.flatMap(([, { slices }]) => slices), ...ventricles.slices]);
  const shapes = {
    layers,
    parts,
    triangles: 2 * Object.values(layers).reduce((sum, { index }) => sum + index!.count / 3, 0),
    dispose: () => [...Object.values(layers), ...parts.values()].forEach((shape) => shape.dispose()),
  };
  known.set(source, shapes);
  return shapes;
}

/** Returns about `count` places spread over one half of a mesh, for the soft light around it. */
export function surfaceOf(shapes: BrainShapes, mesh: string, side: 'left' | 'right', count: number): Vector3[] {
  const { index, drawRange, attributes } = shapes.parts.get(mesh)!;
  const position = attributes.position as BufferAttribute;
  const places: Vector3[] = [];
  const step = Math.max(1, Math.floor(drawRange.count / (count * 2)));
  for (let corner = drawRange.start; corner < drawRange.start + drawRange.count; corner += step) {
    const place = new Vector3().fromBufferAttribute(position, index!.getX(corner));
    if (side === 'left' ? place.x > 0 : place.x < 0) places.push(place);
  }
  return places;
}

const pickable = new MeshBasicMaterial({ side: DoubleSide });

/** Returns the meshes that a ray meets, the nearest first, with the places in the model where it does. */
export function meshesOn(shapes: BrainShapes, ray: Raycaster, ids: readonly string[]): { id: string; at: Place }[] {
  return ids
    .flatMap((id) => {
      const [hit] = ray.intersectObject(new Mesh(shapes.parts.get(id), pickable), false);
      return hit ? [{ id, away: hit.distance, at: hit.point.toArray() }] : [];
    })
    .sort((a, b) => a.away - b.away)
    .map(({ id, at }) => ({ id, at }));
}
