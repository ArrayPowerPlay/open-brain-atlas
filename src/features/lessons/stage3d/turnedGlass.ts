/**
 * Round glass things, shaped as on a lathe from their outline. They carry the attributes that glowMaterials.ts reads,
 * all at rest: zone 0, no signals. `aura` fades nowhere, so a halo swells evenly all around.
 */
import { BufferAttribute, CatmullRomCurve3, LatheGeometry, Vector2, Vector3, type BufferGeometry } from 'three';

/** Turns an outline, given from bottom to top as pairs of radius and height, around the vertical axis. */
export function createTurned(outline: readonly (readonly [radius: number, height: number])[], sides: number): BufferGeometry {
  const line = new CatmullRomCurve3(outline.map(([radius, height]) => new Vector3(radius, height, 0)), false, 'centripetal');
  const points = line.getSpacedPoints(outline.length * 3).map(({ x, y }) => new Vector2(Math.max(0, x), y));
  return withRest(new LatheGeometry(points, sides));
}

/** Adds the attributes of glass at rest to any geometry that has normals. */
export function withRest<Shape extends BufferGeometry>(geometry: Shape): Shape {
  const { count } = geometry.getAttribute('position');
  geometry.setAttribute('aura', geometry.getAttribute('normal'));
  for (const name of ['zone', 'along', 'lane']) geometry.setAttribute(name, new BufferAttribute(new Float32Array(count), 1));
  return geometry;
}
