/**
 * Plus and minus signs that always face the viewer and stand upright. All signs of a group are drawn in a single call.
 */
import { useEffect, useMemo, useState } from 'react';
import { CustomBlending, InstancedBufferAttribute, InstancedBufferGeometry, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, ShaderMaterial, type Color } from 'three';
import type { Spot } from './cameraPath.ts';
import { useMoment } from './moment.ts';

export interface Sign {
  at: Spot;
  kind: '+' | '−';
  /** Half the length of its strokes, and how far it stands in front of `at`, towards the viewer. */
  size: number;
  before: number;
}

const VERTEX = /* glsl */ `
attribute vec4 spot;
attribute vec3 look;
varying vec2 vCorner;
varying float vPlus;
varying float vStrength;
uniform float strengths[8];
void main() {
  vCorner = position.xy * 3.2;
  vPlus = look.x;
  vStrength = strengths[int(look.z + 0.5)];
  vec4 seen = modelViewMatrix * vec4(spot.xyz, 1.0);
  seen.xyz += normalize(-seen.xyz) * look.y;
  seen.xy += vCorner * spot.w;
  gl_Position = projectionMatrix * seen;
}`;

const FRAGMENT = /* glsl */ `
uniform vec3 ink;
uniform vec3 shade;
varying vec2 vCorner;
varying float vPlus;
varying float vStrength;
/* Distance to a stroke with round ends that lies along the first axis. */
float stroke(vec2 p) {
  return length(vec2(max(abs(p.x) - 0.82, 0.0), p.y)) - 0.18;
}
void main() {
  float distance = stroke(vCorner);
  if (vPlus > 0.5) distance = min(distance, stroke(vCorner.yx));
  /* One pixel. The change of the distance itself is zero in places where the two strokes meet. */
  float soft = length(vec2(dFdx(vCorner.x), dFdy(vCorner.x)));
  float sign = 1.0 - smoothstep(-soft, soft, distance);
  /* A soft shade keeps the sign readable on a bright ending. */
  float behind = 0.6 * (1.0 - smoothstep(-0.1, 0.5, distance));
  float cover = max(sign, behind) * vStrength;
  gl_FragColor = vec4(mix(shade, ink, sign) * cover, cover);
}`;

/** Fills in how visible each sign is. */
function setStrengths(strengths: number[], count: number, strength: (index: number) => number) {
  for (let index = 0; index < count; index += 1) strengths[index] = strength(index);
}

interface SignsProps {
  /** At most eight. Must be stable. */
  signs: readonly Sign[];
  ink: Color;
  /** Colour of the soft shade behind the signs. */
  shade: Color;
  /** Returns how visible a sign is at a moment (0–1). */
  strength: (index: number, time: number) => number;
  order: number;
}

/** Draws the signs. */
export function Signs({ signs, ink, shade, strength, order }: SignsProps) {
  const [strengths] = useState(() => Array<number>(8).fill(1));
  const geometry = useMemo(() => {
    const plane = new PlaneGeometry(1, 1);
    const result = new InstancedBufferGeometry();
    result.index = plane.index;
    result.setAttribute('position', plane.getAttribute('position'));
    result.setAttribute('spot', new InstancedBufferAttribute(new Float32Array(signs.flatMap(({ at, size }) => [...at, size])), 4));
    result.setAttribute('look', new InstancedBufferAttribute(new Float32Array(signs.flatMap(({ kind, before }, index) => [kind === '+' ? 1 : 0, before, index])), 3));
    result.instanceCount = signs.length;
    return result;
  }, [signs]);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        transparent: true,
        depthWrite: false,
        premultipliedAlpha: true,
        blending: CustomBlending,
        blendSrc: OneFactor,
        blendDst: OneMinusSrcAlphaFactor,
        uniforms: { ink: { value: ink }, shade: { value: shade }, strengths: { value: strengths } },
      }),
    [ink, shade, strengths],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);
  useMoment((time) => setStrengths(strengths, signs.length, (index) => strength(index, time)));
  return <mesh geometry={geometry} material={material} renderOrder={order} frustumCulled={false} />;
}
