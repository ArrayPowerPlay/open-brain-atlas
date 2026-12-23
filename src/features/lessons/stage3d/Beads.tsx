/**
 * Small shining balls: molecules, and ions that carry their chemical symbol. They always face the viewer, so a symbol
 * can be read from every side. All balls of one group are drawn in a single call.
 */
import { useThree } from '@react-three/fiber';
import { useEffect, useMemo, useState } from 'react';
import {
  CanvasTexture, CustomBlending, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, OneFactor,
  OneMinusSrcAlphaFactor, PlaneGeometry, ShaderMaterial, type Color,
} from 'three';
import { useMoment } from './moment.ts';
import type { StagePalette } from './palette.ts';

/** Symbols that a ball can carry: letters and raised charge. */
const SYMBOLS = [['Ca', '2+'], ['Na', '+'], ['K', '+'], ['Mg', '2+']] as const;
/** Number of each symbol; a ball without one has `PLAIN`. */
export const SYMBOL = { calcium: 0, sodium: 1, potassium: 2, magnesium: 3 } as const;
export const PLAIN = -1;

/** Pixels for one symbol in the texture. */
const CELL = 256;
/** Size of the letters in that picture, and the most room that a symbol may take up. */
const LETTERS = 128;
const WIDEST = 212;

export interface Bead {
  x: number;
  y: number;
  z: number;
  radius: number;
  color: Color;
  /** 0 hides it, 1 shows it fully. */
  strength: number;
  symbol: number;
}

const VERTEX = /* glsl */ `
attribute vec4 spot;
attribute vec4 tone;
attribute float symbol;
varying vec2 vCorner;
varying vec4 vTone;
varying float vSymbol;
void main() {
  vCorner = position.xy * 3.6;
  vTone = tone;
  vSymbol = symbol;
  vec4 seen = modelViewMatrix * vec4(spot.xyz, 1.0);
  seen.xy += vCorner * spot.w;
  gl_Position = projectionMatrix * seen;
}`;

const FRAGMENT = /* glsl */ `
uniform bool glowing;
uniform sampler2D symbols;
varying vec2 vCorner;
varying vec4 vTone;
varying float vSymbol;
void main() {
  float distance = length(vCorner);
  if (vTone.a <= 0.0 || distance > 1.8) discard;
  float soft = fwidth(distance);
  float ball = 1.0 - smoothstep(1.0 - soft, 1.0 + soft * 0.4, distance);
  float height = sqrt(max(0.0, 1.0 - distance * distance));
  vec3 normal = vec3(vCorner, height);
  bool named = vSymbol > -0.5;
  vec3 color;
  if (named) {
    /* An ion: clear glass with a coloured edge, so that the symbol in its middle stands out. */
    float rim = pow(1.0 - height, 1.7);
    float above = 0.5 + 0.5 * normal.y;
    float gleam = pow(max(dot(normal, normalize(vec3(-0.45, 0.75, 0.5))), 0.0), 45.0);
    /* Light that has crossed the ball gathers on the far side, as in a drop of glass. */
    float gathered = pow(max(dot(normal, normalize(vec3(0.35, -0.8, 0.45))), 0.0), 5.0);
    /* Read outside of any branch on the distance, or the picture would be grainy at the edge. */
    vec2 place = vec2((clamp(vCorner.x, -0.98, 0.98) * 0.5 + 0.5 + floor(vSymbol + 0.5)) / ${SYMBOLS.length}.0, clamp(vCorner.y, -0.98, 0.98) * 0.5 + 0.5);
    float mark = texture2D(symbols, place).a;
    if (glowing) {
      color = vTone.rgb * (0.2 + 0.14 * above + 0.3 * gathered) + mix(vTone.rgb, vec3(1.0), 0.3 * above) * rim * 1.05 + vec3(gleam * 0.55);
      color = mix(color, mix(vTone.rgb, vec3(1.0), 0.84), mark);
    } else {
      color = mix(vec3(1.0), vTone.rgb, 0.17 + 0.13 * (1.0 - above) + 0.75 * rim) + vec3(gleam * 0.5);
      color = mix(color, vTone.rgb * 0.82, mark);
    }
  } else {
    float lit = 0.62 + 0.38 * dot(normal, normalize(vec3(-0.35, 0.65, 0.65)));
    float shine = pow(max(dot(normal, normalize(vec3(-0.38, 0.62, 0.7))), 0.0), 26.0);
    color = vTone.rgb * lit * (glowing ? 1.12 : 1.0);
    color = mix(color, vec3(1.0), shine * 0.8 + (glowing ? 0.5 * height * height : 0.0));
    /* The edge catches the light, as on wet glass. */
    color += vTone.rgb * pow(1.0 - height, 3.0) * (glowing ? 0.35 : -0.25);
  }
  float cover = ball * (named ? 1.0 : 0.9);
  float away = clamp((1.8 - distance) / 0.8, 0.0, 1.0);
  float halo = (1.0 - ball) * away * away * (glowing ? 0.34 : 0.16);
  gl_FragColor = vec4(color * cover + vTone.rgb * halo, cover + (glowing ? 0.0 : halo)) * vTone.a;
}`;

