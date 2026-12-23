/**
 * The cut edge of a cell membrane: a band that shows its two layers of round heads with thin tails in between, as in a
 * picture from an electron microscope. A band consists of strips along middle lines that may move with every picture.
 */
import { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, DynamicDrawUsage, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial } from 'three';
import type { Lights } from './glowMaterials.ts';
import type { StagePalette } from './palette.ts';

/** Thickness of the band in scene units. */
export const THICKNESS = 0.17;

/** A point on the middle line of a strip. */
export interface CutPoint {
  x: number;
  y: number;
  z: number;
  /** Distance along the strip, which places the heads. */
  reach: number;
  /** What a passing signal sees here, see glowMaterials.ts. */
  along: number;
}

/** The strips of one cell. All have a fixed number of points; `set` moves a strip, and `upload` hands all of them over. */
export class MembraneCut {
  readonly geometry = new BufferGeometry();
  private readonly starts: number[] = [];
  private readonly position: BufferAttribute;
  private readonly across: BufferAttribute;
  private readonly reach: BufferAttribute;
  private readonly along: BufferAttribute;
  private readonly lengths: readonly number[];

  constructor(lengths: readonly number[]) {
    this.lengths = lengths;
    const total = lengths.reduce((sum, length) => sum + length, 0) * 2;
    const create = (size: number) => new BufferAttribute(new Float32Array(total * size), size).setUsage(DynamicDrawUsage);
    [this.position, this.across, this.reach, this.along] = [create(3), create(1), create(1), create(1)];
    const index: number[] = [];
    let start = 0;
    for (const length of lengths) {
      this.starts.push(start);
      for (let item = 0; item < length; item += 1) {
        this.across.setX(start + item * 2, -1);
        this.across.setX(start + item * 2 + 1, 1);
        if (item > 0) index.push(start + item * 2 - 2, start + item * 2 - 1, start + item * 2, start + item * 2, start + item * 2 - 1, start + item * 2 + 1);
      }
      start += length * 2;
    }
    this.geometry.setAttribute('position', this.position);
    this.geometry.setAttribute('across', this.across);
    this.geometry.setAttribute('reach', this.reach);
    this.geometry.setAttribute('along', this.along);
    this.geometry.setIndex(index);
  }

  /** Lays a strip along its middle line, which must have as many points as announced. */
  set(strip: number, points: readonly CutPoint[]) {
    const last = this.lengths[strip]! - 1;
    for (let item = 0; item <= last; item += 1) {
      const { x, y, z, reach, along } = points[item]!;
      const [before, after] = [points[Math.max(0, item - 1)]!, points[Math.min(last, item + 1)]!];
      const [dx, dy] = [after.x - before.x, after.y - before.y];
      const scale = THICKNESS / 2 / Math.max(1e-6, Math.sqrt(dx * dx + dy * dy));
      const vertex = this.starts[strip]! + item * 2;
      this.position.setXYZ(vertex, x + dy * scale, y - dx * scale, z);
      this.position.setXYZ(vertex + 1, x - dy * scale, y + dx * scale, z);
      this.reach.setX(vertex, reach);
      this.reach.setX(vertex + 1, reach);
      this.along.setX(vertex, along);
      this.along.setX(vertex + 1, along);
    }
  }

  /** Hands the strips to the graphics card. */
  upload() {
    this.position.needsUpdate = true;
    this.reach.needsUpdate = true;
    this.along.needsUpdate = true;
  }
}

const VERTEX = /* glsl */ `
attribute float across;
attribute float reach;
attribute float along;
varying float vAcross;
varying float vReach;
varying float vAlong;
void main() {
  vAcross = across;
  vReach = reach;
  vAlong = along;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAGMENT = /* glsl */ `
const float HALF = ${(THICKNESS / 2).toFixed(4)};
const float HEAD = 0.036;
const float SPACING = 0.08;
uniform vec4 signals[3];
uniform float reveal;
uniform float levels[6];
uniform vec3 headColor;
uniform vec3 tailColor;
uniform vec3 signalColor;
uniform bool glowing;
varying float vAcross;
varying float vReach;
varying float vAlong;
void main() {
  vec2 place = vec2((fract(vReach / SPACING) - 0.5) * SPACING, abs(vAcross) * HALF);
  float pixel = max(fwidth(vAcross) * HALF, 1e-5);
  float distance = length(place - vec2(0.0, HALF - HEAD));
  float head = 1.0 - smoothstep(HEAD - pixel, HEAD + pixel * 0.5, distance);
  float round = sqrt(max(0.0, 1.0 - distance * distance / (HEAD * HEAD)));
  /* From far away single heads are smaller than a pixel: draw two even lines instead. */
  float far = smoothstep(0.22, 0.5, fwidth(vReach) / SPACING);
  float line = 1.0 - smoothstep(HEAD * 0.7, HEAD * 1.2, abs(place.y - HALF + HEAD));
  float heads = mix(head * (0.4 + 0.6 * round), line * 0.62, far);
  float tails = (1.0 - smoothstep(HALF - HEAD * 2.0, HALF - HEAD, place.y)) * mix(0.5 + 0.5 * cos(vReach / SPACING * 12.566), 0.5, far);
  float heat = 0.0;
  for (int i = 0; i < 3; i++) {
    float behind = signals[i].x - vAlong;
    heat += signals[i].z * (behind < 0.0 ? exp(-behind * behind * 14.0) : exp(-behind / signals[i].y));
  }
  heat = min(heat, 1.0);
  float level = levels[5] * mix(0.16, 1.0, smoothstep(0.0, 2.5, reveal - abs(vAlong)));
  vec3 color = mix(headColor * heads + tailColor * tails * 0.3, signalColor * (heads + tails * 0.4), heat * 0.85);
  float cover = clamp(heads + tails * (glowing ? 0.35 : 0.45), 0.0, 1.0);
  if (!glowing) color = mix(headColor, signalColor, heat) * heads + tailColor * max(0.0, cover - heads);
  gl_FragColor = vec4(color, cover * (glowing ? 0.8 : 1.0)) * level;
}`;

/** Creates the material of a cut membrane. The lights are those of its cell; the last of their levels is its brightness. */
export function createCutMaterial(lights: Lights, palette: StagePalette, look: { head: StagePalette['rim']; tail: StagePalette['rim'] }) {
  return new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    premultipliedAlpha: true,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
    depthWrite: false,
    side: DoubleSide,
    uniforms: {
      signals: lights.signals,
      reveal: lights.reveal,
      levels: lights.levels,
      headColor: { value: look.head },
      tailColor: { value: look.tail },
      signalColor: { value: palette.signal },
      glowing: { value: palette.glowing },
    },
  });
}
