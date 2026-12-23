/**
 * Channel proteins in a membrane, drawn in one call: four lobes around a pore that opens and closes.
 */
import { useEffect, useMemo } from 'react';
import {
  Color, CustomBlending, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, Matrix4, OneFactor, OneMinusSrcAlphaFactor, Quaternion,
  ShaderMaterial, SphereGeometry, Vector3, BufferAttribute, BufferGeometry,
} from 'three';
import { readToken } from '../../../styles/tokens.ts';
import { useMoment } from './moment.ts';
import type { StagePalette } from './palette.ts';

/** What changes about a channel: how far it is open (0–1) and how bright it is (0–1). */
export interface ChannelState {
  open: number;
  level: number;
}

/** Radius of a shut channel, and how far it reaches out of the membrane and into the cell. */
const SIZE = { radius: 0.082, height: 0.13 } as const;

/** Returns the colour of Na⁺ and its channels in the current theme. */
export function useSodiumColor(palette: StagePalette): Color {
  // The token changes with the theme, and so does the palette.
  return useMemo(() => (palette.glowing, new Color(readToken('--scene-sodium') || '#ff9f63').convertLinearToSRGB()), [palette]);
}

/** Builds one shut channel that stands upright. `away` is the direction in which a lobe moves when the pore opens. */
function createShape(light: boolean): BufferGeometry {
  const lobe = light ? new SphereGeometry(1, 6, 4) : new SphereGeometry(1, 7, 6);
  const source = lobe.getAttribute('position');
  const lists = { position: [] as number[], normal: [] as number[], away: [] as number[] };
  const index: number[] = [];
  for (let item = 0; item < 4; item += 1) {
    const angle = (item / 4) * Math.PI * 2 + Math.PI / 4;
    const [x, z] = [Math.cos(angle), Math.sin(angle)];
    const start = lists.position.length / 3;
    for (let vertex = 0; vertex < source.count; vertex += 1) {
      const [px, py, pz] = [source.getX(vertex), source.getY(vertex), source.getZ(vertex)];
      lists.position.push((x * 0.5 + px * 0.47) * SIZE.radius, py * SIZE.height, (z * 0.5 + pz * 0.47) * SIZE.radius);
      const normal = new Vector3(px / 0.47 / SIZE.radius, py / SIZE.height, pz / 0.47 / SIZE.radius).normalize();
      lists.normal.push(normal.x, normal.y, normal.z);
      lists.away.push(x, 0, z);
    }
    index.push(...[...lobe.index!.array].map((vertex) => vertex + start));
  }
  lobe.dispose();
  const shape = new BufferGeometry();
  for (const [name, list] of Object.entries(lists)) shape.setAttribute(name, new BufferAttribute(new Float32Array(list), 3));
  return shape.setIndex(index);
}

const VERTEX = /* glsl */ `
attribute vec3 away;
attribute vec2 state;
varying vec3 vNormal;
varying vec3 vToEye;
varying vec2 vState;
varying float vInner;
void main() {
  vec3 place = position + away * state.x * ${(SIZE.radius * 0.42).toFixed(4)};
  vec4 seen = modelViewMatrix * instanceMatrix * vec4(place, 1.0);
  vNormal = normalMatrix * mat3(instanceMatrix) * normal;
  vToEye = -seen.xyz;
  vState = state;
  vInner = clamp(-dot(normal, away), 0.0, 1.0);
  gl_Position = projectionMatrix * seen;
}`;