/** Writes all symbols next to each other. The balls take only the transparency from here, the colour is their own. */
function writeSymbols(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const family = getComputedStyle(document.body).fontFamily;
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.textBaseline = 'alphabetic';
  SYMBOLS.forEach(([letters, charge], index) => {
    /** Returns the width of both parts at a font size, and leaves the font of the letters set. */
    const measure = (size: number) => {
      context.font = `700 ${size * 0.74}px ${family}`;
      const extra = context.measureText(charge).width;
      context.font = `600 ${size}px ${family}`;
      return { width: context.measureText(letters).width, extra };
    };
    // Long symbols are written smaller, so that they stay clear of the edge of the ball.
    const wanted = measure(LETTERS);
    const size = LETTERS * Math.min(1, WIDEST / (wanted.width + wanted.extra));
    const { width, extra } = measure(size);
    const left = CELL * (index + 0.5) - (width + extra) / 2;
    const base = CELL / 2 + size * 0.36;
    context.fillText(letters, left, base);
    context.font = `700 ${size * 0.74}px ${family}`;
    context.fillText(charge, left + width, base - size * 0.3);
  });
}

/** The balls of one group and the buffers that hand them to the graphics card. */
class Cluster {
  readonly geometry = new InstancedBufferGeometry();
  readonly beads: Bead[];
  private readonly spot: InstancedBufferAttribute;
  private readonly tone: InstancedBufferAttribute;
  private readonly symbol: InstancedBufferAttribute;

  constructor(count: number, color: Color) {
    const plane = new PlaneGeometry(1, 1);
    this.beads = Array.from({ length: count }, () => ({ x: 0, y: 0, z: 0, radius: 0, color, strength: 0, symbol: PLAIN }));
    this.spot = new InstancedBufferAttribute(new Float32Array(count * 4), 4);
    this.tone = new InstancedBufferAttribute(new Float32Array(count * 4), 4);
    this.symbol = new InstancedBufferAttribute(new Float32Array(count), 1);
    this.geometry.index = plane.index;
    this.geometry.setAttribute('position', plane.getAttribute('position'));
    this.geometry.setAttribute('spot', this.spot);
    this.geometry.setAttribute('tone', this.tone);
    this.geometry.setAttribute('symbol', this.symbol);
    this.geometry.instanceCount = count;
  }

  /** Copies the balls to the buffers. */
  upload() {
    for (let index = 0; index < this.beads.length; index += 1) {
      const { x, y, z, radius, color, strength, symbol } = this.beads[index]!;
      this.spot.setXYZW(index, x, y, z, radius);
      this.tone.setXYZW(index, color.r, color.g, color.b, strength);
      this.symbol.setX(index, symbol);
    }
    this.spot.needsUpdate = true;
    this.tone.needsUpdate = true;
    this.symbol.needsUpdate = true;
  }
}

interface BeadsProps {
  /** Number of balls. It must not change. */
  count: number;
  palette: StagePalette;
  /** Fills in all balls for a moment. The array holds the balls of the last call; change them in place. */
  update: (beads: Bead[], time: number) => void;
  order: number;
}

/** Draws a group of balls that is set anew for every moment. Later balls lie on top of earlier ones. */
export function Beads({ count, palette, update, order }: BeadsProps) {
  const invalidate = useThree((state) => state.invalidate);
  const [cluster] = useState(() => new Cluster(count, palette.primary));
  const symbols = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = CELL * SYMBOLS.length;
    canvas.height = CELL;
    writeSymbols(canvas);
    const texture = new CanvasTexture(canvas);
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    texture.anisotropy = 4;
    return { canvas, texture };
  }, []);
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
        uniforms: { glowing: { value: palette.glowing }, symbols: { value: symbols.texture } },
      }),
    [palette, symbols],
  );
  useEffect(() => {
    let gone = false;
    // The page's own font may arrive after the first picture.
    void document.fonts.ready.then(() => {
      if (gone) return;
      writeSymbols(symbols.canvas);
      symbols.texture.needsUpdate = true;
      invalidate();
    });
    return () => {
      gone = true;
      symbols.texture.dispose();
    };
  }, [symbols, invalidate]);
  useEffect(() => () => cluster.geometry.dispose(), [cluster]);
  useEffect(() => () => material.dispose(), [material]);
  useMoment((time) => {
    update(cluster.beads, time);
    cluster.upload();
  });
  return <mesh geometry={cluster.geometry} material={material} renderOrder={order} frustumCulled={false} />;
}
