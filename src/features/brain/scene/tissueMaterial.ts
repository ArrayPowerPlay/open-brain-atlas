/**
 * The materials of the brain: moist living tissue, and glowing glass that shows what lies behind it. Both extend the
 * standard material of Three.js, so that lights and colours keep working as usual.
 */
import { FrontSide, MeshStandardMaterial, SRGBColorSpace, Vector3, type Color } from 'three';

/** Values shared by all brain materials. Colours are what the screen shows (sRGB, 0 to 1), not linear light. */
export interface TissueLight {
  /** Cool light along the outline, from above and from below. */
  rimHigh: { value: Vector3 };
  rimLow: { value: Vector3 };
  /** Inside of the glass. */
  body: { value: Vector3 };
  /** Strength of the rim on solid tissue. */
  rim: { value: number };
  /** Strength of the moist reflections; 0 leaves the calculation out of the picture. */
  sheen: { value: number };
  /** Strength of the bright lines on glass. */
  glassRim: { value: number };
}

/** Creates the shared values. Colours are set later, with the theme. */
export function createTissueLight(): TissueLight {
  return {
    rimHigh: { value: new Vector3() },
    rimLow: { value: new Vector3() },
    body: { value: new Vector3() },
    rim: { value: 1 },
    sheen: { value: 1 },
    glassRim: { value: 1 },
  };
}

/** Writes a colour the way the screen shows it. */
export function setScreenColor(target: Vector3, color: Color) {
  const { r, g, b } = color.getRGB({ r: 0, g: 0, b: 0 }, SRGBColorSpace);
  target.set(r, g, b);
}

/** Values of one glass mesh. */
export interface GlassLevels {
  /** Blends from glass (0) to solid tissue (1). */
  solidity: { value: number };
  /** How much of what lies behind is covered where the glass faces the viewer. */
  density: { value: number };
  /** How much of its own colour the glass has. */
  tint: { value: number };
  /** The own colour, as the screen shows it. */
  own: { value: Vector3 };
}

export interface TissueGlass {
  material: MeshStandardMaterial;
  levels: GlassLevels;
}

/** `vertexColors` holds the baked shading: 1 on the ridges, down to 0.41 at the bottom of the grooves. */
const SURFACE = { roughness: 0.6, metalness: 0, vertexColors: true, side: FrontSide } as const;

const VERTEX = {
  declare: '#include <common>\nvarying vec3 vPlace;',
  write: '#include <begin_vertex>\nvPlace = (modelMatrix * vec4(transformed, 1.0)).xyz;',
};

const DECLARE = /* glsl */ `#include <common>
varying vec3 vPlace;
uniform vec3 rimHigh;
uniform vec3 rimLow;
uniform float rim;
uniform float sheen;

/** Smooth random values between 0 and 1, one per unit of space. */
float tissueHash(vec3 cell) {
  cell = fract(cell * vec3(0.1031, 0.1030, 0.0973));
  cell += dot(cell, cell.yxz + 33.33);
  return fract((cell.x + cell.y) * cell.z);
}
float tissueNoise(vec3 place) {
  vec3 cell = floor(place);
  vec3 part = fract(place);
  part = part * part * (3.0 - 2.0 * part);
  return mix(
    mix(mix(tissueHash(cell), tissueHash(cell + vec3(1, 0, 0)), part.x),
        mix(tissueHash(cell + vec3(0, 1, 0)), tissueHash(cell + vec3(1, 1, 0)), part.x), part.y),
    mix(mix(tissueHash(cell + vec3(0, 0, 1)), tissueHash(cell + vec3(1, 0, 1)), part.x),
        mix(tissueHash(cell + vec3(0, 1, 1)), tissueHash(cell + vec3(1, 1, 1)), part.x), part.y),
    part.z);
}
/** How fast tissueNoise rises along each axis, worked out exactly instead of compared with neighbouring pixels. */
vec3 tissueNoiseSlope(vec3 place) {
  vec3 cell = floor(place);
  vec3 part = fract(place);
  vec3 rise = 6.0 * part * (1.0 - part);
  part = part * part * (3.0 - 2.0 * part);
  // Corners in pairs along x: one vector for the lower x, one for the higher.
  vec4 near = vec4(tissueHash(cell), tissueHash(cell + vec3(0, 1, 0)), tissueHash(cell + vec3(0, 0, 1)), tissueHash(cell + vec3(0, 1, 1)));
  vec4 far = vec4(tissueHash(cell + vec3(1, 0, 0)), tissueHash(cell + vec3(1, 1, 0)), tissueHash(cell + vec3(1, 0, 1)), tissueHash(cell + vec3(1, 1, 1)));
  vec4 along = far - near;
  vec4 middle = mix(near, far, part.x);
  return rise * vec3(
    mix(mix(along.x, along.y, part.y), mix(along.z, along.w, part.y), part.z),
    mix(middle.y - middle.x, middle.w - middle.z, part.z),
    mix(middle.z - middle.x, middle.w - middle.y, part.y));
}
float tissueRidge;
/** Uneven spots of living tissue; 0.5 on average. */
float tissueMottle = 0.5;
// Glass replaces this line by a value that changes.
const float solidity = 1.0;`;