const FRAGMENT = /* glsl */ `
uniform vec3 restColor;
uniform vec3 openColor;
uniform vec3 rimColor;
uniform vec3 coreColor;
uniform bool glowing;
varying vec3 vNormal;
varying vec3 vToEye;
varying vec2 vState;
varying float vInner;
void main() {
  vec3 normal = normalize(vNormal);
  vec3 toEye = normalize(vToEye);
  float light = 0.55 + 0.5 * clamp(dot(normal, normalize(vec3(-0.35, 0.8, 0.5))) * 0.5 + 0.5, 0.0, 1.0);
  float rim = pow(1.0 - abs(dot(normal, toEye)), 2.4);
  float shine = pow(max(dot(normal, normalize(toEye + normalize(vec3(-0.45, 0.8, 0.55)))), 0.0), 40.0);
  vec3 color = mix(restColor, openColor, vState.x) * light * (1.0 - 0.45 * vInner * (1.0 - vState.x));
  color = mix(color, rimColor, rim * (glowing ? 0.55 : 0.35)) + shine * 0.35;
  /* An open pore glows from within. */
  color = mix(color, coreColor, vInner * vState.x * 0.6);
  float cover = mix(0.25, 1.0, vState.y);
  gl_FragColor = vec4(color * cover, cover);
}`;

/** The channels of one group and the buffer that hands their state to the graphics card. */
class ChannelGroup {
  readonly mesh: InstancedMesh;
  private readonly states: ChannelState[];
  private readonly buffer: InstancedBufferAttribute;

  constructor(spots: ChannelsProps['spots'], light: boolean) {
    const shape = createShape(light);
    this.buffer = new InstancedBufferAttribute(new Float32Array(spots.length * 2), 2);
    this.buffer.setUsage(DynamicDrawUsage);
    shape.setAttribute('state', this.buffer);
    this.states = spots.map(() => ({ open: 0, level: 1 }));
    this.mesh = new InstancedMesh(shape, undefined, spots.length);
    this.mesh.frustumCulled = false;
    const [up, turn, size] = [new Vector3(0, 1, 0), new Quaternion(), new Vector3(1, 1, 1)];
    spots.forEach(({ at, outward }, index) => this.mesh.setMatrixAt(index, new Matrix4().compose(at, turn.setFromUnitVectors(up, outward), size)));
  }

  /** Lets `update` change the channels, then copies their state to the buffer. */
  apply(update: (states: ChannelState[]) => void) {
    update(this.states);
    for (let index = 0; index < this.states.length; index += 1) {
      this.buffer.setXY(index, this.states[index]!.open, this.states[index]!.level);
    }
    this.buffer.needsUpdate = true;
  }

  /** Frees the memory on the graphics card. */
  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.dispose();
  }
}

interface ChannelsProps {
  /** Where the channels sit in the membrane, and the direction that leads out of the cell. Must be stable. */
  spots: readonly { at: Vector3; outward: Vector3 }[];
  palette: StagePalette;
  /** Fills in all channels for a moment. The array holds the values of the last call; change them in place. */
  update: (states: ChannelState[], time: number) => void;
  order: number;
  /** Draws simpler shapes, for phones and slow devices. */
  light?: boolean;
}

/** Draws the channels. Draw them after the depth of the membrane, which hides those on the far side. */
export function Channels({ spots, palette, update, order, light = false }: ChannelsProps) {
  const sodium = useSodiumColor(palette);
  const group = useMemo(() => new ChannelGroup(spots, light), [spots, light]);
  const material = useMemo(() => {
    const { rim, secondary, signalCore, glowing } = palette;
    return new ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: true,
      premultipliedAlpha: true,
      blending: CustomBlending,
      blendSrc: OneFactor,
      blendDst: OneMinusSrcAlphaFactor,
      uniforms: {
        restColor: { value: sodium.clone().lerp(secondary, glowing ? 0.2 : 0.15) },
        openColor: { value: sodium },
        rimColor: { value: glowing ? rim : sodium.clone().multiplyScalar(0.6) },
        coreColor: { value: signalCore },
        glowing: { value: glowing },
      },
    });
  }, [palette, sodium]);
  useEffect(() => () => group.dispose(), [group]);
  useEffect(() => () => material.dispose(), [material]);
  useMoment((time) => group.apply((states) => update(states, time)));
  return <primitive object={group.mesh} material={material} renderOrder={order} />;
}
