/**
 * Living glass that can grow and shrink, made for the synapse of the scene about Hebb and STDP. A shape is built at its
 * smallest and at its largest size, and the graphics card blends between both, so a change of size costs nothing.
 * Also here: light that gathers around a place in the glass. Both work with the materials of glowMaterials.ts.
 */
import { BufferAttribute, Vector4, type BufferGeometry, type IUniform, type ShaderMaterial } from 'three';
import { createSurface, type SurfacePoint } from './glassShapes.ts';

/** How large a growing shape is now: 0 is its smallest size, 1 its largest. Share it between all materials of the shape. */
export type Growth = IUniform<number>;

/** Creates a growth that starts at the smallest size. */
export const createGrowth = (): Growth => ({ value: 0 });

/**
 * Builds a closed surface like `createSurface`, whose formula also gets the size (0–1). Between both ends every point
 * moves in a straight line. The normals are those of the middle size.
 */
export function createGrowingSurface(down: readonly number[], sides: number, formula: (down: number, around: number, size: number) => SurfacePoint): BufferGeometry {
  const geometry = createSurface(down, sides, (place, around) => formula(place, around, 0.5));
  const row = sides + 1;
  const count = down.length * row;
  const [position, grow] = [new Float32Array(count * 3), new Float32Array(count * 3)];
  down.forEach((place, ring) => {
    for (let side = 0; side < row; side += 1) {
      const angle = (side / sides) * Math.PI * 2;
      const item = (ring * row + side) * 3;
      const small = formula(place, angle, 0).at;
      small.toArray(position, item);
      formula(place, angle, 1).at.sub(small).toArray(grow, item);
    }
  });
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('grow', new BufferAttribute(grow, 3));
  geometry.computeBoundingSphere();
  return geometry;
}

/** Replaces a piece of a shader that must be there exactly once. */
function replace(source: string, piece: string, by: string): string {
  if (source.split(piece).length !== 2) throw new Error(`The shader has changed: "${piece}" is not there once`);
  return source.replace(piece, by);
}

/** Makes a glass, halo or depth material follow the growth. Call it before the material is used for the first time. */
export function addGrowth<Material extends ShaderMaterial>(material: Material, growth: Growth): Material {
  material.uniforms.growth = growth;
  material.vertexShader = replace(
    replace(material.vertexShader, 'attribute float lane;', 'attribute float lane;\nattribute vec3 grow;\nuniform float growth;'),
    'vec3 place = position + aura * swell;', 'vec3 place = position + grow * growth + aura * swell;',
  );
  return material;
}

/**
 * Lets less of a passing signal show on the head of a shape than on its neck, so that it never veils what is inside.
 * The head is what lies in zone 1 and above. `veil` is the share that is left there.
 */
export function addVeil<Material extends ShaderMaterial>(material: Material, veil: IUniform<number>): Material {
  material.uniforms.veil = veil;
  material.fragmentShader = replace(
    replace(material.fragmentShader, 'uniform float reveal;', 'uniform float reveal;\nuniform float veil;'),
    'float heat = heatHere();', 'float heat = heatHere() * mix(1.0, veil, clamp(vZone, 0.0, 1.0));',
  );
  return material;
}

/** Most places in one shape at which light can gather. */
const GATHERINGS = 2;
/** Places where warm light gathers, in the units of the shape. Share them between all materials of the shape. */
export type Gatherings = Record<'places' | 'looks', IUniform<Vector4[]>>;

/** Creates places without any light. */
export const createGatherings = (): Gatherings => ({
  places: { value: Array.from({ length: GATHERINGS }, () => new Vector4()) },
  looks: { value: Array.from({ length: GATHERINGS }, () => new Vector4(1, 0, 0, 0)) },
});

/** Sets one place: where it is, how far its light reaches, and how strong it is (0–1). */
export function setGathering({ places, looks }: Gatherings, index: number, [x, y, z]: readonly [number, number, number], reach: number, strength: number) {
  places.value[index]!.set(x, y, z, 0);
  looks.value[index]!.set(reach, strength, 0, 0);
}

/** Makes a glass or halo material show warm light that gathers softly around places. Call it before the material is first used. */
export function addGatherings<Material extends ShaderMaterial>(material: Material, gatherings: Gatherings): Material {
  Object.assign(material.uniforms, gatherings);
  material.fragmentShader = replace(
    replace(material.fragmentShader, 'uniform float reveal;', `uniform float reveal;\nuniform vec4 places[${GATHERINGS}];\nuniform vec4 looks[${GATHERINGS}];`),
    'float heat = 0.0;', `float heat = 0.0;
  for (int i = 0; i < ${GATHERINGS}; i++) {
    vec3 off = (vPlace - places[i].xyz) / looks[i].x;
    heat += looks[i].y * exp(-dot(off, off));
  }`,
  );
  return material;
}
