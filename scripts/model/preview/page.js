/* global window, document */
/**
 * Browser side of the model preview: loads a GLB with the real three.js loader and draws it.
 * render.mjs calls window.setup() once per file, then window.draw() once per picture.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

/** Soft, clearly separated colours for the final model's mesh names. */
const COLORS = {
  'frontal-lobe': '#8fb3d9', 'prefrontal-cortex': '#6f97cf', 'motor-cortex': '#e08e79',
  'parietal-lobe': '#e9c46a', 'somatosensory-cortex': '#f0a860', 'temporal-lobe': '#8cc6a1',
  'occipital-lobe': '#b79ad6', 'insula': '#d982a5', 'cingulate-cortex': '#5fb3b3',
  'white-matter': '#efe9df', 'corpus-callosum': '#f3dca8', 'thalamus': '#d98c8c', 'hypothalamus': '#e3b23c',
  'hippocampus': '#6fbf9b', 'amygdala': '#c77dbb', 'basal-ganglia': '#7aa6d8', 'ventricles': '#8ed1e6',
  'cerebellum': '#d7a98c', 'midbrain': '#c98bb0', 'pons': '#e6b98f', 'medulla': '#a7bf7f',
};
/** Single tissue-like tint used by the monochrome mode. */
const MONO = '#e3c4b6';

let renderer, scene, camera, root;

/** Creates the renderer and lights, then loads `url`. Resolves with mesh names and triangle counts. */
window.setup = async (url, width, height) => {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    document.body.append(renderer.domElement);
  }
  renderer.setSize(width, height);
  scene = new THREE.Scene();
  scene.background = new THREE.Color('#f7f5f2');
  camera = new THREE.PerspectiveCamera(28, width / height, 0.01, 50);
  const key = new THREE.DirectionalLight('#fff6ea', 2.2);
  key.position.set(-2, 3, 2.5);
  const fill = new THREE.DirectionalLight('#dfe9ff', 0.8);
  fill.position.set(3, 0.5, -1);
  camera.add(key, fill);
  scene.add(camera, new THREE.HemisphereLight('#ffffff', '#b9aaa0', 1.5));
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  root = (await loader.loadAsync(url)).scene;
  scene.add(root);
  const info = {};
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (o.isMesh) info[o.name] = (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3;
  });
  const box = new THREE.Box3().setFromObject(root);
  return { info, min: box.min.toArray(), max: box.max.toArray() };
};

/**
 * Draws one picture. `dir` is the camera direction from the target, `show`/`hide` are mesh name lists,
 * `ghost` lists meshes drawn faintly, `mono` drops the region colours, `flat` ignores baked vertex colours.
 */
window.draw = ({ dir, up = [0, 1, 0], dist = 5.2, target = [0, 0, 0], show, hide = [], ghost = [], mono, flat, x }) => {
  // Front faces only gives clean outlines; the back of a cortical sheet matters only when a part is shown alone or cut.
  const showsInside = Boolean(show) || x !== undefined;
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.visible = (!show || show.includes(o.name) || ghost.includes(o.name)) && !hide.includes(o.name);
    const faint = ghost.includes(o.name);
    o.material = new THREE.MeshStandardMaterial({
      color: mono ? MONO : (COLORS[o.name] ?? '#cbb8ac'), roughness: 0.62, metalness: 0,
      vertexColors: !flat && Boolean(o.geometry.attributes.color), side: showsInside ? THREE.DoubleSide : THREE.FrontSide,
      transparent: faint, opacity: faint ? 0.12 : 1, depthWrite: !faint,
      clippingPlanes: x === undefined ? [] : [new THREE.Plane(new THREE.Vector3(1, 0, 0), -x)],
    });
  });
  renderer.localClippingEnabled = x !== undefined;
  camera.up.set(...up);
  camera.position.set(...target).add(new THREE.Vector3(...dir).normalize().multiplyScalar(dist));
  camera.lookAt(...target);
  renderer.render(scene, camera);
};
window.ready = true;
