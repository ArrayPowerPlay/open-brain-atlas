/**
 * Materials for things that shine: living glass, the soft halo around it, and the ground behind everything.
 * Glass and halo read the attributes that neuronModel.ts writes (`zone`, `along`, `lane`), so any part can light up and
 * signals can run along any branch. Everything that changes over time is in one `Lights` object that materials share.
 *
 * Colours leave the shaders premultiplied. On dark ground most of the light is added to what lies behind; on light
 * ground the same shapes are drawn as tinted glass that covers it, because adding light to white shows nothing.
 */
import { CustomBlending, FrontSide, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, Vector4, type Color, type IUniform, type Texture } from 'three';
import type { BendLights } from './bend.ts';
import type { StagePalette } from './palette.ts';

/** Most signals that can be under way at once. */
const SIGNALS = 3;

/** What changes from moment to moment. Create it once per scene and pass it to all materials. */
export interface Lights extends Partial<BendLights> {
  /** Brightness of each zone: 1 is normal, 0 dark. */
  levels: IUniform<number[]>;
  /** Signals under way: how far they are (see `along`), length of the tail, strength, delay between dendrites. */
  signals: IUniform<Vector4[]>;
  /** How far the light has spread from the cell body when the scene opens. */
  reveal: IUniform<number>;
  /** Heat along the whole axon in one strip, for any number of signals at once; see pulseTrain.ts. `waveReach` is where it ends. */
  wave?: IUniform<Texture>;
  waveReach?: IUniform<number>;
}

/** Creates lights that show everything at normal brightness, without a signal. */
export const createLights = (): Lights => ({
  levels: { value: [1, 1, 1, 1, 1, 1] },
  signals: { value: Array.from({ length: SIGNALS }, () => new Vector4(0, 1, 0, 0)) },
  reveal: { value: 1000 },
});

/** One signal under way. */
export interface TravellingSignal {
  at: number;
  tail: number;
  strength: number;
  /** How much farther behind the signal of the last dendrite is, compared with the first one. */
  stagger?: number;
}

/** Sets the lights for a moment. What is left out keeps its value; signals are always replaced. */
export function setLights(lights: Lights, now: { levels: number[]; reveal?: number; signals?: readonly TravellingSignal[] }) {
  lights.levels.value = now.levels;
  if (now.reveal !== undefined) lights.reveal.value = now.reveal;
  lights.signals.value.forEach((slot, index) => {
    const signal = now.signals?.[index];
    if (signal) slot.set(signal.at, signal.tail, signal.strength, signal.stagger ?? 0);
    else slot.set(0, 1, 0, 0);
  });
}

const VERTEX = /* glsl */ `
attribute vec3 aura;
attribute float zone;
attribute float along;
attribute float lane;
uniform float swell;
varying vec3 vNormal;
varying vec3 vToEye;
varying vec3 vPlace;
varying float vZone;
varying float vAlong;
varying float vLane;
#ifdef BEND
uniform vec4 bend;
uniform vec2 bendTowards;
#endif
void main() {
  vec3 place = position + aura * swell;
  vec3 facing = swell > 0.0 ? aura : normal;
  #ifdef USE_INSTANCING
    place = (instanceMatrix * vec4(place, 1.0)).xyz;
    facing = mat3(instanceMatrix) * facing;
  #endif
  #ifdef BEND
    /* The same turn as in bend.ts. The normal also leans with the way in which the turn builds up. */
    vec2 arm = place.xy - bend.xy;
    float share = clamp(dot(arm, bendTowards) / (2.0 * bend.w) + 0.5, 0.0, 1.0);
    float turn = bend.z * share * share * (3.0 - 2.0 * share);
    vec2 build = bendTowards * bend.z * 3.0 * share * (1.0 - share) / bend.w;
    vec2 across = vec2(-arm.y, arm.x);
    facing.xy -= build * dot(across, facing.xy) / (1.0 + dot(across, build));
    mat2 rotation = mat2(cos(turn), sin(turn), -sin(turn), cos(turn));
    place.xy = bend.xy + rotation * arm;
    facing.xy = rotation * facing.xy;
  #endif
  vec4 seen = modelViewMatrix * vec4(place, 1.0);
  vNormal = normalMatrix * facing;
  vToEye = -seen.xyz;
  vPlace = position;
  vZone = zone;
  vAlong = along;
  vLane = lane;
  gl_Position = projectionMatrix * seen;
}`;