/** Replaces the plain grey of the baked shading: grooves get a deeper and richer colour, ridges a slightly lighter one. */
const COLOR = /* glsl */ `
tissueRidge = clamp((vColor.r - 0.41) / 0.59, 0.0, 1.0);
vec3 tissueBase = diffuseColor.rgb;
float tissueLuma = dot(tissueBase, vec3(0.2126, 0.7152, 0.0722));
vec3 tissueDeep = tissueBase * (0.06 + 0.2 * tissueBase / max(tissueLuma, 0.05)) * vec3(0.95, 0.84, 1.08);
diffuseColor.rgb = mix(tissueDeep, tissueBase, smoothstep(-0.05, 1.0, tissueRidge));
if (sheen > 0.0 && solidity > 0.0) {
  // Living tissue is never one flat colour.
  tissueMottle = tissueNoise(vPlace * 9.0) * 0.6 + tissueNoise(vPlace * 23.0) * 0.4;
  vec3 spots = mix(vec3(0.84, 0.76, 0.78), vec3(1.06, 1.1, 1.08), smoothstep(0.15, 0.8, tissueMottle));
  diffuseColor.rgb *= mix(vec3(0.95, 0.93, 0.93), spots, sheen);
} else diffuseColor.rgb *= vec3(0.95, 0.93, 0.93);`;

/**
 * Gives solid tissue a very fine, soft grain, so that light does not slide over it as over plastic. Fades with the tissue.
 * The slope must come from the noise itself: dFdx and dFdy are the same for each block of 2 by 2 pixels, which shows as a
 * fine grid in the reflections.
 */
const GRAIN = /* glsl */ `#include <normal_fragment_maps>
#ifndef DOUBLE_SIDED
// Lets a mesh show its back at any time without another program, which would take a moment to prepare.
if (!gl_FrontFacing) normal = -normal;
#endif
if (sheen > 0.0 && solidity > 0.0) {
  // Heights of 0.0038 and 0.0065, each times the number of spots per unit of space.
  vec3 slope = 0.167 * tissueNoiseSlope(vPlace * 44.0) + 0.104 * tissueNoiseSlope(vPlace * 16.0);
  slope = mat3(viewMatrix) * slope * sheen * solidity;
  normal = normalize(normal - slope + dot(slope, normal) * normal);
}`;

