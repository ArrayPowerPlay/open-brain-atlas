/**
 * Lets the light of several contacts spread through living glass: a wave that starts where another cell touches this
 * one and gets weaker on its way, and a glow that the whole cell body collects. Adds to the materials of
 * glowMaterials.ts, for shapes that carry a `contacts` attribute: the distance of each point from up to four contacts.
 * Excitatory light is as warm as a signal. Inhibitory light has its own colour and takes brightness away.
 */
import { Vector3, Vector4, type Color, type IUniform, type ShaderMaterial } from 'three';

/** Light that comes from one contact. */
export interface Wave {
  /** How far the crest has come. */
  front: number;
  /** Strength of the crest, and of the glow that stays behind it (0–1). */
  crest: number;
  glow: number;
}

/** What changes from moment to moment. Create it once per scene and pass it to all materials. */
export interface Spread {
  /** Front, crest and glow of each contact, and 1 for warm or -1 for cold light. */
  waves: IUniform<Vector4[]>;
  /** Warm and cold light that the cell body has collected (0–1). */
  charge: IUniform<{ x: number; y: number }>;
  /** Where that light is strongest. */
  gathering: IUniform<Vector3>;
}

/** Creates the light of four contacts, all dark. `gathering` is the place where their light adds up. */
export const createSpread = (gathering: Vector3): Spread => ({
  waves: { value: Array.from({ length: 4 }, () => new Vector4(0, 0, 0, 1)) },
  charge: { value: { x: 0, y: 0 } },
  gathering: { value: gathering },
});

/** Sets the light for a moment. `cold` tells which contacts are inhibitory. */
export function setSpread(spread: Spread, waves: readonly Wave[], charge: { warm: number; cold: number }, cold: (contact: number) => boolean) {
  waves.forEach(({ front, crest, glow }, contact) => spread.waves.value[contact]!.set(front, crest, glow, cold(contact) ? -1 : 1));
  spread.charge.value.x = charge.warm;
  spread.charge.value.y = charge.cold;
}

/** Replaces a piece of a shader that must be there exactly once. */
function replace(source: string, piece: string, by: string): string {
  if (source.split(piece).length !== 2) throw new Error(`The shader has changed: "${piece}" is not there once`);
  return source.replace(piece, by);
}

const DECLARED = /* glsl */ `
uniform vec4 waves[4];
uniform vec2 charge;
uniform vec3 gathering;
varying vec4 vContacts;

/* Warm and cold light that has spread to this spot. */
vec2 spreadHere() {
  vec2 light = vec2(0.0);
  for (int i = 0; i < 4; i++) {
    vec4 wave = waves[i];
    float way = vContacts[i];
    float behind = wave.x - way;
    float crest = behind < 0.0 ? exp(-behind * behind * 9.0) : exp(-behind * behind * 1.6);
    float amount = exp(-way * 0.3) * wave.y * crest + exp(-way * 0.85) * wave.z * smoothstep(-0.5, 0.6, behind);
    if (wave.w > 0.0) light.x += amount;
    else light.y += amount;
  }
  /* The body gathers the light, most of all where the axon begins. */
  float near = length(vPlace - gathering);
  float gathered = 0.3 * smoothstep(2.9, 0.9, near) + 0.7 * smoothstep(1.5, 0.1, near);
  return min(light + charge * gathered, vec2(1.0));
}
float heatHere() {
  return min(signalHeatHere() + spreadHere().x, 1.0);
}
`;

/** Makes a glass or halo material show the light. Call it before the material is used for the first time. */
export function addSpread(material: ShaderMaterial, spread: Spread, coldColor: Color) {
  Object.assign(material.uniforms, spread, { coldColor: { value: coldColor } });
  material.vertexShader = replace(
    replace(material.vertexShader, 'attribute float lane;', 'attribute float lane;\nattribute vec4 contacts;\nvarying vec4 vContacts;'),
    'vLane = lane;', 'vLane = lane;\n  vContacts = contacts;',
  );
  let source = replace(material.fragmentShader, 'float heatHere() {', 'float signalHeatHere() {');
  source = replace(source, 'void main() {', `${DECLARED}\nuniform vec3 coldColor;\nvoid main() {`);
  if (source.includes('gl_FragColor = vec4(light, cover);')) {
    source = replace(source, 'gl_FragColor = vec4(light, cover);', `
    float cold = spreadHere().y;
    light = mix(light, coldColor * (0.12 + 0.5 * facing * facing + 0.75 * rim), cold * 0.9);
    gl_FragColor = vec4(light, cover);`);
    source = replace(source, 'float cover = clamp((density', `
    float cold = spreadHere().y;
    shade = mix(shade, coldColor, cold * (0.45 + 0.4 * rim));
    float cover = clamp(cold * 0.4 + (density`);
  } else {
    source = replace(source, 'if (glowing) gl_FragColor', `
  float cold = spreadHere().y;
  vec3 haloHere = mix(haloColor, coldColor, cold);
  if (glowing) gl_FragColor`).replaceAll('haloColor * light', 'haloHere * light').replace('mix(haloColor, signalColor', 'mix(haloHere, signalColor');
  }
  material.fragmentShader = source;
}