const SHARED = /* glsl */ `
uniform float levels[6];
uniform vec4 signals[${SIGNALS}];
uniform float reveal;
#ifdef WAVE
uniform sampler2D wave;
uniform float waveReach;
#endif
varying vec3 vNormal;
varying vec3 vToEye;
varying vec3 vPlace;
varying float vZone;
varying float vAlong;
varying float vLane;

/* Brightness of this spot from its part, and from the light that spreads when the scene opens. */
float levelHere() {
  int zone = int(floor(vZone + 0.001));
  float level = mix(levels[zone], levels[min(zone + 1, 5)], fract(vZone + 0.001));
  return level * mix(0.16, 1.0, smoothstep(0.0, 2.5, reveal - abs(vAlong)));
}

/* Heat of the signals here: a sharp front and a fading tail. */
float heatHere() {
  float heat = 0.0;
  for (int i = 0; i < ${SIGNALS}; i++) {
    vec4 signal = signals[i];
    float behind = signal.x - vLane * signal.w - vAlong;
    /* A signal from the dendrites ends where the cell body begins to lead into the axon. */
    float reaches = signal.w > 0.0 ? 1.0 - smoothstep(-0.9, -0.2, vAlong) : 1.0;
    heat += reaches * signal.z * (behind < 0.0 ? exp(-behind * behind * 14.0) : exp(-behind / signal.y));
  }
  #ifdef WAVE
    heat += smoothstep(0.2, 1.0, vAlong) * texture2D(wave, vec2(vAlong / waveReach, 0.5)).r;
  #endif
  return min(heat, 1.0);
}`;

const GLASS_FRAGMENT = /* glsl */ `
${SHARED}
uniform vec3 bodyColor;
uniform vec3 rimColor;
uniform vec3 tintColor;
uniform vec3 signalColor;
uniform vec3 coreColor;
uniform float density;
uniform float gloss;
uniform bool glowing;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
/* Soft random clouds, for the uneven glow of living matter. */
float clouds(vec3 p) {
  vec3 cell = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(cell), hash(cell + vec3(1, 0, 0)), f.x), mix(hash(cell + vec3(0, 1, 0)), hash(cell + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(cell + vec3(0, 0, 1)), hash(cell + vec3(1, 0, 1)), f.x), mix(hash(cell + vec3(0, 1, 1)), hash(cell + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}

void main() {
  vec3 normal = normalize(vNormal);
  vec3 toEye = normalize(vToEye);
  float facing = abs(dot(normal, toEye));
  float rim = pow(1.0 - facing, 2.1);
  /* Of the layers of myelin, the inner ones have a fainter edge. */
  bool layered = vZone > 4.5;
  if (layered) rim *= 0.22 + 0.78 * smoothstep(0.7, 1.0, vLane);
  float grain = clouds(vPlace * 3.1) * 0.65 + clouds(vPlace * 8.3) * 0.35;
  /* Cool light from above, violet from below, and two small reflections as on wet glass. */
  vec3 edge = mix(tintColor, rimColor, smoothstep(-0.75, 0.5, normal.y + (grain - 0.5) * 0.5));
  vec3 halfway = normalize(toEye + normalize(vec3(-0.45, 0.8, 0.55)));
  /* The far ends of the dendrites turn violet. */
  edge = mix(edge, tintColor, 0.6 * smoothstep(1.8, 5.2, -vAlong));
  float shine = pow(max(dot(normal, halfway), 0.0), 70.0) * 0.75 + pow(max(dot(normal, halfway), 0.0), 9.0) * 0.12;
  if (layered) shine *= 0.6 * smoothstep(0.9, 1.0, vLane);
  shine *= gloss;
  float level = levelHere();
  float heat = heatHere();
  float hot = heat * (0.45 + 0.55 * facing) * (layered ? 0.45 : 1.0);

  if (glowing) {
    vec3 light = bodyColor * density * (0.2 + 0.95 * grain * facing) + edge * (rim * 1.25 + density * 0.16 * grain) + vec3(0.85, 0.95, 1.0) * shine;
    light *= level;
    /* A passing signal should look warm, not white, so it takes over from the cool light. */
    if (layered) light *= 1.0 - 0.7 * heat;
    light = mix(light, signalColor * (0.5 + 0.5 * facing), min(hot * 1.15, 0.92)) + coreColor * pow(heat, 8.0) * facing * facing * 0.22;
    float cover = layered ? rim * 0.2 : clamp(density * 0.7 + rim * 0.35, 0.0, 0.92);
    #ifdef FADES
      cover *= min(level, 1.0);
    #endif
    gl_FragColor = vec4(light, cover);
  } else {
    float strength = clamp(level, 0.0, 2.0);
    vec3 shade = mix(mix(vec3(1.0), bodyColor, 0.55 + 0.45 * grain), edge * 0.82, clamp(rim * 1.25 + (strength - 1.0) * 0.28, 0.0, 1.0));
    shade = mix(shade, signalColor, clamp(hot * 1.5, 0.0, 1.0));
    shade = mix(shade, coreColor, pow(min(heat, 1.0), 6.0) * facing * 0.55);
    float cover = clamp((density * (0.55 + 0.3 * grain) + rim * 0.95) * mix(0.12, 1.0, min(strength, 1.0)) + hot * 0.7, 0.0, 0.97);
    float gleam = shine * 0.8 * min(strength, 1.0) * (1.0 - cover);
    gl_FragColor = vec4(shade * cover + vec3(shine * 0.35 * cover + gleam), min(cover + gleam, 1.0));
    #ifdef FADES
      gl_FragColor *= min(level * 1.6, 1.0);
    #endif
  }
}`;