/** Adds the moist film, with the reflections of two soft lamps, and the cool light behind the outline. */
const LIGHT = /* glsl */ `
vec3 tissueView = normalize(vViewPosition);
float tissueFacing = clamp(abs(dot(tissueView, normal)), 0.0, 1.0);
float tissueEdge = 1.0 - tissueFacing;
float tissueUp = 0.5 + 0.5 * normal.y;
vec3 tissueRim = mix(rimLow, rimHigh, smoothstep(0.25, 0.75, tissueUp));
if (sheen > 0.0 && solidity > 0.0) {
  const vec3 keyLamp = vec3(-0.4431, 0.6963, 0.6541);
  const vec3 fillLamp = vec3(0.7506, 0.3503, 0.5604);
  vec3 mirrored = reflect(-tissueView, normal);
  float glint = max(dot(mirrored, keyLamp), 0.0);
  float key = 0.4 * pow(glint, 10.0) + 0.6 * pow(glint, 60.0);
  float fill = smoothstep(0.80, 1.0, dot(mirrored, fillLamp));
  float film = 0.45 + 1.1 * tissueMottle;
  float open = smoothstep(0.25, 0.95, tissueRidge);
  outgoingLight += sheen * film * open * (0.12 * key * vec3(1.0, 0.97, 0.92) + 0.07 * fill * tissueRim);
}
outgoingLight += tissueRim * rim * (0.25 + 0.75 * tissueRidge) * pow(tissueEdge, 3.0) * (0.35 + 0.65 * tissueUp);
`;

/** Glass, mixed with the finished colour of solid tissue. Written with premultiplied alpha. */
const GLASS = /* glsl */ `
float fold = 1.0 - tissueRidge;
vec3 glassTone = mix(body * (0.62 + 0.55 * tissueUp), own, tint * 0.75);
vec3 glassLight = mix(tissueRim, own + 0.12, tint * 0.6);
float cover = clamp(density * (0.75 + 0.6 * fold), 0.0, 1.0);
float shine = clamp(glassRim * (pow(tissueEdge, 2.2) * (0.45 + 0.55 * tissueRidge) + 0.14 * tissueEdge), 0.0, 1.0);
vec4 glass = vec4(glassTone * (1.0 - 0.55 * fold) * cover, cover);
glass = vec4(glassLight * shine, shine) + glass * (1.0 - shine);
vec4 solidLook = vec4(gl_FragColor.rgb, 1.0);
gl_FragColor = mix(glass, solidLook, solidity) * opacity;
`;

/** Creates the solid tissue. */
export function createTissueMaterial(light: TissueLight): MeshStandardMaterial {
  const material = new MeshStandardMaterial(SURFACE);
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, light);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', VERTEX.declare)
      .replace('#include <begin_vertex>', VERTEX.write);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', DECLARE)
      .replace('#include <color_fragment>', COLOR)
      .replace('#include <normal_fragment_maps>', GRAIN)
      .replace('#include <opaque_fragment>', `${LIGHT}\n#include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => 'brain-tissue';
  return material;
}

/**
 * Creates glowing glass: clear where it faces the viewer, bright along every fold and outline. It can turn into solid
 * tissue without a jump. Draw a depth material (glassMaterial.ts) just before it, so that only its nearest surface shows.
 */
export function createTissueGlass(light: TissueLight): TissueGlass {
  const levels: GlassLevels = { solidity: { value: 1 }, density: { value: 0.1 }, tint: { value: 0 }, own: { value: new Vector3() } };
  const material = createTissueMaterial(light);
  material.transparent = true;
  material.depthWrite = false;
  material.premultipliedAlpha = true;
  // Only the nearest surface shows anyway, so front and back need no separate passes.
  material.forceSinglePass = true;
  const extendTissue = material.onBeforeCompile.bind(material);
  material.onBeforeCompile = (shader, renderer) => {
    extendTissue(shader, renderer);
    Object.assign(shader.uniforms, levels, { body: light.body, glassRim: light.glassRim });
    shader.fragmentShader = shader.fragmentShader
      .replace('const float solidity = 1.0;', `uniform float solidity;\nuniform float density;\nuniform float tint;\nuniform float glassRim;\nuniform vec3 own;\nuniform vec3 body;`)
      .replace('#include <premultiplied_alpha_fragment>', GLASS);
  };
  material.customProgramCacheKey = () => 'brain-glass';
  return { material, levels };
}
