/**
 * The materials of the brain in lessons. They are the glass of the 3D brain page (brain/scene/tissueMaterial.ts) with a
 * few lines added: light that falls on the left or right half only, on a small place, or on single meshes of a layer.
 */
import { DoubleSide, Vector2, Vector3, Vector4, type MeshBasicMaterial, type MeshStandardMaterial, type WebGLProgramParametersWithUniforms } from 'three';
import { createDepthMaterial } from '../../brain/scene/glassMaterial.ts';
import { createTissueGlass, type GlassLevels, type TissueLight } from '../../brain/scene/tissueMaterial.ts';
import { EDGE } from './openEdge.ts';

/** Most named places that light up on one mesh in one lesson. */
export const MOST_SPOTS = 6;

/** Replaces a piece of a shader. A piece that is no longer there is an error, not a silently wrong picture. */
function swap(shader: string, old: string, fresh: string): string {
  if (!shader.includes(old)) throw new Error(`The glass of the brain has changed. Missing: ${old}`);
  return shader.replace(old, fresh);
}

const PLACE = { old: 'vPlace = (modelMatrix * vec4(transformed, 1.0)).xyz;', own: 'vPlace = transformed;' };
const FINISH = 'gl_FragColor = mix(glass, solidLook, solidity) * opacity;';
/** 0 on the right half of the brain, 1 on the left. The middle is soft, so that no edge shows. */
const HALF = 'smoothstep(-0.012, 0.012, vPlace.x)';

/** Extends the shader of a glass material. `key` names the result, so that Three.js does not mix the programs up. */
function extend(material: MeshStandardMaterial, key: string, change: (shader: WebGLProgramParametersWithUniforms) => void) {
  const original = material.onBeforeCompile.bind(material);
  material.onBeforeCompile = (shader, renderer) => {
    original(shader, renderer);
    // Measured in the model: the stage draws the brain larger, and the grain of the tissue must not change with it.
    shader.vertexShader = swap(shader.vertexShader, PLACE.old, PLACE.own);
    change(shader);
  };
  material.customProgramCacheKey = () => key;
}

export interface LayerGlass {
  material: MeshStandardMaterial;
  levels: GlassLevels;
  /** Light on every mesh, right half and left half: there the glass clears, so that the lit mesh inside it shows. */
  lit: { value: Vector2[] };
}

/** Creates the glass of a whole layer. */
export function createLayerGlass(light: TissueLight, parts: number): LayerGlass {
  const { material, levels } = createTissueGlass(light);
  const lit = { value: Array.from({ length: parts }, () => new Vector2()) };
  extend(material, 'lesson-layer', (shader) => {
    shader.uniforms.lit = lit;
    shader.vertexShader = swap(shader.vertexShader, '#include <common>', `#include <common>\nattribute float part;\nuniform vec2 lit[${parts}];\nvarying vec2 vLit;`);
    shader.vertexShader = swap(shader.vertexShader, PLACE.own, `${PLACE.own}\nvLit = lit[int(part + 0.5)];`);
    shader.fragmentShader = swap(shader.fragmentShader, 'uniform float density;', 'uniform float density;\nvarying vec2 vLit;');
    shader.fragmentShader = swap(shader.fragmentShader, 'float cover = clamp(density', `float cover = clamp((1.0 - 0.92 * mix(vLit.x, vLit.y, ${HALF})) * density`);
  });
  levels.solidity.value = 0;
  return { material, levels, lit };
}

export interface LitGlass {
  material: MeshStandardMaterial;
  levels: GlassLevels;
  /** Light on the right and on the left half. */
  halves: { value: Vector2 };
  /** Place and radius of every spot, and how bright it is. */
  spots: { value: Vector4[] };
  spotLevels: { value: number[] };
  /** How far the halves and the spots have gone dark. */
  lossHalves: { value: Vector2 };
  spotLosses: { value: number[] };
  /** 1 for light on a dark ground, 0 for coloured glass on a light one. */
  glow: { value: number };
  /** 1 when this pass also draws the layer's glass so the layer pass can skip this mesh. */
  combineLayer: { value: number };
  /** Layer glass density and opacity used when `combineLayer` is 1. */
  layerDensity: { value: number };
  layerOpacity: { value: number };
  /** 1 when the whole mesh is lit/dimmed (layer glass goes over it), 0 for spot-only (spot goes over layer glass). */
  layerWhole: { value: number };
  /**
   * 1 for an open sheet of cortex seen through clear glass: both of its sides are drawn, and its light fades out along the
   * cut. With the front alone, every triangle that turns away would leave a hole with a torn edge. 0 for closed parts, and
   * for light on the surface of a layer, which ends where the next region begins.
   */
  sheet: { value: number };
}

/**
 * How far the border of an open sheet steps back behind the rest of it, in units of the model. Only its depth does, not its
 * place in the picture. A sheet lies in folds: without this, a soft border in front of another fold would leave a pale gap.
 */
