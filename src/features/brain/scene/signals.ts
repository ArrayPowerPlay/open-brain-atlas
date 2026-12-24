/**
 * Draws the signals of the glowing brain: thin lines of light with bright pulses running along them. The graphics card
 * does all the moving, so a frame costs the processor next to nothing: two draw calls, whatever the number of paths.
 */
import {
  DynamicDrawUsage,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Float32BufferAttribute,
  Mesh,
  ShaderMaterial,
  Vector3,
} from 'three';
import type { Layer, RegionId } from '../../../data/regions/index.ts';
import { Spring, toShare } from './motion.ts';
import { strengthOf, type SignalPath } from './signalPaths.ts';

/** Pieces that each curve is drawn with. */
const PIECES = 40;
/** Signals travelling along one path at the same time. */
const PULSES = 2;
/** How quickly paths appear and disappear (see Spring). */
const FADE_SPEED = 8;

/** Shared by both shaders: the curve, and where the signals on it are now. */
const PATH = /* glsl */ `
attribute vec3 p0;
attribute vec3 p1;
attribute vec3 p2;
attribute vec3 p3;
attribute vec3 traits; // hue, phase, strength
uniform float time;
uniform float near;
uniform float far;
uniform float level;

vec3 onPath(float t) {
  float s = 1.0 - t;
  return s * s * s * p0 + 3.0 * s * s * t * p1 + 3.0 * s * t * t * p2 + t * t * t * p3;
}
/** Long and short paths carry their signals at about the same speed. */
float pace() {
  return 0.28 / (0.35 + distance(p0, p1) + distance(p1, p2) + distance(p2, p3));
}
/**
 * Place of a signal along the path. It starts before the beginning, and starts over only when its trail has left the end
 * as well, so nothing pops up or breaks off.
 */
float pulseAt(float number) {
  return fract(time * pace() + traits.y + number / ${PULSES.toFixed(1)}) * 1.6 - 0.1;
}
/** How much larger the brain is drawn than the model. */
float scale() {
  return length(modelMatrix[0].xyz);
}
/** Parts further away are dimmer, which gives the network its depth. */
float nearness(float depth) {
  return mix(1.0, 0.3, smoothstep(near, far, depth));
}`;

const LINE_VERTEX = /* glsl */ `${PATH}
uniform float lineWidth;
varying float vAcross;
varying float vAlong;
varying float vLight;
varying float vHue;
varying vec2 vPulses;

void main() {
  float t = position.x;
  vec4 here = modelViewMatrix * vec4(onPath(t), 1.0);
  vec4 ahead = modelViewMatrix * vec4(onPath(t + 0.01), 1.0);
  vec3 side = normalize(cross(ahead.xyz - here.xyz, here.xyz));
  // Thin at both ends, as if the path melted into its region.
  float ends = smoothstep(0.0, 0.12, t) * smoothstep(1.0, 0.88, t);
  here.xyz += side * position.y * lineWidth * scale() * (0.55 + 0.45 * ends);
  gl_Position = projectionMatrix * here;
  vAcross = position.y;
  vAlong = t;
  vHue = traits.x;
  vPulses = vec2(pulseAt(0.0), pulseAt(1.0));
  vLight = level * traits.z * nearness(-here.z) * (0.25 + 0.75 * ends);
}`;

const LINE_FRAGMENT = /* glsl */ `
uniform vec3 coolA;
uniform vec3 coolB;
uniform vec3 signal;
uniform vec3 core;
uniform float quiet;
varying float vAcross;
varying float vAlong;
varying float vLight;
varying float vHue;
varying vec2 vPulses;

/** Brightness of the trail behind a signal. */
float trail(float pulse) {
  float behind = pulse - vAlong;
  float glow = behind > 0.0 ? exp(-behind * 11.0) : exp(behind * 160.0);
  return glow * (1.0 - smoothstep(1.1, 1.5, pulse));
}

void main() {
  float width = vAcross * vAcross;
  float thread = exp(-width * 26.0);
  float haze = exp(-width * 5.0) * (1.0 - width);
  float lit = min(trail(vPulses.x) + trail(vPulses.y), 1.0);
  vec3 cool = mix(coolA, coolB, smoothstep(0.35, 0.65, vHue));
  vec3 color = mix(cool, mix(signal, core, thread * lit), lit);
  float alpha = (quiet * (thread + 0.35 * haze) + lit * (thread + 0.45 * haze)) * vLight;
  alpha = clamp(alpha, 0.0, 1.0);
  gl_FragColor = vec4(color * alpha, alpha);
}`;

