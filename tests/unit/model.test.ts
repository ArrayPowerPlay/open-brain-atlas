/// <reference types="node" />
/**
 * Checks that the region structure and the published brain model describe the same set of meshes.
 * Only the JSON part of the real GLB is read, so no 3D decoder is needed.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CONTEXT_MESHES, REGION_STRUCTURE, getRegionMeshes } from '../../src/data/regions/structure';

/** The parts of a glTF document these tests look at. */
interface GltfDocument {
  nodes: { name?: string; mesh?: number }[];
  meshes: { name?: string; primitives: { indices: number; attributes: Record<string, number> }[] }[];
  accessors: { count: number }[];
  extensionsRequired?: string[];
}

const MAX_BYTES = 10 * 1024 * 1024;
const file = readFileSync(resolve(process.cwd(), 'public/models/brain.glb'));

/** Reads the JSON chunk of a binary glTF file. */
function readGltf(buffer: Buffer): GltfDocument {
  expect(buffer.toString('latin1', 0, 4)).toBe('glTF');
  expect(buffer.toString('latin1', 16, 20)).toBe('JSON');
  return JSON.parse(buffer.toString('utf8', 20, 20 + buffer.readUInt32LE(12))) as GltfDocument;
}

const gltf = readGltf(file);
const modelMeshes = gltf.nodes.filter((node) => node.mesh !== undefined).map((node) => node.name ?? '');
const regionMeshes = REGION_STRUCTURE.flatMap((region) => region.meshes);

describe('brain model and region structure', () => {
  it('uses the same meshes in the data and in the model', () => {
    expect([...regionMeshes, ...CONTEXT_MESHES.map((mesh) => mesh.id)].sort()).toEqual([...modelMeshes].sort());
  });

  it('gives every mesh to exactly one region or one context entry', () => {
    const all = [...regionMeshes, ...CONTEXT_MESHES.map((mesh) => mesh.id)];
    expect(new Set(all).size).toBe(all.length);
    expect(new Set(modelMeshes).size).toBe(modelMeshes.length);
  });

  it('has unique kebab-case region ids and at least one own mesh per region', () => {
    const ids = REGION_STRUCTURE.map((region) => region.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const region of REGION_STRUCTURE) {
      expect(region.id).toMatch(/^[a-z]+(-[a-z]+)*$/);
      expect(region.meshes.length).toBeGreaterThan(0);
    }
  });

  it('covers between 15 and 20 regions', () => {
    expect(REGION_STRUCTURE.length).toBeGreaterThanOrEqual(15);
    expect(REGION_STRUCTURE.length).toBeLessThanOrEqual(20);
  });

  it('points every parent to an existing top-level region on the same layer', () => {
    for (const region of REGION_STRUCTURE) {
      if (region.parent === null) continue;
      const parent = REGION_STRUCTURE.find((other) => other.id === region.parent);
      expect(parent, `parent of ${region.id}`).toBeDefined();
      expect(parent?.parent).toBeNull();
      expect(parent?.layer).toBe(region.layer);
    }
  });

  it('collects the meshes of a region together with those of its children', () => {
    expect(getRegionMeshes('frontal-lobe').sort()).toEqual(['frontal-lobe', 'motor-cortex', 'prefrontal-cortex']);
    expect(getRegionMeshes('motor-cortex')).toEqual(['motor-cortex']);
    for (const region of REGION_STRUCTURE) {
      expect(getRegionMeshes(region.id)).toEqual(expect.arrayContaining([...region.meshes]));
    }
  });

  it('stays light enough for the web and phones', () => {
    expect(file.byteLength).toBeLessThan(MAX_BYTES);
    const triangles = gltf.meshes
      .flatMap((mesh) => mesh.primitives)
      .reduce((sum, part) => sum + (gltf.accessors[part.indices]?.count ?? 0) / 3, 0);
    expect(triangles).toBeGreaterThan(100_000);
    expect(triangles).toBeLessThan(500_000);
  });

  it('carries smooth normals and baked shading, compressed with meshopt', () => {
    expect(gltf.extensionsRequired).toContain('EXT_meshopt_compression');
    for (const part of gltf.meshes.flatMap((mesh) => mesh.primitives)) {
      expect(Object.keys(part.attributes)).toEqual(expect.arrayContaining(['POSITION', 'NORMAL', 'COLOR_0']));
    }
  });
});