const STEP_BACK = 0.5;
/**
 * Hands the distance to the cut on to the fragments and moves the depth of the border. Colour and depth of a lit part both
 * use these lines, so that they agree.
 */
const INWARD = {
  declare: '#include <common>\nattribute float inward;\nvarying float vInward;\nuniform float sheet;',
  project: /* glsl */ `#include <project_vertex>
vInward = inward;
if (sheet > 0.5) {
  float back = ${STEP_BACK.toFixed(2)} * max(0.0, 1.0 - inward / ${EDGE.toFixed(4)}) * length(modelMatrix[0].xyz);
  vec4 behind = projectionMatrix * vec4(mvPosition.xyz + normalize(mvPosition.xyz) * back, 1.0);
  gl_Position.z = behind.z / behind.w * gl_Position.w;
}`,
};

/** Creates the material of a mesh that lights up. Where no light falls on it, nothing is drawn unless `combineLayer` is 1. */
export function createLitGlass(light: TissueLight): LitGlass {
  const { material, levels } = createTissueGlass(light);
  const halves = { value: new Vector2() };
  const spots = { value: Array.from({ length: MOST_SPOTS }, () => new Vector4(0, 0, 0, 1)) };
  const spotLevels = { value: Array<number>(MOST_SPOTS).fill(0) };
  const lossHalves = { value: new Vector2() };
  const spotLosses = { value: Array<number>(MOST_SPOTS).fill(0) };
  const glow = { value: 1 };
  const combineLayer = { value: 0 };
  const layerDensity = { value: 0 };
  const layerOpacity = { value: 0 };
  const layerWhole = { value: 0 };
  const sheet = { value: 0 };
  // The shader decides which side shows. Changing `side` later would take another program, and a moment to prepare it.
  material.side = DoubleSide;
  extend(material, 'lesson-lit', (shader) => {
    Object.assign(shader.uniforms, { halves, spots, spotLevels, lossHalves, spotLosses, glow, combineLayer, layerDensity, layerOpacity, layerWhole, sheet });
    shader.vertexShader = swap(shader.vertexShader, '#include <common>', INWARD.declare);
    shader.vertexShader = swap(shader.vertexShader, '#include <project_vertex>', INWARD.project);
    shader.fragmentShader = swap(shader.fragmentShader, 'void main() {', 'void main() {\n  if (sheet < 0.5 && !gl_FrontFacing) discard;');
    shader.fragmentShader = swap(
      shader.fragmentShader, 'uniform float density;',
      `uniform float density;\nuniform vec2 halves;\nuniform vec4 spots[${MOST_SPOTS}];\nuniform float spotLevels[${MOST_SPOTS}];\nuniform vec2 lossHalves;\nuniform float spotLosses[${MOST_SPOTS}];\nuniform float glow;\nuniform float combineLayer;\nuniform float layerDensity;\nuniform float layerOpacity;\nuniform float layerWhole;\nuniform float sheet;\nvarying float vInward;`,
    );
    shader.fragmentShader = swap(shader.fragmentShader, FINISH, /* glsl */ `
float shown = mix(halves.x, halves.y, ${HALF});
float loss = mix(lossHalves.x, lossHalves.y, ${HALF});
for (int index = 0; index < ${MOST_SPOTS}; index += 1) {
  float away = distance(vPlace, spots[index].xyz) / spots[index].w;
  float near = 1.0 - smoothstep(0.3, 1.0, away);
  shown = 1.0 - (1.0 - shown) * (1.0 - near * spotLevels[index]);
  loss = 1.0 - (1.0 - loss) * (1.0 - (1.0 - smoothstep(1.0, 1.3, away)) * spotLosses[index]);
}
shown = max(shown, loss);
if (sheet > 0.5) shown *= smoothstep(0.0, ${(0.7 * EDGE).toFixed(4)}, vInward);
vec4 layerGlass = vec4(0.0);
if (combineLayer > 0.5) {
  float clear = mix(max(halves.x, lossHalves.x), max(halves.y, lossHalves.y), ${HALF});
  float layerCover = clamp((1.0 - 0.92 * clear) * layerDensity * (0.75 + 0.6 * fold), 0.0, 1.0);
  layerGlass = vec4(body * (0.62 + 0.55 * tissueUp) * (1.0 - 0.55 * fold) * layerCover, layerCover);
  layerGlass = (vec4(tissueRim * shine, shine) + layerGlass * (1.0 - shine)) * layerOpacity;
}
if (shown <= 0.001) {
  if (combineLayer <= 0.5) discard;
  gl_FragColor = layerGlass;
} else {
  // Thick glass with a lamp above on the left: a deep and rich colour in the shade, a bright outline and one soft reflection.
  // That is what makes a smooth part look round and not like a paper cut.
  const vec3 lamp = vec3(-0.44, 0.66, 0.61);
  vec3 rich = clamp(mix(vec3(dot(own, vec3(0.3, 0.59, 0.11))), own, 1.4), 0.0, 1.0);
  // Dull colours of the atlas would look like clay here: every light has to shine.
  rich *= max(1.0, mix(0.76, 0.86, glow) / max(rich.r, max(rich.g, rich.b)));
  float turned = 0.5 + 0.5 * dot(normal, lamp);
  float glint = pow(max(dot(reflect(-tissueView, normal), lamp), 0.0), 16.0) * tissueRidge;
  float outline = pow(tissueEdge, 2.1);
  vec3 dark = mix(rich * rich * 0.2, rich * 0.96, pow(turned, 2.6)) * mix(0.4, 1.0, tissueRidge)
    + (0.6 * rich + 0.4) * (0.95 * outline + 0.42 * glint) * (0.4 + 0.6 * tissueRidge);
  // An open sheet shows the insides of its folds, which would look like dirt on a light ground.
  vec3 bright = mix(rich * 0.5, rich * 1.12, turned) * mix(mix(0.62, 0.86, sheet), 1.0, tissueRidge) * (1.0 - 0.4 * outline) + 0.3 * glint;
  vec3 color = min(mix(bright, dark, glow), 1.0);
  if (loss > 0.001) {
    // Matt and hatched, with stripes that lie in the brain and turn with it.
    float across = (vPlace.y + 0.75 * vPlace.z) * 26.0;
    float soft = max(fwidth(across), 0.02);
    float stripe = 1.0 - smoothstep(0.17 - soft, 0.17 + soft, abs(fract(across) - 0.5));
    float shade = mix(0.5, 1.0, tissueRidge) * (0.65 + 0.35 * turned);
    vec3 matt = mix(vec3(0.60, 0.64, 0.72), vec3(0.075, 0.085, 0.16), glow) * shade;
    vec3 line = mix(vec3(0.33, 0.36, 0.46), vec3(0.36, 0.40, 0.55), glow) * mix(0.7, 1.0, tissueRidge);
    color = mix(color, mix(matt, line, stripe) + glow * 0.22 * outline, loss);
  }
  vec4 litOut = vec4(color, 1.0) * 0.94 * shown * opacity;
  gl_FragColor = combineLayer > 0.5
    ? (layerWhole > 0.5 ? layerGlass + litOut * (1.0 - layerGlass.a) : litOut + layerGlass * (1.0 - litOut.a))
    : litOut;
}`);
  });
  levels.solidity.value = 0;
  return { material, levels, halves, spots, spotLevels, lossHalves, spotLosses, glow, combineLayer, layerDensity, layerOpacity, layerWhole, sheet };
}