const PULSE_VERTEX = /* glsl */ `${PATH}
attribute float number;
uniform float pulseSize;
varying vec2 vPlace;
varying float vLight;

void main() {
  float t = pulseAt(number);
  vec4 here = modelViewMatrix * vec4(onPath(clamp(t, 0.0, 1.0)), 1.0);
  vLight = level * traits.z * nearness(-here.z) * smoothstep(-0.02, 0.06, t) * smoothstep(1.03, 0.93, t);
  here.xy += position.xy * pulseSize * scale() * (0.75 + 0.5 * traits.x);
  gl_Position = projectionMatrix * here;
  vPlace = position.xy;
}`;

const PULSE_FRAGMENT = /* glsl */ `
uniform vec3 signal;
uniform vec3 core;
varying vec2 vPlace;
varying float vLight;

void main() {
  float away = dot(vPlace, vPlace);
  if (away > 1.0) discard;
  float heart = exp(-away * 60.0);
  float bloom = exp(-away * 7.0) * (1.0 - away) * 0.42;
  float alpha = clamp(heart + bloom, 0.0, 1.0) * vLight;
  gl_FragColor = vec4(mix(signal, core, heart) * alpha, alpha);
}`;

/** Colours of the signals as the screen shows them. */
export interface SignalColors {
  coolA: Vector3;
  coolB: Vector3;
  signal: Vector3;
  core: Vector3;
}

/** Controls lines and pulses. Add `group` to a scene and call `tick` once per frame. */
export class Signals {
  readonly group = new Group();
  readonly colors: SignalColors = { coolA: new Vector3(), coolB: new Vector3(), signal: new Vector3(), core: new Vector3() };
  /** Brightness of a path while no signal passes. */
  readonly quiet = { value: 0.3 };
  private readonly uniforms = {
    time: { value: 0 },
    near: { value: 3 },
    far: { value: 6 },
    level: { value: 1 },
    lineWidth: { value: 0.019 },
    pulseSize: { value: 0.066 },
    quiet: this.quiet,
    coolA: { value: this.colors.coolA },
    coolB: { value: this.colors.coolB },
    signal: { value: this.colors.signal },
    core: { value: this.colors.core },
  };
  private readonly traits: Float32Array;
  private readonly goals: Float32Array;
  private readonly strengths: readonly Spring[];
  private shown: { layers: readonly Layer[] | null; chosen: RegionId | null } = { layers: null, chosen: null };
  private share = 1;
  private readonly lines: Mesh<InstancedBufferGeometry, ShaderMaterial>;
  private readonly pulses: Mesh<InstancedBufferGeometry, ShaderMaterial>;

  /** Builds all paths at once, invisible until `show` is called. `renderOrder` places them among the glass meshes. */
  constructor(private readonly paths: readonly SignalPath[], renderOrder: number) {
    this.traits = new Float32Array(paths.flatMap(({ hue, phase }) => [hue, phase, 0]));
    this.goals = new Float32Array(paths.length);
    this.strengths = paths.map(() => new Spring());
    this.lines = this.createMesh(this.createStrip(), LINE_VERTEX, LINE_FRAGMENT, 1);
    this.pulses = this.createMesh(this.createSquare(), PULSE_VERTEX, PULSE_FRAGMENT, PULSES);
    this.pulses.geometry.setAttribute(
      'number',
      new InstancedBufferAttribute(new Float32Array(paths.length * PULSES).map((_, index) => index % PULSES), 1),
    );
    for (const mesh of [this.lines, this.pulses]) {
      mesh.renderOrder = renderOrder;
      // The shaders place the vertices, so Three.js cannot know the size of the whole.
      mesh.frustumCulled = false;
      this.group.add(mesh);
    }
    this.group.visible = false;
  }

