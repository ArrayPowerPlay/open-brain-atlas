/**
 * Light for the network that the visitor wires. The glass is that of the lesson "Neurons firing together"; here every
 * cell and every strand has values of its own, more than fit into plain shader variables, so they travel in a small
 * texture. Column = number of the part (the attribute `zone`), first the cells, then the strands.
 */
import { DataTexture, FloatType, NearestFilter, RGBAFormat, ShaderMaterial, type Color, type IUniform } from 'three';
import { createNetworkMaterials, createSigns, type LiveShaders } from '../../lessons/scenes/networkMaterials.ts';
import type { StagePalette } from '../../lessons/stage3d/palette.ts';
import { variantOf, type WiringShape } from './wiringShape.ts';

/** What one part of the network shows. */
export interface PartLight {
  /** Light of the cell body it belongs to (0–1). */
  flash: number;
  /** How far the latest two signals have come along a strand; far beyond 1 for none. */
  front: number;
  frontBefore: number;
  /** Brightness, 1 is normal. */
  level: number;
  /** How far the cell is held back (0–1). */
  held: number;
  /** How far a strand has grown (0–1). */
  grown: number;
  /** How much of the part can be seen (0–1). */
  shown: number;
  /** Share of a strand that lies inside the body it leaves, 0 for cells. */
  root: number;
}

/** Reads the values of a part. */
const READ = /* glsl */ `
uniform highp sampler2D parts;
vec4 partValue(float zone, int row) { return texelFetch(parts, ivec2(int(zone + 0.5), row), 0); }`;

/** How much brighter a strand is than the neuron that it leaves, so that it stands out among the dendrites. */
const STRANDS = 2;

const LIMB = /* glsl */ `
${READ}
attribute vec3 aura;
attribute float zone;
attribute float along;
attribute float lane;
uniform float swell;
varying vec3 vNormal;
varying vec3 vToEye;
varying vec3 vPlace;
varying float vAlong;
varying float vInhibits;
varying float vDepth;
varying vec4 vCell;
varying float vClear;
varying float held;
varying float grown;
varying float vWay;
void main() {
  vec4 seen = modelViewMatrix * vec4(position + aura * swell, 1.0);
  vNormal = normalMatrix * (swell > 0.0 ? aura : normal);
  vToEye = -seen.xyz;
  vPlace = position;
  vAlong = along;
  vInhibits = lane;
  vCell = partValue(zone, 0);
  vec4 more = partValue(zone, 1);
  held = more.x;
  /* The ending belongs to a strand that is almost there. */
  grown = more.y > 0.985 ? 2.0 : more.y;
  vClear = more.z;
  /* The strands are what the visitor makes, so the dendrites step back towards their tips. */
  vWay = along > 0.0 ? max(along - more.w, 0.0) : along;
  vCell.w *= along > 0.0 ? mix(1.0, ${STRANDS.toFixed(1)}, smoothstep(0.02, 0.22, vWay)) : mix(1.0, 0.55, smoothstep(0.4, 2.0, -along));
  vDepth = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).z - seen.z;
  gl_Position = projectionMatrix * seen;
}`;

const SIGN = /* glsl */ `
${READ}
attribute vec4 spot;
attribute vec2 sign;
uniform float lift;
varying vec2 vCorner;
varying float vInhibits;
varying float vLevel;
varying float vClear;
void main() {
  vCorner = position.xy * 2.0;
  vInhibits = sign.y;
  vLevel = partValue(sign.x, 0).w;
  vClear = partValue(sign.x, 1).z;
  vec4 seen = modelViewMatrix * vec4(spot.xyz, 1.0);
  seen.xyz *= 1.0 - lift / length(seen.xyz);
  seen.xy += vCorner * spot.w;
  gl_Position = projectionMatrix * seen;
}`;

const LIVE: Omit<LiveShaders, 'signSize'> = { limb: LIMB, sign: SIGN };

/** The values of all parts, and the texture that hands them to the graphics card. */
export class PartLights {
  readonly uniforms: Record<string, IUniform>;
  private readonly texture: DataTexture;
  private readonly values: Float32Array;
  private readonly count: number;

  constructor(count: number) {
    this.count = count;
    this.values = new Float32Array(count * 2 * 4);
    this.texture = new DataTexture(this.values, count, 2, RGBAFormat, FloatType);
    this.texture.minFilter = this.texture.magFilter = NearestFilter;
    this.uniforms = { parts: { value: this.texture } };
  }

  /** Sets one part. */
  set(part: number, { flash, front, frontBefore, level, held, grown, shown, root }: PartLight) {
    const { values } = this;
    const first = part * 4;
    values[first] = flash;
    values[first + 1] = front;
    values[first + 2] = frontBefore;
    values[first + 3] = level;
    const second = first + this.count * 4;
    values[second] = held;
    values[second + 1] = grown;
    values[second + 2] = shown;
    values[second + 3] = root;
  }

  /** Sends the values off. Call it once all parts are set. */
  send() {
    this.texture.needsUpdate = true;
  }

  dispose() {
    this.texture.dispose();
  }
}

/** Creates all materials of the network, and the signs in its cells. */
export function createWiringMaterials(lights: PartLights, palette: StagePalette, inhibit: Color, shape: WiringShape) {
  const live = { ...LIVE, signSize: shape.signSize };
  const signs = createSigns(lights.uniforms, palette, inhibit, shape, (cell) => cell % variantOf(1, 0) === 1, live);
  // Only the nearest glass is meant to show. Parts that fade away stop hiding others halfway.
  const depth = new ShaderMaterial({
    vertexShader: LIMB,
    fragmentShader: 'varying float vAlong; varying float grown; varying float vClear; void main() { if (vAlong > grown || vClear < 0.5) discard; gl_FragColor = vec4(0.0); }',
    uniforms: { ...lights.uniforms, swell: { value: 0 } },
    colorWrite: false,
    transparent: true,
  });
  return { ...createNetworkMaterials(lights.uniforms, palette, inhibit, live), depth, signs };
}
