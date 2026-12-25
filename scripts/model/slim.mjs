/**
 * Makes the smaller copies of the brain model: `brain-medium.glb` for the 3D brain and the quiz on phones and weaker
 * computers, and two for the lessons, `brain-lesson.glb` for computers and `brain-lesson-light.glb` for phones.
 * Same meshes, names, grid and shading as `brain.glb`, with fewer triangles.
 * Run it again whenever `brain.glb` changes: node scripts/model/slim.mjs
 *
 * The tools come with three.js's type package (`meshoptimizer`), so nothing has to be installed.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { MeshoptEncoder } from 'meshoptimizer/encoder';
import { MeshoptSimplifier } from 'meshoptimizer/simplifier';
import { BufferAttribute, BufferGeometry, Triangle, Vector3 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshBVH } from 'three-mesh-bvh';

const folder = new URL('../../public/models/', import.meta.url);
/** Cortical meshes are open sheets that touch each other: their borders must stay exactly where they are. */
const SHEETS = ['frontal-lobe', 'prefrontal-cortex', 'motor-cortex', 'parietal-lobe', 'somatosensory-cortex', 'temporal-lobe', 'occipital-lobe', 'insula', 'cingulate-cortex'];
/**
 * Share of the triangles to keep. The folds of the cortex and cerebellum carry the picture; deep structures are smooth,
 * white matter mostly shines as a faint ghost through glass, and ventricles only show when lit.
 *
 * The medium copy is looked at from close by, so it also stores directions more finely (`fineNormals`) and keeps points
 * where the baked shading changes (`shading`: how much a wrong shade counts against a shifted point).
 */
const COPIES = {
  'brain-medium.glb': {
    sheets: 0.39, cerebellum: 0.34, 'white-matter': 0.4,
    midbrain: 0.4, pons: 0.4, medulla: 0.4,
    rest: 0.3, fineNormals: true, shading: 0.15,
  },
  'brain-lesson.glb': { sheets: 0.19, cerebellum: 0.11, 'white-matter': 0.16, rest: 0.3 },
  'brain-lesson-light.glb': {
    sheets: 0.19, cerebellum: 0.11, 'white-matter': 0.04,
    midbrain: 0.16, pons: 0.16, medulla: 0.16,
    rest: 0.10,
  },
};
/**
 * How much a bent normal counts against a shifted point when the simplifier chooses what to remove.
 * Kept modest so the simplifier preserves fold geometry instead of bridging across narrow sulci.
 */
const NORMAL_WEIGHT = 0.15;

/** Returns the meshes of the full model with plain numbers and their BVHs for normal transfer. */
async function read() {
  const file = readFileSync(new URL('brain.glb', folder));
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene } = await loader.parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '');
  return scene.children.map(({ name, geometry }) => {
    /** Copies an attribute into a list with three numbers per point. */
    const list = (attribute) => Float32Array.from({ length: attribute.count * 3 }, (_, index) => attribute.getComponent(Math.floor(index / 3), index % 3));
    const index = Uint32Array.from(geometry.index.array);
    const position = list(geometry.attributes.position);
    const normal = list(geometry.attributes.normal);
    const color = list(geometry.attributes.color);
    const bvhGeometry = new BufferGeometry();
    bvhGeometry.setAttribute('position', new BufferAttribute(position.slice(), 3));
    bvhGeometry.setIndex(new BufferAttribute(index.slice(), 1));
    const bvh = new MeshBVH(bvhGeometry);
    const bvhIndex = Uint32Array.from(bvhGeometry.index.array);
    return { name, index, position, normal, color, bvh, bvhIndex };
  });
}

/**
 * Transfers smooth normals from the full-resolution mesh onto every vertex of the simplified mesh.
 * Searches the same region on the full mesh and prefers triangles facing the same side (`dot > 0`)
 * so split normals along cut seams (brainstem, cerebellum) never pull a normal from the opposite cap.
 */
