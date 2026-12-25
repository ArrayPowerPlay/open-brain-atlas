/**
 * Materials of the glass network. They follow the look of stage3d/glowMaterials.ts, but every cell has a light of its
 * own, and every strand carries the signals of the cell it belongs to. See networkShape.ts for the attributes.
 *
 * Excitatory cells are cyan glass with a warm heart and warm signals, inhibitory ones blue glass with blue signals.
 * Colours leave the shaders premultiplied: on dark ground light is added, on light ground tinted glass covers.
 */
import { Color, CustomBlending, InstancedBufferAttribute, InstancedBufferGeometry, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, ShaderMaterial, Vector4, type IUniform } from 'three';
import { readToken } from '../../../styles/tokens.ts';
import type { StagePalette } from '../stage3d/palette.ts';
import { CELL_COUNT, isInhibitory } from './networkModel.ts';
import type { NetworkShape } from './networkShape.ts';
import { CHART_FADE, flashOf, frontOf, heldAt, levelOf, PANEL } from './networkStage.ts';

/** What changes from moment to moment. All materials share it. */
export type NetworkLights = {
  /** For each cell: light of its latest spike, front of its latest signal, front of the one before, and brightness. */
  cells: IUniform<Vector4[]>;
  /** How strongly inhibition holds the excitatory cells back (0–1). */
  held: IUniform<number>;
  /** Left edge of the chart on the screen, from -1 to 1. Everything fades out before it. */
  chart: IUniform<number>;
};

/** Creates the lights of a quiet network. */
export const createNetworkLights = (compact: boolean): NetworkLights => ({
  cells: { value: Array.from({ length: CELL_COUNT }, () => new Vector4(0, 9, 9, 1)) },
  held: { value: 0 },
  chart: { value: 1 - 2 * (PANEL[compact ? 'light' : 'full'].width + PANEL[compact ? 'light' : 'full'].edge) },
});

/** Sets the lights for a moment. */
export function setNetworkLights({ cells, held }: NetworkLights, time: number) {
  held.value = heldAt(time);
  cells.value.forEach((cell, number) => cell.set(flashOf(number, time), frontOf(number, time), frontOf(number, time, 1), levelOf(number, time)));
}

/** Returns the colour of inhibition for the current theme. */
export const inhibitColor = () => new Color(readToken('--scene-inhibit') || '#86a8ff').convertLinearToSRGB();

/** Returns how much is left of a point next to the chart, the same as `clearOfChart` in networkStage.ts. */
const CLEAR = /* glsl */ `
uniform float chart;
float clearOfChart(vec4 seen) { return 1.0 - smoothstep(chart - ${CHART_FADE.toFixed(3)}, chart, seen.x / seen.w); }`;

const VERTEX = /* glsl */ `
${CLEAR}
attribute vec3 aura;
attribute float zone;
attribute float along;
attribute float lane;
uniform vec4 cells[${CELL_COUNT}];
uniform float swell;
varying vec3 vNormal;
varying vec3 vToEye;
varying vec3 vPlace;
varying float vAlong;
varying float vInhibits;
varying float vDepth;
varying vec4 vCell;
varying float vClear;
void main() {
  vec4 seen = modelViewMatrix * vec4(position + aura * swell, 1.0);
  vNormal = normalMatrix * (swell > 0.0 ? aura : normal);
  vToEye = -seen.xyz;
  vPlace = position;
  vAlong = along;
  vInhibits = lane;
  vCell = cells[int(zone + 0.5)];
  /* How much farther away than the middle of the network this is. */
  vDepth = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).z - seen.z;
  gl_Position = projectionMatrix * seen;
  vClear = clearOfChart(gl_Position);
}`;

/* With LIVE, every place says itself how far it is held back, and a strand ends where it has grown to. `vWay` is `vAlong`
   as the light of the body counts it: in a live strand it starts at the surface of the body and not in its middle. */