  /** One strip of `PIECES` pieces: x runs along the path from 0 to 1, y across it from -1 to 1. */
  private createStrip(): InstancedBufferGeometry {
    const geometry = new InstancedBufferGeometry();
    const places = Array.from({ length: PIECES + 1 }, (_, index) => index / PIECES);
    geometry.setAttribute('position', new Float32BufferAttribute(places.flatMap((x) => [x, -1, 0, x, 1, 0]), 3));
    geometry.setIndex(places.slice(1).flatMap((_, index) => [0, 1, 2, 2, 1, 3].map((corner) => corner + index * 2)));
    return geometry;
  }

  /** A square from -1 to 1. */
  private createSquare(): InstancedBufferGeometry {
    const geometry = new InstancedBufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3));
    geometry.setIndex([0, 1, 2, 2, 1, 3]);
    return geometry;
  }

  /** Gives a shape one copy per path (`repeat` copies share the same path) and a material for light. */
  private createMesh(geometry: InstancedBufferGeometry, vertexShader: string, fragmentShader: string, repeat: number) {
    for (const [index, name] of (['p0', 'p1', 'p2', 'p3'] as const).entries()) {
      const values = this.paths.flatMap(({ points }) => points[index]?.toArray() ?? []);
      geometry.setAttribute(name, new InstancedBufferAttribute(new Float32Array(values), 3, false, repeat));
    }
    geometry.setAttribute('traits', new InstancedBufferAttribute(this.traits, 3, false, repeat).setUsage(DynamicDrawUsage));
    geometry.instanceCount = this.paths.length * repeat;
    const material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: this.uniforms,
      transparent: true,
      premultipliedAlpha: true,
      depthWrite: false,
      side: 2,
    });
    return new Mesh(geometry, material);
  }

  /** The meshes, for preparing them before they are needed. */
  get meshes() {
    return [this.lines, this.pulses];
  }

  /** Draws only the first `share` (0 to 1) of all paths, which are sorted by importance. The others fade out. */
  setShare(share: number) {
    this.share = share;
    this.show(this.shown.layers, this.shown.chosen);
  }

  /** Chooses the paths to show. Without `visibleLayers` all of them fade out. */
  show(visibleLayers: readonly Layer[] | null, chosen: RegionId | null) {
    this.shown = { layers: visibleLayers, chosen };
    const count = Math.ceil(this.paths.length * this.share);
    this.paths.forEach((path, index) => {
      this.goals[index] = visibleLayers && index < count ? strengthOf(path, visibleLayers, chosen) : 0;
    });
  }

  /** Tells the shaders between which distances from the camera the network lies. */
  setDepth(near: number, far: number) {
    this.uniforms.near.value = near;
    this.uniforms.far.value = far;
  }

  /** Shows the signals at a moment and a brightness of their own, for lessons, where both follow from the scene time. */
  setMoment(time: number, level: number) {
    this.uniforms.time.value = time;
    this.uniforms.level.value = level;
  }

  /** Moves signals and fades forward. Returns true while paths are still appearing or disappearing. */
  tick(delta: number): boolean {
    this.uniforms.time.value += delta;
    let fading = false;
    /** Number of paths up to the last one that can be seen. */
    let count = 0;
    for (let index = 0; index < this.goals.length; index += 1) {
      const strength = this.strengths[index];
      if (!strength) continue;
      fading = strength.step(this.goals[index] ?? 0, delta, FADE_SPEED) || fading;
      const value = toShare(strength.value);
      this.traits[index * 3 + 2] = value;
      if (value > 0) count = index + 1;
    }
    this.group.visible = count > 0;
    if (fading) {
      this.lines.geometry.instanceCount = count;
      this.pulses.geometry.instanceCount = count * PULSES;
      this.lines.geometry.getAttribute('traits').needsUpdate = true;
      this.pulses.geometry.getAttribute('traits').needsUpdate = true;
    }
    return fading;
  }

  /** Frees everything on the graphics card. */
  dispose() {
    for (const { geometry, material } of [this.lines, this.pulses]) {
      geometry.dispose();
      material.dispose();
    }
  }
}