function transferNormals(full, slimPos, slimNorm) {
  const count = slimPos.length / 3;
  const out = new Float32Array(count * 3);
  const { bvh, bvhIndex, position: fullPos, normal: fullNorm } = full;

  const query = new Vector3();
  const current = new Vector3();
  const candidate = new Vector3();
  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  const na = new Vector3();
  const nb = new Vector3();
  const nc = new Vector3();
  const bary = new Vector3();
  const closest = new Vector3();
  const hit = { point: new Vector3(), distance: 0, faceIndex: 0 };
  const tri = new Triangle();

  /** Interpolates the smooth normal of a triangle in the full mesh at `point`. */
  const normalAt = (faceIndex, point, target) => {
    const j0 = bvhIndex[faceIndex * 3];
    const j1 = bvhIndex[faceIndex * 3 + 1];
    const j2 = bvhIndex[faceIndex * 3 + 2];
    a.set(fullPos[j0 * 3], fullPos[j0 * 3 + 1], fullPos[j0 * 3 + 2]);
    b.set(fullPos[j1 * 3], fullPos[j1 * 3 + 1], fullPos[j1 * 3 + 2]);
    c.set(fullPos[j2 * 3], fullPos[j2 * 3 + 1], fullPos[j2 * 3 + 2]);
    Triangle.getBarycoord(point, a, b, c, bary);
    na.set(fullNorm[j0 * 3], fullNorm[j0 * 3 + 1], fullNorm[j0 * 3 + 2]);
    nb.set(fullNorm[j1 * 3], fullNorm[j1 * 3 + 1], fullNorm[j1 * 3 + 2]);
    nc.set(fullNorm[j2 * 3], fullNorm[j2 * 3 + 1], fullNorm[j2 * 3 + 2]);
    target.set(0, 0, 0).addScaledVector(na, bary.x).addScaledVector(nb, bary.y).addScaledVector(nc, bary.z);
    if (target.lengthSq() > 0) target.normalize();
  };

  for (let i = 0; i < count; i += 1) {
    query.set(slimPos[i * 3], slimPos[i * 3 + 1], slimPos[i * 3 + 2]);
    current.set(slimNorm[i * 3], slimNorm[i * 3 + 1], slimNorm[i * 3 + 2]);
    if (current.lengthSq() > 0) current.normalize();

    bvh.closestPointToPoint(query, hit);
    normalAt(hit.faceIndex, hit.point, candidate);

    // If the closest face is on the opposite side (e.g., split-normal seam on a cut cap),
    // search nearby triangles for the closest same-side surface point.
    if (candidate.dot(current) <= 0.1) {
      let bestDistSq = Infinity;
      const bestNormal = new Vector3().copy(current);
      const maxRadiusSq = Math.max(hit.distance * hit.distance * 4, 1e-4);
      bvh.shapecast({
        intersectsBounds: (box) => box.distanceToPoint(query) ** 2 <= bestDistSq && box.distanceToPoint(query) ** 2 <= maxRadiusSq,
        intersectsTriangle: (_triangle, triIndex) => {
          const j0 = bvhIndex[triIndex * 3];
          const j1 = bvhIndex[triIndex * 3 + 1];
          const j2 = bvhIndex[triIndex * 3 + 2];
          tri.a.set(fullPos[j0 * 3], fullPos[j0 * 3 + 1], fullPos[j0 * 3 + 2]);
          tri.b.set(fullPos[j1 * 3], fullPos[j1 * 3 + 1], fullPos[j1 * 3 + 2]);
          tri.c.set(fullPos[j2 * 3], fullPos[j2 * 3 + 1], fullPos[j2 * 3 + 2]);
          tri.closestPointToPoint(query, closest);
          const distSq = closest.distanceToSquared(query);
          if (distSq >= bestDistSq || distSq > maxRadiusSq) return false;
          normalAt(triIndex, closest, candidate);
          if (candidate.dot(current) > 0.1) {
            bestDistSq = distSq;
            bestNormal.copy(candidate);
          }
          return false;
        },
      });
      candidate.copy(bestNormal);
    }

    out[i * 3] = candidate.x;
    out[i * 3 + 1] = candidate.y;
    out[i * 3 + 2] = candidate.z;
  }
  return out;
}

/** Removes triangles from a mesh, drops unused points, and transfers smooth normals from the full mesh. */
function slim(full, share, shading = 0) {
  const { name, index, position, normal, color } = full;
  const isSheet = SHEETS.includes(name);
  const target = Math.floor((index.length / 3) * share) * 3;
  // Direction and shade of every point. The shading is grey, so one of its three numbers is enough.
  const traits = Float32Array.from({ length: (position.length / 3) * 4 }, (_, place) => {
    const point = Math.floor(place / 4);
    return place % 4 === 3 ? color[point * 3] : normal[point * 3 + (place % 4)];
  });
  const [kept] = MeshoptSimplifier.simplifyWithAttributes(
    index, position, 3, traits, 4, [NORMAL_WEIGHT, NORMAL_WEIGHT, NORMAL_WEIGHT, shading], null, target, 0.05, isSheet ? ['LockBorder'] : [],
  );
  const [remap, count] = MeshoptEncoder.reorderMesh(kept, true, true);
  /** Moves the numbers of every point that is left to its new place. */
  const move = (values) => {
    const moved = new Float32Array(count * 3);
    remap.forEach((to, from) => {
      if (to !== 0xffffffff) moved.set(values.subarray(from * 3, from * 3 + 3), to * 3);
    });
    return moved;
  };
  const movedPos = move(position);
  const movedNorm = move(normal);
  return { name, index: kept, count, position: movedPos, normal: transferNormals(full, movedPos, movedNorm), color: move(color) };
}

/**
 * Writes meshes as a GLB with EXT_meshopt_compression, on the same grid as the full model. `fineNormals` stores directions
 * with 12 bits instead of 8, for smooth reflections from close by.
 */