const SHARED = /* glsl */ `
#ifdef LIVE
varying float held;
varying float grown;
varying float vWay;
/* These strands are seen from near, so the front of a signal is softer. */
#define FRONT 150.0
#else
#define vWay vAlong
#define FRONT 500.0
uniform float held;
#endif
uniform vec3 inhibitColor;
uniform bool glowing;
varying vec3 vNormal;
varying vec3 vToEye;
varying vec3 vPlace;
varying float vAlong;
varying float vInhibits;
varying float vDepth;
varying vec4 vCell;
varying float vClear;

/* Heat of one signal here: a round front and a fading tail. It grows out of the light of the cell body. */
float signalHeat(float front) {
  float behind = front - vAlong;
  float shape = behind < 0.0 ? exp(-behind * behind * FRONT) : exp(-behind / 0.13);
  return shape * smoothstep(0.02, 0.2, front) * smoothstep(-0.02, 0.06, vAlong);
}

/* Heat of this spot: the whole cell body flashes, the light fades along the dendrites, and signals run in the strands. */
float heatHere() {
  float body = vCell.x * (vWay > 0.0 ? exp(-vWay * 9.0) : exp(vWay * 0.75));
  return min(max(body, max(signalHeat(vCell.y), signalHeat(vCell.z))), 1.0);
}

/* Brightness: that of the cell, less in the depth of the room, and less in the strands, so that the cells stand out. */
float levelHere() {
  return vCell.w * mix(1.15, 0.42, smoothstep(-3.5, 5.0, vDepth)) * mix(1.0, 0.62, smoothstep(0.03, 0.2, vWay));
}

/* How much inhibition holds this spot back. */
float heldHere() {
  return held * (1.0 - vInhibits) * (vWay > 0.0 ? exp(-vWay * 4.0) : exp(vWay * 0.6));
}`;

const GLASS_FRAGMENT = /* glsl */ `
${SHARED}
uniform vec3 bodyColors[2];
uniform vec3 rimColors[2];
uniform vec3 hotColors[2];
uniform vec3 tintColor;
uniform vec3 coreColor;
uniform float density;

void main() {
#ifdef LIVE
  if (vAlong > grown) discard;
#endif
  int kind = vInhibits > 0.5 ? 1 : 0;
  vec3 bodyColor = kind == 1 ? bodyColors[1] : bodyColors[0];
  vec3 rimColor = kind == 1 ? rimColors[1] : rimColors[0];
  vec3 hotColor = kind == 1 ? hotColors[1] : hotColors[0];
  vec3 normal = normalize(vNormal);
  vec3 toEye = normalize(vToEye);
  float facing = abs(dot(normal, toEye));
  float rim = pow(1.0 - facing, 2.1);
  /* Slow waves of light in the glass, for the uneven glow of living matter. */
  float grain = 0.5 + 0.25 * sin(vPlace.x * 5.3 + sin(vPlace.y * 4.1) * 1.4) + 0.25 * sin(vPlace.y * 6.7 + vPlace.z * 5.9);
  vec3 edge = mix(tintColor, rimColor, smoothstep(-0.75, 0.5, normal.y + (grain - 0.5) * 0.4));
  /* The far ends of the dendrites turn violet. */
  edge = mix(edge, tintColor, 0.55 * smoothstep(0.8, 3.0, -vAlong));
  vec3 halfway = normalize(toEye + normalize(vec3(-0.45, 0.8, 0.55)));
  float lit = max(dot(normal, halfway), 0.0);
  float shine = pow(lit, 60.0) * 0.75 + pow(lit, 9.0) * 0.12;
  float level = levelHere();
  float heat = heatHere();
  float hot = heat * (0.45 + 0.55 * facing);
  float quieted = heldHere();
  /* A faint light in the heart of the cell shows its kind even at rest. */
  float heart = facing * facing * exp(-abs(vWay) * 7.0);

  if (glowing) {
    vec3 light = bodyColor * density * (0.2 + 0.95 * grain * facing) + edge * (rim * 1.25 + density * 0.16 * grain) + vec3(0.85, 0.95, 1.0) * shine;
    light += hotColor * heart * 0.2 * (1.0 - quieted);
    light = mix(light, light * 0.45 + inhibitColor * (0.1 + rim * 0.5), quieted * 0.75) * level;
    light = mix(light, hotColor * (0.5 + 0.5 * facing), min(hot * 1.15, 0.92)) + coreColor * pow(heat, 8.0) * facing * facing * 0.22;
    gl_FragColor = vec4(light, clamp(density * 0.7 + rim * 0.35, 0.0, 0.92)) * vClear;
  } else {
    float strength = clamp(level, 0.0, 2.0);
    vec3 shade = mix(mix(vec3(1.0), bodyColor, 0.55 + 0.45 * grain), edge * 0.82, clamp(rim * 1.25 + (strength - 1.0) * 0.28, 0.0, 1.0));
    shade = mix(shade, hotColor, heart * 0.22);
    shade = mix(shade, inhibitColor, quieted * 0.4);
    shade = mix(shade, hotColor, clamp(hot * 1.5, 0.0, 1.0));
    shade = mix(shade, coreColor, pow(heat, 6.0) * facing * 0.4);
    float cover = clamp((density * (0.55 + 0.3 * grain) + rim * 0.95) * mix(0.3, 1.0, min(strength, 1.0)) + hot * 0.7, 0.0, 0.97);
    float gleam = shine * 0.8 * min(strength, 1.0) * (1.0 - cover);
    gl_FragColor = vec4(shade * cover + vec3(shine * 0.35 * cover + gleam), min(cover + gleam, 1.0)) * vClear;
  }
}`;

