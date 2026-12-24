/**
 * Makes the two smaller copies of the brain model that the lessons use: `brain-lesson.glb` for computers and
 * `brain-lesson-light.glb` for phones. Same meshes, names, grid and shading as `brain.glb`, with fewer triangles.
 * Run it again whenever `brain.glb` changes: node scripts/model/slim.mjs
 *
 * The tools come with three.js's type package (`meshoptimizer`), so nothing has to be installed.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { MeshoptEncoder } from 'meshoptimizer/encoder';
import { MeshoptSimplifier } from 'meshoptimizer/simplifier';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const folder = new URL('../../public/models/', import.meta.url);
/** Cortical meshes are open sheets that touch each other: their borders must stay exactly where they are. */
const SHEETS = ['frontal-lobe', 'prefrontal-cortex', 'motor-cortex', 'parietal-lobe', 'somatosensory-cortex', 'temporal-lobe', 'occipital-lobe', 'insula', 'cingulate-cortex'];
/** Share of the triangles to keep. The folds of the cortex carry the picture; the rest mostly shines through glass. */
const COPIES = {
  'brain-lesson.glb': { sheets: 0.19, cerebellum: 0.11, 'white-matter': 0.16, rest: 0.3 },
  'brain-lesson-light.glb': { sheets: 0.12, cerebellum: 0.046, 'white-matter': 0.07, rest: 0.16 },
};
/** How much a bent normal counts against a shifted point when the simplifier chooses what to remove. */
const NORMAL_WEIGHT = 0.35;

/** Returns the meshes of the full model with plain numbers. */
async function read() {
  const file = readFileSync(new URL('brain.glb', folder));
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene } = await loader.parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '');
  return scene.children.map(({ name, geometry }) => {
    /** Copies an attribute into a list with three numbers per point. */
    const list = (attribute) => Float32Array.from({ length: attribute.count * 3 }, (_, index) => attribute.getComponent(Math.floor(index / 3), index % 3));
    return { name, index: Uint32Array.from(geometry.index.array), position: list(geometry.attributes.position), normal: list(geometry.attributes.normal), color: list(geometry.attributes.color) };
  });
}

/** Removes triangles from a mesh and drops the points that nothing uses any more. */
function slim({ name, index, position, normal, color }, share) {
  const isSheet = SHEETS.includes(name);
  const target = Math.floor((index.length / 3) * share) * 3;
  const [kept] = MeshoptSimplifier.simplifyWithAttributes(
    index, position, 3, normal, 3, [NORMAL_WEIGHT, NORMAL_WEIGHT, NORMAL_WEIGHT], null, target, 0.05, isSheet ? ['LockBorder'] : [],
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
  return { name, index: kept, count, position: move(position), normal: move(normal), color: move(color) };
}

/** Writes meshes as a GLB with EXT_meshopt_compression, on the same grid as the full model. */
function write(meshes) {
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
      NORMAL: add(MeshoptEncoder.encodeFilterOct(normals, count, 4, 8), count, 4, 'ATTRIBUTES', { type: 'VEC3', componentType: 5120, normalized: true }, 34962, 'OCTAHEDRAL'),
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
  const meshes = full.map((mesh) => slim(mesh, shares[SHEETS.includes(mesh.name) ? 'sheets' : mesh.name] ?? shares.rest));
  if (meshes.some(({ count }) => count > 65_535)) throw new Error('A mesh has too many points for its index');
  const glb = write(meshes);
  writeFileSync(new URL(file, folder), glb);
  const triangles = meshes.map(({ name, index }) => `${name} ${index.length / 3}`);
  console.log(file, glb.length, 'bytes,', meshes.reduce((sum, { index }) => sum + index.length / 3, 0), 'triangles:', triangles.join(', '));
}
