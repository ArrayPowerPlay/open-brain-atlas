/**
 * Checks that the light lesson model (`brain-lesson-light.glb`) keeps smooth normals close to the full
 * reference model (`brain.glb`) across the visible outer cortex and cerebellum.
 * Measures the angle between each simplified triangle's interpolated normal at its centroid and the
 * smooth barycentric normal at the closest point on the same region of `brain.glb`.
 */
import { readFileSync } from 'node:fs';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Triangle, Vector3, type Mesh } from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { beforeAll, describe, expect, it } from 'vitest';

/** Cortical regions and cerebellum whose folds dominate the visible phone silhouette and shading. */
const VISIBLE_FOLDS = [
  'frontal-lobe',
  'prefrontal-cortex',
  'motor-cortex',
  'parietal-lobe',
  'somatosensory-cortex',
  'temporal-lobe',
  'occipital-lobe',
  'insula',
  'cingulate-cortex',
  'cerebellum',
] as const;

/** Maximum triangles sampled per mesh so the check stays well under 3 seconds. */
const MAX_SAMPLES_PER_MESH = 1500;

interface AngleStats {
  mean: number;
  p95: number;
}

/** Loads a GLB file from `public/models/` and returns its child meshes keyed by region id. */
async function loadModel(fileName: string): Promise<Map<string, Mesh>> {
  const file = readFileSync(`public/models/${fileName}`);
  const data = new ArrayBuffer(file.byteLength);
  new Uint8Array(data).set(file);
  const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data, '');
  return new Map(scene.children.map((child) => [child.name, child as Mesh]));
}

/**
 * Computes mean and 95th-percentile normal angle deviation (degrees) between a simplified mesh
 * and its full-resolution counterpart at sampled triangle centroids.
 */
function measureCentroidNormalError(fullMesh: Mesh, slimMesh: Mesh): AngleStats {
  const fullGeo = fullMesh.geometry;
  const slimGeo = slimMesh.geometry;
  const bvh = new MeshBVH(fullGeo);
  const fullPos = fullGeo.getAttribute('position');
  const fullNorm = fullGeo.getAttribute('normal');
  const fullIdx = fullGeo.index!;
  const slimPos = slimGeo.getAttribute('position');
  const slimNorm = slimGeo.getAttribute('normal');
  const slimIdx = slimGeo.index!;

  const fullScale = fullMesh.scale;
  const fullTrans = fullMesh.position;
  const slimScale = slimMesh.scale;
  const slimTrans = slimMesh.position;

  const triCount = slimIdx.count / 3;
  const stride = Math.max(1, Math.floor(triCount / MAX_SAMPLES_PER_MESH));
  const angles: number[] = [];

  const centroid = new Vector3();
  const slimN = new Vector3();
  const fullN = new Vector3();
  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  const na = new Vector3();
  const nb = new Vector3();
  const nc = new Vector3();
  const bary = new Vector3();
  const hit = { point: new Vector3(), distance: 0, faceIndex: 0 };

  for (let tri = 0; tri < triCount; tri += stride) {
    const i0 = slimIdx.getX(tri * 3);
    const i1 = slimIdx.getX(tri * 3 + 1);
    const i2 = slimIdx.getX(tri * 3 + 2);
    a.fromBufferAttribute(slimPos, i0);
    b.fromBufferAttribute(slimPos, i1);
    c.fromBufferAttribute(slimPos, i2);
    centroid.set(0, 0, 0).add(a).add(b).add(c).multiplyScalar(1 / 3);
    centroid.set(
      (centroid.x * slimScale.x + slimTrans.x - fullTrans.x) / fullScale.x,
      (centroid.y * slimScale.y + slimTrans.y - fullTrans.y) / fullScale.y,
      (centroid.z * slimScale.z + slimTrans.z - fullTrans.z) / fullScale.z,
    );

    na.fromBufferAttribute(slimNorm, i0);
    nb.fromBufferAttribute(slimNorm, i1);
    nc.fromBufferAttribute(slimNorm, i2);
    slimN.set(0, 0, 0).add(na).add(nb).add(nc).normalize();

    bvh.closestPointToPoint(centroid, hit);
    const j0 = fullIdx.getX(hit.faceIndex * 3);
    const j1 = fullIdx.getX(hit.faceIndex * 3 + 1);
    const j2 = fullIdx.getX(hit.faceIndex * 3 + 2);
    a.fromBufferAttribute(fullPos, j0);
    b.fromBufferAttribute(fullPos, j1);
    c.fromBufferAttribute(fullPos, j2);
    Triangle.getBarycoord(hit.point, a, b, c, bary);
    na.fromBufferAttribute(fullNorm, j0);
    nb.fromBufferAttribute(fullNorm, j1);
    nc.fromBufferAttribute(fullNorm, j2);
    fullN.set(0, 0, 0).addScaledVector(na, bary.x).addScaledVector(nb, bary.y).addScaledVector(nc, bary.z).normalize();

    const dot = Math.max(-1, Math.min(1, slimN.dot(fullN)));
    angles.push((Math.acos(dot) * 180) / Math.PI);
  }

  angles.sort((x, y) => x - y);
  const mean = angles.reduce((sum, value) => sum + value, 0) / angles.length;
  const p95 = angles[Math.floor(angles.length * 0.95)]!;
  return { mean, p95 };
}