/**
 * Creates the invisible depth of a lit part, so that only its nearest surface shows. On an open sheet it counts both sides,
 * and its border steps back in the same way. `open` tells whether the part is such a sheet, see measureEdge.
 */
export function createLitDepth({ sheet }: LitGlass, open: boolean): MeshBasicMaterial {
  const material = createDepthMaterial();
  material.side = DoubleSide;
  material.forceSinglePass = true;
  // The depth of a border is steep. An offset that grows with the slope would let the fold behind it show through as a line.
  if (open) Object.assign(material, { polygonOffsetFactor: 0, polygonOffsetUnits: 4 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.sheet = sheet;
    shader.vertexShader = swap(shader.vertexShader, '#include <common>', INWARD.declare);
    shader.vertexShader = swap(shader.vertexShader, '#include <project_vertex>', INWARD.project);
    shader.fragmentShader = swap(shader.fragmentShader, 'void main() {', 'uniform float sheet;\nvoid main() {\n  if (sheet < 0.5 && !gl_FrontFacing) discard;');
  };
  material.customProgramCacheKey = () => 'lesson-lit-depth';
  return material;
}

/** Creates the glass of the spinal cord. It fades out downwards, between the two heights of the model. */
export function createCordGlass(light: TissueLight, from: number, to: number) {
  const { material, levels } = createTissueGlass(light);
  const lit = { value: 0 };
  const color = { value: new Vector3() };
  extend(material, 'lesson-cord', (shader) => {
    Object.assign(shader.uniforms, { litCord: lit, litColor: color });
    shader.fragmentShader = swap(shader.fragmentShader, 'uniform float density;', 'uniform float density;\nuniform float litCord;\nuniform vec3 litColor;');
    shader.fragmentShader = swap(shader.fragmentShader, FINISH, /* glsl */ `
gl_FragColor = glass + vec4(litColor * litCord * (0.25 + 0.5 * tissueEdge), 0.0);
gl_FragColor *= opacity * smoothstep(${to.toFixed(3)}, ${from.toFixed(3)}, vPlace.y);`);
  });
  levels.solidity.value = 0;
  return { material, levels, lit, color };
}
