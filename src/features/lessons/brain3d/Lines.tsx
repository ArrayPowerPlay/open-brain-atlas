/**
 * The connecting lines of a lesson on the 3D brain, and the signals on them. All lines are one draw call, all signals
 * another. The kinds of lines differ in their stroke: whole, dashed (inhibit) or dotted (modulate).
 */
import { useEffect, useMemo, useRef } from 'react';
import { BufferAttribute, BufferGeometry, ShaderMaterial, Vector4, type Color, type Mesh } from 'three';
import { useMoment } from '../stage3d/moment.ts';
import { read, type StagePalette } from '../stage3d/palette.ts';
import { Signs, type Sign } from '../stage3d/Signs.tsx';
import { Sprites, type Sprite } from '../stage3d/Sprites.tsx';
import { placeOn, SAMPLES } from './course.ts';
import type { Place } from './points.ts';
import { HEADS, MOST_PATHS, SCALE, type BrainPlay, type PathKind, type PlayedPath } from './story.ts';

const VERTEX = /* glsl */ `
attribute vec3 ahead;
attribute vec4 traits; // distance from the beginning, length of the line, side, number of the line
attribute vec2 kind; // stroke, fades
uniform float levels[${MOST_PATHS}];
uniform vec4 heads[${MOST_PATHS}];
uniform vec4 heats[${MOST_PATHS}];
uniform float width;
varying float vAcross;
varying float vAlong;
varying float vLight;
varying vec2 vKind;
varying vec4 vHeads;
varying vec4 vHeats;
void main() {
  int line = int(traits.w + 0.5);
  vec4 here = modelViewMatrix * vec4(position, 1.0);
  vec3 course = (modelViewMatrix * vec4(ahead, 0.0)).xyz;
  vec3 side = normalize(cross(course, here.xyz));
  float ends = smoothstep(0.0, 0.12, traits.x) * smoothstep(0.0, 0.12, traits.y - traits.x);
  here.xyz += side * traits.z * width * (0.6 + 0.4 * ends);
  gl_Position = projectionMatrix * here;
  vAcross = traits.z;
  vAlong = traits.x;
  vKind = kind;
  vHeads = heads[line];
  vHeats = heats[line];
  vLight = levels[line] * (0.3 + 0.7 * ends) * (kind.y > 0.5 ? 1.0 - smoothstep(0.45, 0.98, traits.x / traits.y) : 1.0);
}`;

const FRAGMENT = /* glsl */ `
uniform vec3 cool;
uniform vec3 calm;
uniform vec3 changing;
uniform vec3 signal;
uniform vec3 core;
uniform bool glowing;
varying float vAcross;
varying float vAlong;
varying float vLight;
varying vec2 vKind;
varying vec4 vHeads;
varying vec4 vHeats;
void main() {
  float width = vAcross * vAcross;
  float thread = exp(-width * 22.0);
  float haze = exp(-width * 4.5) * (1.0 - width);
  vec4 behind = vHeads - vAlong;
  /* A sharp front and a long tail. */
  vec4 warm = vHeats * mix(exp(behind * 60.0), exp(-behind * 7.0), step(0.0, behind));
  float lit = min(warm.x + warm.y + warm.z + warm.w, 1.0);
  float stroke = 1.0;
  vec3 quiet = cool;
  vec3 hot = signal;
  if (vKind.x > 1.5) { quiet = calm; hot = calm; stroke = smoothstep(0.62, 0.5, abs(fract(vAlong * 16.0) - 0.5) * 2.0); }
  else if (vKind.x > 0.5) { quiet = changing; hot = changing; stroke = smoothstep(0.5, 0.3, abs(fract(vAlong * 30.0) - 0.5) * 2.0); }
  /* Light adds up on a dark ground. On a light one, orange over blue would turn olive, so there the tail gets thinner inside the line instead of paler. */
  float warmth = glowing ? lit : smoothstep(0.0, 0.12, lit) * smoothstep(-0.14, 0.14, 0.62 * lit - abs(vAcross));
  vec3 color = mix(quiet, mix(hot, core, thread * lit), warmth);
  float alpha = ((glowing ? 0.5 : 0.62) * (thread + 0.32 * haze) * stroke + lit * (thread + 0.5 * haze)) * vLight;
  alpha = clamp(alpha, 0.0, 1.0);
  gl_FragColor = vec4(color * alpha, glowing ? alpha * 0.55 : alpha);
}`;

const STROKES: Record<PathKind, number> = { plain: 0, excite: 0, modulate: 1, inhibit: 2 };