let full: Map<string, Mesh>;
let light: Map<string, Mesh>;

beforeAll(async () => {
  await MeshoptDecoder.ready;
  [full, light] = await Promise.all([loadModel('brain.glb'), loadModel('brain-lesson-light.glb')]);
}, 15_000);

describe('brain-lesson-light.glb smooth normals', () => {
  it('stays under 0.7 MB and keeps smooth normals close to the full model across cortical folds and cerebellum', () => {
    const stats = VISIBLE_FOLDS.map((name) => ({ name, ...measureCentroidNormalError(full.get(name)!, light.get(name)!) }));
    const overallMean = stats.reduce((sum, item) => sum + item.mean, 0) / stats.length;
    const worstP95 = Math.max(...stats.map((item) => item.p95));
    const detail = stats.map(({ name, mean, p95 }) => `${name}: mean ${mean.toFixed(1)}°, p95 ${p95.toFixed(1)}°`).join('\n');

    expect(readFileSync('public/models/brain-lesson-light.glb').byteLength).toBeLessThan(700_000);
    expect(overallMean, `Average centroid normal error is too high:\n${detail}`).toBeLessThan(16);
    expect(worstP95, `Worst region p95 centroid normal error is too high:\n${detail}`).toBeLessThan(95);
    const cerebellum = stats.find((item) => item.name === 'cerebellum')!;
    expect(cerebellum.mean, `Cerebellum mean error is too high: ${cerebellum.mean.toFixed(1)}°`).toBeLessThan(15);
    expect(cerebellum.p95, `Cerebellum p95 error is too high: ${cerebellum.p95.toFixed(1)}°`).toBeLessThan(35);
    const temporal = stats.find((item) => item.name === 'temporal-lobe')!;
    expect(temporal.p95, `Temporal lobe p95 error is too high: ${temporal.p95.toFixed(1)}°`).toBeLessThan(70);
  });

  it('keeps unit-length vertex normals transferred from the full model', () => {
    for (const [name, slimMesh] of light) {
      const normals = slimMesh.geometry.getAttribute('normal');
      for (let i = 0; i < normals.count; i += 1) {
        const length = Math.hypot(normals.getX(i), normals.getY(i), normals.getZ(i));
        expect(length, `${name} vertex ${i} normal length`).toBeGreaterThan(0.95);
        expect(length, `${name} vertex ${i} normal length`).toBeLessThan(1.05);
      }
    }
  });
});
