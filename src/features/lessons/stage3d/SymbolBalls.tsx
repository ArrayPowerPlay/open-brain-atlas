/**
 * Glowing glass balls that carry a sign, such as ions with their chemical symbol, and signs that float on their own.
 * Each one is a flat square that the graphics card paints as a ball, so a whole group costs one draw call and hardly any
 * triangles. The signs always face the viewer and stay sharp.
 */
import { useThree } from '@react-three/fiber';
import { useEffect, useMemo, useState } from 'react';
import {
  CanvasTexture, CustomBlending, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, OneFactor,
  OneMinusSrcAlphaFactor, PlaneGeometry, ShaderMaterial, Vector3, type Color, type Texture,
} from 'three';
import { readToken } from '../../../styles/tokens.ts';
import { useMoment } from './moment.ts';
import type { StagePalette } from './palette.ts';

/** A sign: its letters, and what is written small and raised behind them. */
export interface Symbol {
  text: string;
  raised?: string;
}

export interface SymbolBall {
  x: number;
  y: number;
  z: number;
  radius: number;
  color: Color;
  /** Index of the sign, or -1 for a plain ball. */
  symbol: number;
  /** Brightness: 1 is normal. Darker balls sink into the ground colour but keep hiding what is behind them. */
  level: number;
  /** 0 hides it, 1 shows it fully. */
  strength: number;
  /** Draws only the sign, in the colour of the ball. */
  bare: boolean;
}

/** Width and height of the picture of one sign in pixels. */
const CELL = 256;
/** The square around a ball reaches this far beyond it, to leave room for its light. */
const ROOM = 1.7;

/** Paints all signs side by side, white on black. */
function paint(context: CanvasRenderingContext2D, symbols: readonly Symbol[]) {
  const family = readToken('--font-body') || 'sans-serif';
  context.fillStyle = '#000';
  context.fillRect(0, 0, CELL * symbols.length, CELL);
  context.fillStyle = '#fff';
  context.textBaseline = 'alphabetic';
  symbols.forEach(({ text, raised = '' }, index) => {
    const size = raised ? 128 : 220;
    const [large, small] = [`600 ${size}px ${family}`, `700 ${size * 0.74}px ${family}`];
    context.font = small;
    const extra = raised ? context.measureText(raised).width : 0;
    context.font = large;
    const width = context.measureText(text).width;
    // The raised sign weighs less, so the letters stay nearly in the middle.
    const left = CELL * (index + 0.5) - (width + extra) / 2;
    const base = CELL / 2 + size * 0.36;
    context.fillText(text, left, base);
    context.font = small;
    context.fillText(raised, left + width, base - size * 0.3);
  });
}

/** Returns the picture of all signs. It is painted again once the font has arrived. */
function useSigns(symbols: readonly Symbol[]): Texture {
  const { invalidate } = useThree();
  const { texture, context } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = CELL * symbols.length;
    canvas.height = CELL;
    const drawing = canvas.getContext('2d')!;
    paint(drawing, symbols);
    const picture = new CanvasTexture(canvas);
    picture.minFilter = LinearMipmapLinearFilter;
    picture.magFilter = LinearFilter;
    picture.anisotropy = 4;
    return { texture: picture, context: drawing };
  }, [symbols]);
  useEffect(() => {
    let gone = false;
    const family = readToken('--font-body') || 'sans-serif';
    void Promise.all(['600', '700'].map((weight) => document.fonts.load(`${weight} 100px ${family}`, 'NaK'))).then(() => {
      if (gone) return;
      paint(context, symbols);
      texture.needsUpdate = true;
      invalidate();
    });
    return () => {
      gone = true;
      texture.dispose();
    };
  }, [texture, context, symbols, invalidate]);
  return texture;
}

const VERTEX = /* glsl */ `
attribute vec4 spot;
attribute vec3 tone;
attribute vec4 look;
varying vec2 vCorner;
varying vec3 vTone;
varying vec4 vLook;
void main() {
  vCorner = position.xy * 2.0 * ${ROOM.toFixed(1)};
  vTone = tone;
  vLook = look;
  vec4 seen = modelViewMatrix * vec4(spot.xyz, 1.0);
  seen.xy += vCorner * spot.w;
  gl_Position = projectionMatrix * seen;
}`;

const FRAGMENT = /* glsl */ `
uniform sampler2D signs;
uniform float count;
uniform bool glowing;
uniform bool solid;
uniform vec3 ground;
varying vec2 vCorner;
varying vec3 vTone;
varying vec4 vLook; /* sign, level, strength, bare */
float signHere(vec2 at) {
  if (vLook.x < -0.5 || abs(at.x) > 0.98 || abs(at.y) > 0.98) return 0.0;
  return texture2D(signs, vec2((vLook.x + at.x * 0.5 + 0.5) / count, at.y * 0.5 + 0.5)).r;
}
void main() {
  float strength = vLook.z;
  if (strength <= 0.003) discard;
  float level = vLook.y;
  float away = length(vCorner);
  if (vLook.w > 0.5) {
    if (solid) discard;
    float mark = signHere(vCorner) * strength;
    float mist = glowing ? exp(-away * away * 3.0) * 0.1 * strength : 0.0;
    gl_FragColor = vec4(vTone * (mark + mist), mark);
    return;
  }
  float edge = fwidth(away) * 0.9;
  float inside = 1.0 - smoothstep(1.0 - edge, 1.0 + edge, away);
  if (solid && inside < 0.5) discard;
  float depth = sqrt(max(0.0, 1.0 - away * away));
  vec3 normal = vec3(vCorner, depth);
  float rim = pow(1.0 - depth, 1.7);
  float above = 0.5 + 0.5 * normal.y;
  float gleam = pow(max(dot(normal, normalize(vec3(-0.45, 0.75, 0.5))), 0.0), 45.0);
  /* Light that has crossed the ball gathers on the far side, as in a drop of glass. */
  float gathered = pow(max(dot(normal, normalize(vec3(0.35, -0.8, 0.45))), 0.0), 5.0);
  float mark = signHere(vCorner) * inside;
  vec3 color;
  if (glowing) {
    color = vTone * (0.2 + 0.14 * above + 0.3 * gathered) + mix(vTone, vec3(1.0), 0.3 * above) * rim * 1.05 + vec3(1.0) * gleam * 0.55;
    color = mix(color, mix(vTone, vec3(1.0), 0.84), mark);
  } else {
    color = mix(vec3(1.0), vTone, 0.17 + 0.13 * (1.0 - above) + 0.75 * rim) + vec3(1.0) * gleam * 0.5;
    color = mix(color, vTone * 0.82, mark);
  }
  color = mix(ground, color, clamp(level, 0.0, 1.0)) * (glowing ? max(level, 1.0) : 1.0);
  float around = max(0.0, 1.0 - (away - 1.0) / ${(ROOM - 1).toFixed(1)});
  float halo = (1.0 - inside) * around * around * around * (glowing ? 0.36 : 0.2) * level;
  gl_FragColor = vec4(color * inside + vTone * halo, inside + (glowing ? 0.0 : halo)) * strength;
}`;