/** Builds one ribbon per line. Its width is given by the shader, so that it always faces the viewer. */
function createRibbons(paths: readonly PlayedPath[]): BufferGeometry {
  const lists = { position: [] as number[], ahead: [] as number[], traits: [] as number[], kind: [] as number[] };
  const index: number[] = [];
  paths.forEach(({ course: { places, length }, kind, fades }, line) => {
    places.forEach((place, sample) => {
      const [before, after] = [places[Math.max(sample - 1, 0)]!, places[Math.min(sample + 1, SAMPLES - 1)]!];
      for (const side of [-1, 1]) {
        lists.position.push(...place);
        lists.ahead.push(after[0] - before[0], after[1] - before[1], after[2] - before[2]);
        lists.traits.push((length * sample) / (SAMPLES - 1), length, side, line);
        lists.kind.push(STROKES[kind], fades ? 1 : 0);
      }
      const corner = (line * SAMPLES + sample) * 2;
      if (sample > 0) index.push(corner - 2, corner - 1, corner, corner, corner - 1, corner + 1);
    });
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(lists.position), 3));
  geometry.setAttribute('ahead', new BufferAttribute(new Float32Array(lists.ahead), 3));
  geometry.setAttribute('traits', new BufferAttribute(new Float32Array(lists.traits), 4));
  geometry.setAttribute('kind', new BufferAttribute(new Float32Array(lists.kind), 2));
  geometry.setIndex(index);
  return geometry;
}

/** Turns a place of the model into one of the stage. */
const onStage = ([x, y, z]: Place): Place => [x * SCALE, y * SCALE, z * SCALE];

/** Draws lines, signals, and the signs at the ends. It stands on the stage itself, not inside the enlarged brain. */
export function Lines({ play, palette, order }: { play: BrainPlay; palette: StagePalette; order: number }) {
  const geometry = useMemo(() => createRibbons(play.paths), [play]);
  const { material, values } = useMemo(() => {
    const own = {
      levels: { value: Array<number>(MOST_PATHS).fill(0) },
      heads: { value: Array.from({ length: MOST_PATHS }, () => new Vector4()) },
      heats: { value: Array.from({ length: MOST_PATHS }, () => new Vector4()) },
    };
    return {
      values: own,
      material: new ShaderMaterial({
        vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, premultipliedAlpha: true, depthWrite: false, depthTest: false, side: 2,
        uniforms: {
          ...own, width: { value: 0.028 * SCALE }, glowing: { value: palette.glowing },
          cool: { value: palette.primary }, calm: { value: read('--scene-inhibit') }, changing: { value: palette.transmitter },
          signal: { value: palette.signal }, core: { value: palette.glowing ? palette.signalCore : palette.signal },
        },
      }),
    };
  }, [palette]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  const ribbons = useRef<Mesh>(null);
  useMoment((time) => {
    const { lines } = play.stateAt(time);
    // Without a line there is nothing to draw, which saves its triangles.
    if (ribbons.current) ribbons.current.visible = lines.some(({ level }) => level > 0);
    lines.forEach(({ level, heads: [a, b, c, d] }, line) => {
      values.levels.value[line] = level;
      values.heads.value[line]!.set(a!.at, b!.at, c!.at, d!.at);
      values.heats.value[line]!.set(a!.strength, b!.strength, c!.strength, d!.strength);
    });
  });

  const tones: Record<PathKind, Color> = { plain: palette.signal, excite: palette.signal, inhibit: read('--scene-inhibit'), modulate: palette.transmitter };
  /** Puts a bright point on the head of every signal. */
  const shine = (sprites: Sprite[], time: number) => {
    const { lines } = play.stateAt(time);
    lines.forEach(({ level, heads }, line) => {
      const { course, kind, fades } = play.paths[line]!;
      heads.forEach(({ at, strength }, slot) => {
        const sprite = sprites[line * HEADS + slot]!;
        // It melts into the place where the line ends, or goes with a line that fades out.
        const share = at / course.length;
        const leave = fades ? Math.max(0, 1 - share * share) : Math.min(1, Math.max(0, (course.length + 0.1 - at) / 0.16));
        sprite.strength = strength * leave * Math.min(1, level * 1.25);
        if (sprite.strength <= 0) return;
        sprite.at = onStage(placeOn(course, at));
        sprite.size = 0.062 * SCALE;
        sprite.color = tones[kind];
      });
    });
  };

  const signed = useMemo(() => play.paths.flatMap(({ kind, course }, line) => (kind === 'excite' || kind === 'inhibit' ? [{ line, kind, at: onStage(course.places.at(-1)!) }] : [])).slice(0, 8), [play]);
  const signs = useMemo(() => signed.map(({ kind, at }): Sign => ({ at, kind: kind === 'excite' ? '+' : '−', size: 0.13, before: 0.6 })), [signed]);
  return (
    <>
      <mesh ref={ribbons} geometry={geometry} material={material} renderOrder={order} frustumCulled={false} scale={SCALE} />
      <Sprites key={play.paths.length} count={play.paths.length * HEADS} palette={palette} update={shine} core={0.3} hideable={false} order={order + 0.1} />
      {signs.length > 0 && (
        <Signs signs={signs} ink={read('--color-text')} shade={palette.ground} strength={(index, time) => play.stateAt(time).lines[signed[index]!.line]!.level} order={order + 1} />
      )}
    </>
  );
}
