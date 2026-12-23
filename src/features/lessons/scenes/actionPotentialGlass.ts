/**
 * Materials of the action potential scene in 3D, in the style of stage3d/glowMaterials.ts: lipids, glass walls, channel
 * proteins, and the warm light of the voltage that spreads along the membrane. One `Weather` object holds everything
 * that changes over time. Colours leave the shaders premultiplied, see glowMaterials.ts.
 */
import { CustomBlending, FrontSide, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, type IUniform } from 'three';
import type { StagePalette } from '../stage3d/palette.ts';
import { GATE } from './actionPotentialMembrane.ts';

/** The stretch of the axon whose voltage is sampled, and the number of samples. */
export const SAMPLED = { from: -20, to: 32, count: 40 };

/** What changes from moment to moment. */
export interface Weather {
  /** Warmth of the membrane along the axon: 0 at rest, 1 at the peak, slightly negative below rest. */
  warmth: IUniform<Float32Array>;
  /** Brightness of the membrane: 1 is normal. */
  level: IUniform<number>;
}

/** Creates a membrane at rest. */
export const createWeather = (): Weather => ({ warmth: { value: new Float32Array(SAMPLED.count) }, level: { value: 1 } });

const WARMTH = /* glsl */ `
uniform float warmth[${SAMPLED.count}];
uniform float level;
uniform bool glowing;
uniform vec3 bodyColor;
uniform vec3 rimColor;
uniform vec3 tintColor;
uniform vec3 signalColor;
uniform vec3 coreColor;
/* Warmth at a place along the axon. */
float warmthAt(float x) {
  float at = clamp((x - ${SAMPLED.from.toFixed(1)}) / ${(SAMPLED.to - SAMPLED.from).toFixed(1)}, 0.0, 0.9999) * ${(SAMPLED.count - 1).toFixed(1)};
  int cell = int(at);
  return mix(warmth[cell], warmth[cell + 1], smoothstep(0.0, 1.0, fract(at)));
}
/* How warm the light is at a place (0-1). It turns warm early: halfway between blue and amber lies a dull grey. */
float heatOf(float warm) { return 1.0 - pow(1.0 - clamp(warm, 0.0, 1.0), 1.9); }
/* The lower edge of the cut is darker: everything happens at the upper one. */
float focus(float y) { return mix(0.72, 1.0, smoothstep(-5.6, -1.6, y)); }`;

const HEAD_VERTEX = /* glsl */ `
attribute vec4 spot;
attribute float fade;
varying vec2 vCorner;
varying vec2 vPlace;
varying float vFade;
void main() {
  vCorner = position.xy * 2.0;
  vPlace = spot.xy;
  vFade = fade;
  vec4 seen = modelViewMatrix * vec4(spot.xyz, 1.0);
  seen.xy += vCorner * spot.w * 1.04;
  gl_Position = projectionMatrix * seen;
}`;

const HEAD_FRAGMENT = /* glsl */ `
${WARMTH}
varying vec2 vCorner;
varying vec2 vPlace;
varying float vFade;
void main() {
  float away = length(vCorner) * 1.04;
  float edge = fwidth(away);
  float cover = (1.0 - smoothstep(1.0 - edge, 1.0 + edge, away)) * vFade;
  if (cover < 0.02) discard;
  float depth = sqrt(max(0.0, 1.0 - away * away));
  vec3 normal = vec3(vCorner, depth);
  float rim = pow(1.0 - depth, 1.8);
  float light = 0.5 + 0.5 * dot(normal, normalize(vec3(-0.3, 0.85, 0.45)));
  float gleam = pow(max(dot(normal, normalize(vec3(-0.4, 0.72, 0.6))), 0.0), 36.0);
  float warm = warmthAt(vPlace.x);
  float heat = heatOf(warm);
  float cold = clamp(-warm * 6.0, 0.0, 1.0);
  vec3 color;
  if (glowing) {
    color = bodyColor * (0.2 + 0.5 * light) + mix(tintColor, rimColor, light) * (rim * 0.6 * (0.35 + light) + 0.05) + vec3(0.8, 0.93, 1.0) * gleam * 0.6;
    color = mix(color, tintColor * (0.16 + 0.5 * light * light), cold * 0.5) * level;
    color = mix(color, signalColor * (0.16 + 0.55 * light * light + rim * 0.5) + coreColor * gleam * 0.55, heat * 0.9) * focus(vPlace.y);
  } else {
    color = mix(bodyColor, vec3(1.0), 0.25 + 0.6 * light * light) - (vec3(1.0) - rimColor) * rim * 0.45;
    color = mix(color, tintColor, cold * 0.35);
    color = mix(color, signalColor + (vec3(1.0) - signalColor) * light * 0.45, heat * 0.85) + vec3(gleam * 0.3);
    color = mix(vec3(0.97), color, clamp(level, 0.35, 1.0));
  }
  gl_FragColor = vec4(color, 1.0) * cover;
}`;