const HALO_FRAGMENT = /* glsl */ `
${SHARED}
uniform vec3 haloColor;
uniform vec3 signalColor;
uniform float strength;
uniform bool glowing;
void main() {
  float reach = length(vNormal);
  float facing = abs(dot(vNormal / max(reach, 0.001), normalize(vToEye)));
  float soft = facing * facing * facing * min(reach, 1.0);
  float heat = heatHere();
  float light = soft * strength * levelHere();
  float warm = soft * heat * strength * 1.3;
  if (glowing) gl_FragColor = vec4(haloColor * light * (1.0 - 0.85 * heat) + signalColor * warm, 0.0);
  else {
    float cover = clamp(light * 0.8 + warm * 0.9, 0.0, 0.8);
    gl_FragColor = vec4(mix(haloColor, signalColor, warm / max(light + warm, 0.001)) * cover, cover);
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
  side: FrontSide,
} as const;

/** Colours and thickness of a piece of glass. */
export interface GlassLook {
  body: Color;
  rim: Color;
  /** Second colour of the rim, on the lower side. */
  tint: Color;
  /** How much matter is inside: 0.1 is a clear bubble, 0.9 almost solid. */
  density: number;
  /** Strength of the reflections, 1 if left out. */
  gloss?: number;
  /** Where the brightness goes down to 0 the glass vanishes, and does not stay behind as a dark shape. */
  fades?: boolean;
}

/** Turns on the strip of heat and the joint in the shaders of lights that have them. */
const definesFor = ({ wave, bend }: Lights) => ({ ...(wave && { WAVE: '' }), ...(bend && { BEND: '' }) });

/** Creates living glass. Draw it after `createDepthMaterial` so that only its nearest surface shows. */
export function createGlass(lights: Lights, palette: StagePalette, look: GlassLook): ShaderMaterial {
  return new ShaderMaterial({
    ...PREMULTIPLIED,
    vertexShader: VERTEX,
    fragmentShader: GLASS_FRAGMENT,
    defines: { ...definesFor(lights), ...(look.fades && { FADES: '' }) },
    uniforms: {
      ...lights,
      swell: { value: 0 },
      bodyColor: { value: look.body },
      rimColor: { value: look.rim },
      tintColor: { value: look.tint },
      density: { value: look.density },
      gloss: { value: look.gloss ?? 1 },
      signalColor: { value: palette.signal },
      coreColor: { value: palette.signalCore },
      glowing: { value: palette.glowing },
    },
  });
}

/** Creates the soft light around a shape: the same shape, `swell` larger, brightest in its middle and gone at its edge. */
export function createHalo(lights: Lights, palette: StagePalette, { color, swell, strength }: { color: Color; swell: number; strength: number }): ShaderMaterial {
  return new ShaderMaterial({
    ...PREMULTIPLIED,
    vertexShader: VERTEX,
    fragmentShader: HALO_FRAGMENT,
    defines: definesFor(lights),
    uniforms: {
      ...lights,
      swell: { value: swell },
      haloColor: { value: color },
      strength: { value: strength },
      signalColor: { value: palette.signal },
      glowing: { value: palette.glowing },
    },
  });
}

/** Creates the invisible material that is drawn before glass and hides everything behind its nearest surface. Shapes with a joint need their lights here too. */
export const createDepthMaterial = (lights?: Lights) =>
  new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: 'void main() { gl_FragColor = vec4(0.0); }',
    ...(lights && { defines: definesFor(lights) }),
    uniforms: { ...lights, swell: { value: 0 } },
    colorWrite: false,
    transparent: true,
  });

/** Creates the ground behind the scene for a square that covers the whole picture, whatever the camera does. */
export const createGround = ({ ground, middle, secondary, glowing }: StagePalette) =>
  new ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    vertexShader: 'varying vec2 vSpot; void main() { vSpot = position.xy * 2.0; gl_Position = vec4(vSpot, 1.0, 1.0); }',
    fragmentShader: /* glsl */ `
      varying vec2 vSpot;
      uniform vec3 ground;
      uniform vec3 middle;
      uniform vec3 accent;
      uniform float tint;
      void main() {
        float centre = exp(-dot(vSpot * vec2(0.85, 1.1), vSpot * vec2(0.85, 1.1)) * 1.15);
        vec2 aside = vSpot - vec2(0.62, -0.45);
        vec3 color = mix(ground, middle, centre) + accent * tint * exp(-dot(aside, aside) * 2.2);
        /* A trace of noise, or the slow change of colour would show as bands. */
        float noise = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
        gl_FragColor = vec4(color + noise / 180.0, 1.0);
      }`,
    uniforms: { ground: { value: ground }, middle: { value: middle }, accent: { value: secondary }, tint: { value: glowing ? 0.07 : 0 } },
  });
