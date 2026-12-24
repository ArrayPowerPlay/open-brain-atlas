/**
 * Loads the lesson model from the disk, for tests that need its real shapes.
 */
import { readFileSync } from 'node:fs';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { brainShapes, MODEL_FILES, type BrainShapes } from './brainModel3d.ts';

/** Returns the shapes that computers (`full`) or phones (`light`) show. */
export async function loadShapes(detail: keyof typeof MODEL_FILES): Promise<BrainShapes> {
  const file = readFileSync(`public/${MODEL_FILES[detail]}`);
  const data = new ArrayBuffer(file.byteLength);
  new Uint8Array(data).set(file);
  const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data, '');
  return brainShapes(scene);
}