const WALL_VERTEX = /* glsl */ `
attribute float density;
varying vec3 vNormal;
varying vec3 vToEye;
varying vec3 vPlace;
varying float vDensity;
void main() {
  vec3 place = position;
  vec3 facing = normal;
  #ifdef USE_INSTANCING
    place = (instanceMatrix * vec4(place, 1.0)).xyz;
    facing = mat3(instanceMatrix) * facing;
  #endif
  vec4 seen = modelViewMatrix * vec4(place, 1.0);
  vNormal = normalMatrix * facing;
  vToEye = -seen.xyz;
  vPlace = place;
  vDensity = density;
  gl_Position = projectionMatrix * seen;
}`;

const WALL_FRAGMENT = /* glsl */ `
${WARMTH}
varying vec3 vNormal;
varying vec3 vToEye;
varying vec3 vPlace;
varying float vDensity;
void main() {
  vec3 normal = normalize(vNormal);
  vec3 toEye = normalize(vToEye);
  float facing = abs(dot(normal, toEye));
  float rim = pow(1.0 - facing, 2.3);
  vec3 halfway = normalize(toEye + normalize(vec3(-0.35, 0.85, 0.5)));
  float shine = pow(max(dot(normal, halfway), 0.0), 50.0) * 0.5 + pow(max(dot(normal, halfway), 0.0), 8.0) * 0.1;
  float warm = warmthAt(vPlace.x);
  float heat = heatOf(warm);
  float cold = clamp(-warm * 6.0, 0.0, 1.0);
  /* Things far down the axon sink into the ground. */
  float near = 1.0 - smoothstep(13.0, 27.0, abs(vPlace.x));
  vec3 edge = mix(tintColor, rimColor, smoothstep(-0.7, 0.5, normal.y));
  if (glowing) {
    vec3 light = bodyColor * vDensity * (0.35 + 0.75 * facing) + edge * rim * (0.35 + vDensity) + vec3(0.85, 0.95, 1.0) * shine * (0.3 + vDensity);
    light = mix(light, light * 0.8 + tintColor * 0.12 * vDensity, cold) * level;
    light = mix(light, signalColor * (vDensity * vDensity * 0.75 + rim * 0.55), heat * 0.85) * focus(vPlace.y);
    gl_FragColor = vec4(light, clamp(vDensity * 0.85 + rim * 0.3, 0.0, 0.95)) * near;
  } else {
    vec3 shade = mix(mix(vec3(1.0), bodyColor, 0.75), edge, clamp(rim * 1.1 + (vDensity > 0.8 ? 0.6 : 0.0), 0.0, 1.0));
    /* The wide thin walls take on less colour than the cut, or the whole picture would turn beige. */
    shade = mix(shade, signalColor, heat * clamp(0.12 + vDensity * 1.3, 0.0, 0.85));
    shade = mix(shade, tintColor, cold * 0.2);
    float cover = clamp(vDensity * 0.95 + rim * 0.75 + heat * 0.12, 0.0, 0.95) * near * mix(0.45, 1.0, min(level, 1.0));
    gl_FragColor = vec4(shade * cover + vec3(shine * 0.4 * near), min(cover + shine * 0.4 * near, 1.0));
  }
}`;

const PROTEIN_VERTEX = /* glsl */ `
attribute vec2 inward;
attribute vec3 stand;
attribute vec3 tone;
attribute vec3 state; /* how far open, brightness, flow */
varying vec3 vNormal;
varying vec3 vToEye;
varying vec3 vPlace;
varying vec3 vTone;
varying vec3 vState;
void main() {
  float off = (position.y - ${GATE.at.toFixed(2)}) / ${GATE.spread.toFixed(2)};
  float bulge = ${GATE.reach.toFixed(2)} * exp(-off * off) * (1.0 - state.x);
  vec3 place = position + vec3(inward.x, 0.0, inward.y) * bulge;
  /* Where the bulge slopes, its surface turns with it. */
  float slope = -2.0 * off / ${GATE.spread.toFixed(2)} * bulge;
  float toPore = dot(normal.xz, inward);
  vec3 facing = normalize(normal - vec3(0.0, toPore * slope, 0.0));
  vec4 seen = modelViewMatrix * vec4(place + stand, 1.0);
  vNormal = normalMatrix * facing;
  vToEye = -seen.xyz;
  vPlace = place;
  vTone = tone;
  vState = state;
  gl_Position = projectionMatrix * seen;
}`;