function write(meshes, fineNormals = false) {
  const [normalStride, normalBits, normalType] = fineNormals ? [8, 12, 5122] : [4, 8, 5120];
  const parts = [];
  const json = {
    asset: { version: '2.0', generator: 'open-brain-atlas scripts/model/slim.mjs' },
    extensionsUsed: ['EXT_meshopt_compression', 'KHR_mesh_quantization'], extensionsRequired: ['EXT_meshopt_compression', 'KHR_mesh_quantization'],
    scene: 0, scenes: [{ nodes: meshes.map((_, index) => index) }],
    nodes: meshes.map(({ name }, mesh) => ({ name, mesh })),
    materials: [{ name: 'tissue', doubleSided: true, pbrMetallicRoughness: { roughnessFactor: 0.62, metallicFactor: 0 } }],
    meshes: [], accessors: [], bufferViews: [], buffers: [],
  };
  let [packed, plain] = [0, 0];
  /** Adds one compressed list and its accessor. Returns the number of the accessor. */
  const add = (bytes, count, stride, mode, accessor, target, filter) => {
    const data = MeshoptEncoder.encodeGltfBuffer(bytes, count, stride, mode, 0);
    json.bufferViews.push({
      buffer: 1, byteOffset: plain, byteLength: bytes.length, target, ...(mode === 'ATTRIBUTES' && { byteStride: stride }),
      extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: packed, byteLength: data.length, byteStride: stride, count, mode, ...(filter && { filter }) } },
    });
    const room = Math.ceil(data.length / 4) * 4;
    parts.push(Buffer.concat([data, Buffer.alloc(room - data.length)]));
    packed += room;
    plain += Math.ceil(bytes.length / 4) * 4;
    return json.accessors.push({ bufferView: json.bufferViews.length - 1, count, ...accessor }) - 1;
  };
  const bytesOf = (list) => new Uint8Array(list.buffer, list.byteOffset, list.byteLength);
  for (const { index, count, position, normal, color } of meshes) {
    const [places, normals, tones] = [new Int16Array(count * 4), new Float32Array(count * 4), new Uint8Array(count * 4)];
    const [min, max] = [[32767, 32767, 32767], [-32767, -32767, -32767]];
    for (let point = 0; point < count; point += 1) {
      for (let axis = 0; axis < 3; axis += 1) {
        const place = Math.round(position[point * 3 + axis] * 32767);
        places[point * 4 + axis] = place;
        min[axis] = Math.min(min[axis], place);
        max[axis] = Math.max(max[axis], place);
        normals[point * 4 + axis] = normal[point * 3 + axis];
        tones[point * 4 + axis] = Math.round(color[point * 3 + axis] * 255);
      }
      tones[point * 4 + 3] = 255;
    }
    const attributes = {
      POSITION: add(bytesOf(places), count, 8, 'ATTRIBUTES', { type: 'VEC3', componentType: 5122, normalized: true, min, max }, 34962),
      NORMAL: add(MeshoptEncoder.encodeFilterOct(normals, count, normalStride, normalBits), count, normalStride, 'ATTRIBUTES', { type: 'VEC3', componentType: normalType, normalized: true }, 34962, 'OCTAHEDRAL'),
      COLOR_0: add(tones, count, 4, 'ATTRIBUTES', { type: 'VEC4', componentType: 5121, normalized: true }, 34962),
    };
    const indices = add(bytesOf(Uint16Array.from(index)), index.length, 2, 'TRIANGLES', { type: 'SCALAR', componentType: 5123 }, 34963);
    json.meshes.push({ primitives: [{ attributes, indices, material: 0 }] });
  }
  json.buffers = [{ byteLength: packed }, { byteLength: plain, extensions: { EXT_meshopt_compression: { fallback: true } } }];
  const text = Buffer.from(JSON.stringify(json));
  const padded = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 0x20)]);
  const body = Buffer.concat(parts);
  const head = Buffer.alloc(20);
  [0x46546c67, 2, 28 + padded.length + body.length, padded.length, 0x4e4f534a].forEach((value, place) => head.writeUInt32LE(value, place * 4));
  const second = Buffer.alloc(8);
  [body.length, 0x004e4942].forEach((value, place) => second.writeUInt32LE(value, place * 4));
  return Buffer.concat([head, padded, second, body]);
}

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const full = await read();
for (const [file, shares] of Object.entries(COPIES)) {
  const meshes = full.map((mesh) => slim(mesh, shares[SHEETS.includes(mesh.name) ? 'sheets' : mesh.name] ?? shares.rest, shares.shading));
  if (meshes.some(({ count }) => count > 65_535)) throw new Error('A mesh has too many points for its index');
  const glb = write(meshes, shares.fineNormals);
  writeFileSync(new URL(file, folder), glb);
  const triangles = meshes.map(({ name, index }) => `${name} ${index.length / 3}`);
  console.log(file, glb.length, 'bytes,', meshes.reduce((sum, { index }) => sum + index.length / 3, 0), 'triangles:', triangles.join(', '));
}