const HALO_FRAGMENT = /* glsl */ `
${SHARED}
uniform vec3 haloColors[2];
uniform vec3 hotColors[2];
uniform float strength;
void main() {
#ifdef LIVE
  if (vAlong > grown) discard;
#endif
  vec3 haloColor = vInhibits > 0.5 ? haloColors[1] : haloColors[0];
  vec3 hotColor = vInhibits > 0.5 ? hotColors[1] : hotColors[0];
  float reach = length(vNormal);
  float facing = abs(dot(vNormal / max(reach, 0.001), normalize(vToEye)));
  float soft = facing * facing * facing * min(reach, 1.0);
  float heat = heatHere();
  float quieted = heldHere();
  vec3 calm = mix(haloColor, inhibitColor, quieted);
  float light = soft * strength * levelHere() * (1.0 + quieted * 1.4);
  float warm = soft * heat * strength * 2.4;
  if (glowing) gl_FragColor = vec4(calm * light * (1.0 - 0.85 * heat) + hotColor * warm, 0.0) * vClear;
  else {
    float cover = clamp(light * 0.8 + warm * 0.6, 0.0, 0.8);
    gl_FragColor = vec4(mix(calm, hotColor, warm / max(light + warm, 0.001)) * cover, cover) * vClear;
  }
}`;

/** How premultiplied colours meet what lies behind them. */
const PREMULTIPLIED = {
  transparent: true,
  premultipliedAlpha: true,
  blending: CustomBlending,
  blendSrc: OneFactor,
  blendDst: OneMinusSrcAlphaFactor,
  depthWrite: false,
} as const;

/** Takes the place of the vertex shaders for a network with lights of another kind, and sets LIVE in the others. */
export interface LiveShaders {
  limb: string;
  sign: string;
  /** Size of a sign, given the radius of a cell body as 1. */
  signSize: number;
}

/** Creates the glass and the halo of the network. `lights` are the uniforms that the vertex shaders read. */
export function createNetworkMaterials(lights: Record<string, IUniform>, palette: StagePalette, inhibit: Color, live?: LiveShaders) {
  const { body, rim, primary, secondary, signal, signalCore, glowing } = palette;
  const hotColors = [signal, glowing ? inhibit.clone().lerp(primary, 0.12) : inhibit];
  const shared = { ...lights, inhibitColor: { value: inhibit }, glowing: { value: glowing }, hotColors: { value: hotColors } };
  const own = live && { vertexShader: live.limb, defines: { LIVE: '' } };
  return {
    glass: new ShaderMaterial({
      ...PREMULTIPLIED,
      vertexShader: VERTEX,
      ...own,
      fragmentShader: GLASS_FRAGMENT,
      uniforms: {
        ...shared,
        swell: { value: 0 },
        bodyColors: { value: [body.clone().lerp(primary, 0.25), body.clone().lerp(inhibit, glowing ? 0.4 : 0.35)] },
        rimColors: { value: [rim.clone().lerp(primary, 0.4), inhibit.clone().lerp(rim, 0.2)] },
        tintColor: { value: secondary },
        coreColor: { value: signalCore },
        density: { value: glowing ? 0.36 : 0.52 },
      },
    }),
    halo: new ShaderMaterial({
      ...PREMULTIPLIED,
      vertexShader: VERTEX,
      ...own,
      fragmentShader: HALO_FRAGMENT,
      uniforms: { ...shared, swell: { value: 0.2 }, haloColors: { value: [primary, inhibit] }, strength: { value: glowing ? 0.12 : 0.08 } },
    }),
  };
}

