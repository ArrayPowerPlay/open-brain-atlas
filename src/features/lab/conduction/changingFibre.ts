/**
 * Lets an axon become thicker or thinner, and pieces of its myelin come and go, without building new shapes: the graphics
 * card moves the points. Works with the materials of glowMaterials.ts on the shapes of fibreModel.ts.
 */
import type { IUniform, ShaderMaterial } from 'three';
import { COURSE, STEP } from './live.ts';
import { PIECES } from './model.ts';

/** Radius of the axon at its usual thickness, and how far the myelin reaches from its middle. */
export const RADIUS = 0.26;
export const SHEATH = 0.56;

/** How the axon is now. Share it between all materials of the axon. */
export interface FibreChange {
  /** How much the surface has moved outwards, in scene units. */
  growth: IUniform<number>;
  /** How far each piece of myelin is there (0–1). */
  pieces: IUniform<number[]>;
}

/** Creates an axon of the usual thickness with all its myelin. */
export const createChange = (): FibreChange => ({ growth: { value: 0 }, pieces: { value: Array<number>(PIECES).fill(1) } });

/** Shows an axon with a thickness, as a share of the usual one, and with its pieces of myelin. */
export function setChange(change: FibreChange, girth: number, pieces: readonly number[]) {
  change.growth.value = RADIUS * (girth - 1);
  change.pieces.value = [...pieces];
}

/** Replaces a piece of a shader that must be there exactly once. */
function replace(source: string, piece: string, by: string): string {
  if (source.split(piece).length !== 2) throw new Error(`The shader has changed: "${piece}" is not there once`);
  return source.replace(piece, by);
}

/** Tells how far the surface moves outwards at a spot: fully along the axon, and not at all where it
 * branches: the thin branches would swell or tear. */
const GROWTH = /* glsl */ `
uniform float fibreGrowth;
float growthAt(float way) {
  return fibreGrowth * (1.0 - smoothstep(${(COURSE.to - 0.6).toFixed(4)}, ${(COURSE.to + 0.4).toFixed(4)}, way));
}
`;

/** Tells how far the myelin at a spot is there. The outer layers go first and come last. */
const PRESENCE = /* glsl */ `
uniform float pieces[${PIECES}];
float presenceAt(float way, float layer) {
  int piece = int(floor((way - (${COURSE.from.toFixed(4)})) / ${STEP.toFixed(4)}));
  /* What lies before the first node belongs to neither axon's choice. */
  if (piece < 0 || piece >= ${PIECES}) return 1.0;
  return smoothstep(layer * 0.45, layer * 0.45 + 0.5, pieces[piece]);
}
`;

/** Makes a material follow the thickness, and with `myelin` the pieces as well. Call it before the material is first used. */
export function addChange<Material extends ShaderMaterial>(material: Material, { growth, pieces }: FibreChange, myelin = false): Material {
  material.uniforms.fibreGrowth = growth;
  material.vertexShader = replace(material.vertexShader, 'void main() {', `${GROWTH}${myelin ? PRESENCE : ''}\nvoid main() {`);
  // A layer that goes shrinks towards the axon.
  const move = myelin ? 'aura * (growthAt(along) - (1.0 - presenceAt(along, lane)) * 0.14)' : 'aura * growthAt(along)';
  material.vertexShader = replace(material.vertexShader, 'position + aura * swell;', `position + ${move} + aura * swell;`);
  if (myelin) {
    material.uniforms.pieces = pieces;
    material.fragmentShader = replace(material.fragmentShader, 'void main() {', `${PRESENCE}\nvoid main() {`).replace(/}\s*$/, '  gl_FragColor *= presenceAt(vAlong, vLane);\n}');
  }
  return material;
}