/** The balls of one group, and the buffers that hand them to the graphics card. */
class Group {
  readonly geometry = new InstancedBufferGeometry();
  private readonly balls: SymbolBall[];
  private readonly order: number[];
  private readonly distance: Float32Array;
  private readonly spot: InstancedBufferAttribute;
  private readonly tone: InstancedBufferAttribute;
  private readonly look: InstancedBufferAttribute;

  constructor(count: number, color: Color) {
    const plane = new PlaneGeometry(1, 1);
    this.balls = Array.from({ length: count }, () => ({ x: 0, y: 0, z: 0, radius: 0, color, symbol: -1, level: 1, strength: 0, bare: false }));
    this.order = Array.from({ length: count }, (_, index) => index);
    this.distance = new Float32Array(count);
    this.spot = new InstancedBufferAttribute(new Float32Array(count * 4), 4);
    this.tone = new InstancedBufferAttribute(new Float32Array(count * 3), 3);
    this.look = new InstancedBufferAttribute(new Float32Array(count * 4), 4);
    this.geometry.index = plane.index;
    this.geometry.setAttribute('position', plane.getAttribute('position'));
    this.geometry.setAttribute('spot', this.spot);
    this.geometry.setAttribute('tone', this.tone);
    this.geometry.setAttribute('look', this.look);
    this.geometry.instanceCount = count;
  }

  /** Lets `update` change the balls, then copies them to the buffers, the farthest from the viewer first. */
  apply(update: (balls: SymbolBall[]) => void, eye: Vector3) {
    update(this.balls);
    this.balls.forEach(({ x, y, z }, index) => {
      this.distance[index] = (x - eye.x) ** 2 + (y - eye.y) ** 2 + (z - eye.z) ** 2;
    });
    this.order.sort((a, b) => this.distance[b]! - this.distance[a]!);
    this.order.forEach((from, to) => {
      const { x, y, z, radius, color, symbol, level, strength, bare } = this.balls[from]!;
      this.spot.setXYZW(to, x, y, z, radius);
      this.tone.setXYZ(to, color.r, color.g, color.b);
      this.look.setXYZW(to, symbol, level, strength, bare ? 1 : 0);
    });
    this.spot.needsUpdate = this.tone.needsUpdate = this.look.needsUpdate = true;
  }
}

interface SymbolBallsProps {
  /** Number of balls. It must not change. */
  count: number;
  palette: StagePalette;
  /** All signs that occur. Must be the same list on every render. */
  symbols: readonly Symbol[];
  /** Fills in all balls for a moment. The array holds the balls of the last call; change them in place. */
  update: (balls: SymbolBall[], time: number) => void;
  /** Drawing order. The balls then hide glass that is drawn later and lies behind them. */
  order: number;
}

/** Draws a group of balls that is set anew for every moment. Takes two draw calls: the picture, then its depth. */
export function SymbolBalls({ count, palette, symbols, update, order }: SymbolBallsProps) {
  const [group] = useState(() => new Group(count, palette.primary));
  const signs = useSigns(symbols);
  const [picture, depth] = useMemo(
    () =>
      [false, true].map(
        (solid) =>
          new ShaderMaterial({
            vertexShader: VERTEX,
            fragmentShader: FRAGMENT,
            transparent: true,
            depthWrite: solid,
            colorWrite: !solid,
            premultipliedAlpha: true,
            blending: CustomBlending,
            blendSrc: OneFactor,
            blendDst: OneMinusSrcAlphaFactor,
            uniforms: {
              signs: { value: signs }, count: { value: symbols.length }, glowing: { value: palette.glowing }, solid: { value: solid },
              ground: { value: palette.middle },
            },
          }),
      ) as [ShaderMaterial, ShaderMaterial],
    [palette, signs, symbols],
  );
  useEffect(() => () => group.geometry.dispose(), [group]);
  useEffect(
    () => () => {
      picture.dispose();
      depth.dispose();
    },
    [picture, depth],
  );
  const { camera } = useThree();
  useMoment((time) => group.apply((balls) => update(balls, time), camera.position));
  return (
    <>
      <mesh geometry={group.geometry} material={picture} renderOrder={order} frustumCulled={false} />
      <mesh geometry={group.geometry} material={depth} renderOrder={order + 0.5} frustumCulled={false} />
    </>
  );
}