const SIGN_VERTEX = /* glsl */ `
${CLEAR}
attribute vec4 spot;
attribute vec2 sign;
uniform vec4 cells[${CELL_COUNT}];
uniform float lift;
varying vec2 vCorner;
varying float vInhibits;
varying float vLevel;
varying float vClear;
void main() {
  vCorner = position.xy * 2.0;
  vInhibits = sign.y;
  vec4 cell = cells[int(sign.x + 0.5)];
  vLevel = cell.w;
  vec4 seen = modelViewMatrix * vec4(spot.xyz, 1.0);
  /* In front of the cell's own body, but behind whatever stands before the cell. */
  seen.xyz *= 1.0 - lift / length(seen.xyz);
  seen.xy += vCorner * spot.w;
  gl_Position = projectionMatrix * seen;
  /* The whole sign fades at once. */
  vClear = clearOfChart(projectionMatrix * modelViewMatrix * vec4(spot.xyz, 1.0));
}`;

const SIGN_FRAGMENT = /* glsl */ `
uniform vec3 discColor;
uniform vec3 inkColors[2];
varying vec2 vCorner;
varying float vInhibits;
varying float vLevel;
varying float vClear;

/* Returns 1 inside a shape and 0 outside, given the distance to its edge, with a smooth edge one pixel wide. */
float fill(float outside) {
  return clamp(0.5 - outside / max(fwidth(outside), 0.0001), 0.0, 1.0);
}

/* Distance to a bar with round ends. */
float bar(vec2 place, float reach) {
  return length(vec2(max(abs(place.x) - reach, 0.0), place.y)) - 0.12;
}

void main() {
  vec3 ink = vInhibits > 0.5 ? inkColors[1] : inkColors[0];
  float away = length(vCorner);
  float glyph = bar(vCorner, 0.4);
  if (vInhibits < 0.5) glyph = min(glyph, bar(vCorner.yx, 0.4));
  float disc = fill(away - 0.94) * 0.78;
  float ring = fill(abs(away - 0.88) - 0.055);
  float mark = max(fill(glyph), ring * 0.75);
  float alpha = max(disc, mark) * clamp(vLevel, 0.45, 1.0) * vClear;
  gl_FragColor = vec4(mix(discColor, ink, mark) * alpha, alpha);
}`;

/** Creates the plus and minus signs inside the cells, all in one piece. They always face the viewer. */
export function createSigns(
  lights: Record<string, IUniform>, palette: StagePalette, inhibit: Color, shape: Pick<NetworkShape, 'cells' | 'radius'>,
  isMinus: (cell: number) => boolean = isInhibitory, live?: LiveShaders,
) {
  const plane = new PlaneGeometry(1, 1);
  const geometry = new InstancedBufferGeometry();
  geometry.index = plane.index;
  geometry.setAttribute('position', plane.getAttribute('position'));
  geometry.setAttribute('spot', new InstancedBufferAttribute(new Float32Array(shape.cells.flatMap((place) => [...place, shape.radius * (live?.signSize ?? 0.66)])), 4));
  geometry.setAttribute('sign', new InstancedBufferAttribute(new Float32Array(shape.cells.flatMap((_, cell) => [cell, isMinus(cell) ? 1 : 0])), 2));
  geometry.instanceCount = shape.cells.length;
  const { glowing, ground, signal, signalCore, middle } = palette;
  const material = new ShaderMaterial({
    ...PREMULTIPLIED,
    vertexShader: live?.sign ?? SIGN_VERTEX,
    fragmentShader: SIGN_FRAGMENT,
    uniforms: {
      ...lights,
      lift: { value: shape.radius * 3.5 },
      discColor: { value: glowing ? ground : middle },
      inkColors: { value: glowing ? [signal.clone().lerp(signalCore, 0.45), inhibit.clone().lerp(signalCore, 0.35)] : [signal.clone().multiplyScalar(0.66), inhibit] },
    },
  });
  return { geometry, material };
}