const PROTEIN_FRAGMENT = /* glsl */ `
${WARMTH}
varying vec3 vNormal;
varying vec3 vToEye;
varying vec3 vPlace;
varying vec3 vTone;
varying vec3 vState;
void main() {
  vec3 normal = normalize(vNormal);
  vec3 toEye = normalize(vToEye);
  float facing = abs(dot(normal, toEye));
  float rim = pow(1.0 - facing, 1.9);
  vec3 halfway = normalize(toEye + normalize(vec3(-0.4, 0.8, 0.5)));
  float shine = pow(max(dot(normal, halfway), 0.0), 60.0) * 0.8 + pow(max(dot(normal, halfway), 0.0), 9.0) * 0.16;
  /* Faint bands, like the coils of a folded protein. */
  float coil = 0.5 + 0.5 * sin(vPlace.y * 15.0 + atan(vPlace.z, vPlace.x) * 3.0);
  /* The walls of the pore light up while ions stream through. */
  float pore = exp(-dot(vPlace.xz, vPlace.xz) * 2.2) * vState.z;
  float bright = vState.y;
  if (glowing) {
    vec3 body = mix(bodyColor, vTone, 0.7);
    vec3 light = body * (0.13 + 0.17 * facing + 0.07 * coil) + mix(vTone, rimColor, 0.25) * rim * 1.15 + vec3(0.9, 0.96, 1.0) * shine;
    light = light * bright + vTone * pore * 0.55;
    gl_FragColor = vec4(light, clamp(0.55 + rim * 0.35, 0.0, 0.95));
  } else {
    vec3 shade = mix(mix(vec3(1.0), vTone, 0.42 + 0.08 * coil), vTone * 0.85, clamp(rim * 1.1, 0.0, 1.0));
    shade = mix(shade, vTone, clamp(pore * 0.8, 0.0, 0.7));
    float cover = clamp(0.72 + rim * 0.25, 0.0, 0.96) * mix(0.35, 1.0, min(bright, 1.0));
    gl_FragColor = vec4(shade * cover + vec3(shine * 0.5), min(cover + shine * 0.5, 1.0));
  }
}`;

const MIST_FRAGMENT = /* glsl */ `
${WARMTH}
varying vec2 vPlace;
varying float vAcross;
void main() {
  float heat = clamp(warmthAt(vPlace.x), 0.0, 1.0);
  /* The light is stronger on the inside, where the voltage is measured, than outside. */
  float soft = exp(-vAcross * vAcross * (vAcross > 0.0 ? 7.0 : 3.2)) - 0.04;
  float near = 1.0 - smoothstep(10.0, 24.0, abs(vPlace.x));
  float light = max(soft, 0.0) * heat * near * (glowing ? 0.4 : 0.34);
  if (light < 0.002) discard;
  gl_FragColor = vec4(signalColor * light, glowing ? 0.0 : light);
}`;

const MIST_VERTEX = /* glsl */ `
attribute float across;
varying vec2 vPlace;
varying float vAcross;
void main() {
  vPlace = position.xy;
  vAcross = across;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const PREMULTIPLIED = {
  transparent: true,
  premultipliedAlpha: true,
  blending: CustomBlending,
  blendSrc: OneFactor,
  blendDst: OneMinusSrcAlphaFactor,
  side: FrontSide,
} as const;

/** Creates all materials of the scene. */
export function createMaterials(weather: Weather, palette: StagePalette) {
  const uniforms = {
    ...weather,
    glowing: { value: palette.glowing },
    bodyColor: { value: palette.body },
    rimColor: { value: palette.rim },
    tintColor: { value: palette.secondary },
    signalColor: { value: palette.signal },
    coreColor: { value: palette.signalCore },
  };
  /** Creates one material. `solid` things hide what is drawn after them and lies behind. */
  const create = (vertexShader: string, fragmentShader: string, solid: boolean) =>
    new ShaderMaterial({ ...PREMULTIPLIED, vertexShader, fragmentShader, uniforms, depthWrite: solid });
  const proteinDepth = new ShaderMaterial({
    vertexShader: PROTEIN_VERTEX,
    fragmentShader: 'void main() { gl_FragColor = vec4(0.0); }',
    colorWrite: false,
    transparent: true,
  });
  return {
    heads: create(HEAD_VERTEX, HEAD_FRAGMENT, true),
    walls: create(WALL_VERTEX, WALL_FRAGMENT, false),
    tails: create(WALL_VERTEX, WALL_FRAGMENT, true),
    protein: create(PROTEIN_VERTEX, PROTEIN_FRAGMENT, false),
    proteinDepth,
    mist: create(MIST_VERTEX, MIST_FRAGMENT, false),
  };
}
