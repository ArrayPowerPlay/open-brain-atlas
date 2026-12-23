/**
 * Small round lights that always face the viewer: dust, sparks and glowing points. All lights of one group are drawn in
 * a single call.
 */
import { useEffect, useMemo, useState } from 'react';
import {
  CustomBlending, InstancedBufferAttribute, InstancedBufferGeometry, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, ShaderMaterial, type Color,
} from 'three';
import type { Spot } from './cameraPath.ts';
import type { StagePalette } from './palette.ts';
import { useMoment } from './moment.ts';

export interface Sprite {
  at: Spot;
  /** Radius in scene units, at which the light has faded to nothing. */
  size: number;
  color: Color;
  /** 0 hides it, 1 shows it fully. */
  strength: number;
}

const VERTEX = /* glsl */ `
attribute vec4 spot;
attribute vec4 tone;
varying vec2 vCorner;
varying vec4 vTone;
void main() {
  vCorner = position.xy * 2.0;
  vTone = tone;
  vec4 seen = modelViewMatrix * vec4(spot.xyz, 1.0);
  seen.xy += vCorner * spot.w;
  gl_Position = projectionMatrix * seen;
}`;

const FRAGMENT = /* glsl */ `
uniform bool glowing;
uniform float core;
varying vec2 vCorner;
varying vec4 vTone;
void main() {
  float distance = length(vCorner);
  if (distance > 1.0 || vTone.a <= 0.0) discard;
  float fade = 1.0 - distance;
  float light = (fade * fade * 0.55 + smoothstep(core, core * 0.45, distance)) * vTone.a;
  vec3 color = mix(vTone.rgb, vec3(1.0), glowing ? smoothstep(core, 0.0, distance) * 0.55 : 0.0);
  gl_FragColor = glowing ? vec4(color * light, 0.0) : vec4(color * min(light, 1.0), min(light, 1.0));
}`;

/** The lights of one group and the buffers that hand them to the graphics card. */
class Cloud {
  readonly geometry = new InstancedBufferGeometry();
  private readonly sprites: Sprite[];
  private readonly spot: InstancedBufferAttribute;
  private readonly tone: InstancedBufferAttribute;

  constructor(count: number, color: Color) {
    const plane = new PlaneGeometry(1, 1);
    this.sprites = Array.from({ length: count }, () => ({ at: [0, 0, 0], size: 0, color, strength: 0 }));
    this.spot = new InstancedBufferAttribute(new Float32Array(count * 4), 4);
    this.tone = new InstancedBufferAttribute(new Float32Array(count * 4), 4);
    this.geometry.index = plane.index;
    this.geometry.setAttribute('position', plane.getAttribute('position'));
    this.geometry.setAttribute('spot', this.spot);
    this.geometry.setAttribute('tone', this.tone);
    this.geometry.instanceCount = count;
  }

  /** Lets `update` change the lights, then copies them to the buffers. */
  apply(update: (sprites: Sprite[]) => void) {
    update(this.sprites);
    this.sprites.forEach(({ at, size, color, strength }, index) => {
      this.spot.setXYZW(index, ...at, size);
      this.tone.setXYZW(index, color.r, color.g, color.b, strength);
    });
    this.spot.needsUpdate = true;
    this.tone.needsUpdate = true;
  }
}

interface SpritesProps {
  /** Number of lights. It must not change. */
  count: number;
  palette: StagePalette;
  /** Fills in all lights for a moment. The array holds the lights of the last call; change them in place. */
  update: (sprites: Sprite[], time: number) => void;
  /** Radius of the bright middle as a share of the size. */
  core?: number;
  /** Whether things in front hide the lights. */
  hideable?: boolean;
  order: number;
}

/** Draws a group of lights that is set anew for every moment. */
export function Sprites({ count, palette, update, core = 0.25, hideable = true, order }: SpritesProps) {
  // A new palette needs no new buffers: `update` sets the colours.
  const [cloud] = useState(() => new Cloud(count, palette.primary));
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        transparent: true,
        depthWrite: false,
        depthTest: hideable,
        premultipliedAlpha: true,
        blending: CustomBlending,
        blendSrc: OneFactor,
        blendDst: OneMinusSrcAlphaFactor,
        uniforms: { glowing: { value: palette.glowing }, core: { value: core } },
      }),
    [palette, core, hideable],
  );
  useEffect(() => () => cloud.geometry.dispose(), [cloud]);
  useEffect(() => () => material.dispose(), [material]);
  useMoment((time) => cloud.apply((sprites) => update(sprites, time)));

  return <mesh geometry={cloud.geometry} material={material} renderOrder={order} frustumCulled={false} />;
}
