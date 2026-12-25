/**
 * Tests for the soft border of lit cortex: a region of the cortex is an open sheet cut out of the folds, so its light has to
 * fade out towards the cut, and both sides of the sheet have to be drawn. Closed parts such as the thalamus stay as they are.
 */
import { BufferAttribute, BufferGeometry, ShaderLib, Vector3, type Material, type WebGLProgramParametersWithUniforms, type WebGLRenderer } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { createTissueLight } from '../../brain/scene/tissueMaterial.ts';
import { createLitDepth, createLitGlass } from './brainGlass.ts';
import type { BrainShapes } from './brainModel3d.ts';
import { loadShapes } from './loadModel.ts';
import { EDGE, FAR, measureEdge } from './openEdge.ts';

let shapes: BrainShapes;
beforeAll(async () => {
  shapes = await loadShapes('light');
}, 60_000);

/** Builds a flat grid of `size` by `size` squares, `step` apart. */
function grid(size: number, step: number): BufferGeometry {
  const places: number[] = [];
  const index: number[] = [];
  for (let y = 0; y <= size; y += 1) for (let x = 0; x <= size; x += 1) places.push(x * step, y * step, 0);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const corner = y * (size + 1) + x;
      index.push(corner, corner + 1, corner + size + 2, corner, corner + size + 2, corner + size + 1);
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute('position', new BufferAttribute(new Float32Array(places), 3));
  shape.setAttribute('inward', new BufferAttribute(new Float32Array(places.length / 3).fill(FAR), 1));
  shape.setIndex(new BufferAttribute(new Uint32Array(index), 1));
  shape.setDrawRange(0, index.length);
  return shape;
}

/** Returns the shader that a material ends up with, starting from one of Three.js. */
function shaderOf(material: Material, base: 'standard' | 'basic') {
  const { vertexShader, fragmentShader } = ShaderLib[base];
  const shader = { uniforms: {}, vertexShader, fragmentShader } as unknown as WebGLProgramParametersWithUniforms;
  material.onBeforeCompile(shader, null as unknown as WebGLRenderer);
  return shader;
}

describe('the border of an open sheet', () => {
  it('is measured along the sheet, from 0 at the cut up to the largest distance', () => {
    const sheet = grid(6, FAR / 2);
    expect(measureEdge(sheet)).toBe(true);
    const inward = sheet.getAttribute('inward');
    const at = (x: number, y: number) => inward.getX(y * 7 + x);
    expect(at(0, 3)).toBe(0);
    expect(at(3, 0)).toBe(0);
    expect(at(1, 3)).toBeCloseTo(FAR / 2, 5);
    expect(at(3, 3)).toBeCloseTo(FAR, 5);
  });

  it('exists on regions of the cortex, and leaves enough of them at full light', () => {
    for (const id of ['motor-cortex', 'somatosensory-cortex', 'cingulate-cortex', 'insula']) {
      const part = shapes.parts.get(id)!;
      expect(measureEdge(part), id).toBe(true);
      const { index, drawRange: { start, count } } = part;
      const inward = part.getAttribute('inward');
      let [whole, full, least] = [0, 0, FAR];
      const [a, b, c] = [new Vector3(), new Vector3(), new Vector3()];
      for (let corner = start; corner < start + count; corner += 3) {
        const points = [0, 1, 2].map((next) => index!.getX(corner + next));
        [a, b, c].forEach((place, next) => place.fromBufferAttribute(part.getAttribute('position'), points[next]!));
        const area = b.sub(a).cross(c.sub(a)).length() / 2;
        const middle = points.reduce((sum, point) => sum + inward.getX(point) / 3, 0);
        whole += area;
        if (middle > EDGE / 2) full += area;
        least = Math.min(least, ...points.map((point) => inward.getX(point)));
      }
      expect(least, id).toBe(0);
      expect(full / whole, id).toBeGreaterThan(0.6);
    }
  });

  it('does not exist on closed parts, whose light stays whole', () => {
    for (const id of ['thalamus', 'amygdala', 'basal-ganglia', 'cerebellum', 'white-matter']) {
      const part = shapes.parts.get(id)!;
      expect(measureEdge(part), id).toBe(false);
      expect(part.getAttribute('inward').getX(part.index!.getX(part.drawRange.start)), id).toBeCloseTo(FAR, 5);
    }
  });
});

describe('the materials of a lit part', () => {
  it('fade towards the border and share one switch for the open sheet', () => {
    const glass = createLitGlass(createTissueLight());
    const depth = createLitDepth(glass, true);
    for (const shader of [shaderOf(glass.material, 'standard'), shaderOf(depth, 'basic')]) {
      expect(shader.vertexShader).toContain('vInward = inward;');
      expect(shader.fragmentShader).toContain('gl_FrontFacing');
      expect(shader.uniforms.sheet).toBe(glass.sheet);
    }
  });
});
