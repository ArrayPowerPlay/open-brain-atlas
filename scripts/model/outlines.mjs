/**
 * Draws the outlines of all brain meshes, seen from the brain's left and from behind, for the flat stand-in that lessons
 * show without 3D graphics. Writes src/features/lessons/brain3d/outlines.ts. Run it again whenever `brain.glb` changes:
 * node scripts/model/outlines.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const file = readFileSync(new URL('../../public/models/brain-lesson.glb', import.meta.url));
const target = new URL('../../src/features/lessons/brain3d/outlines.ts', import.meta.url);
const CORTEX = ['frontal-lobe', 'prefrontal-cortex', 'motor-cortex', 'parietal-lobe', 'somatosensory-cortex', 'temporal-lobe', 'occipital-lobe', 'insula', 'cingulate-cortex'];
/** Cells per unit of the model, and half the size of the picture in units. */
const FINE = 110;
const HALF = 1.08;
const SIZE = Math.ceil(HALF * 2 * FINE);
/** Outlines smaller than this many cells are specks, and points may move by this many cells when lines are simplified. */
const SPECK = 60;
const TOLERANCE = 0.75;

/** For each view: place on the picture (to the right, up) and nearness to the viewer of a point of the model. */
const VIEWS = {
  side: (x, y, z) => [-z, y, x],
  back: (x, y, z) => [-x, y, -z],
};

/** Paints a mesh into a picture: `paint` is called for every cell that a triangle covers, with its nearness. */
function paintMesh({ index, attributes: { position } }, view, paint) {
  for (let corner = 0; corner < index.count; corner += 3) {
    const [a, b, c] = [0, 1, 2].map((step) => {
      const point = index.getX(corner + step);
      const [right, up, near] = view(position.getX(point), position.getY(point), position.getZ(point));
      return [(right + HALF) * FINE, (HALF - up) * FINE, near];
    });
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
    if (Math.abs(area) < 1e-9) continue;
    for (let row = Math.floor(Math.min(a[1], b[1], c[1])); row <= Math.max(a[1], b[1], c[1]); row += 1) {
      for (let column = Math.floor(Math.min(a[0], b[0], c[0])); column <= Math.max(a[0], b[0], c[0]); column += 1) {
        const [x, y] = [column + 0.5, row + 0.5];
        const second = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / area;
        const third = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / area;
        if (second < -0.01 || third < -0.01 || second + third > 1.01) continue;
        paint(row * SIZE + column, a[2] + second * (b[2] - a[2]) + third * (c[2] - a[2]));
      }
    }
  }
}

/** Follows the edges between inside and outside. Returns closed lines through the corners of the cells. */
function trace(inside) {
  const next = new Map();
  /** Adds one edge that has the inside on its right. */
  const edge = (from, to) => next.set(from, [...(next.get(from) ?? []), to]);
  const wide = SIZE + 1;
  for (let row = 0; row < SIZE; row += 1) {
    for (let column = 0; column < SIZE; column += 1) {
      if (!inside(row, column)) continue;
      const corner = row * wide + column;
      if (!inside(row - 1, column)) edge(corner, corner + 1);
      if (!inside(row, column + 1)) edge(corner + 1, corner + wide + 1);
      if (!inside(row + 1, column)) edge(corner + wide + 1, corner + wide);
      if (!inside(row, column - 1)) edge(corner + wide, corner);
    }
  }
  const lines = [];
  while (next.size > 0) {
    const [start] = next.keys();
    const line = [];
    let at = start;
    do {
      const ways = next.get(at);
      line.push([at % wide, Math.floor(at / wide)]);
      const to = ways.pop();
      if (ways.length === 0) next.delete(at);
      at = to;
    } while (at !== start && next.has(at));
    lines.push(line);
  }
  return lines;
}

/** Area inside a closed line, in cells. */
const areaOf = (line) => Math.abs(line.reduce((sum, [x, y], index) => sum + x * line[(index + 1) % line.length][1] - y * line[(index + 1) % line.length][0], 0)) / 2;

/** Rounds the steps of the cells: every point moves to the middle of its neighbourhood. */
const smooth = (line) =>
  line.map((_, index) => [0, 1].map((axis) => [-2, -1, 0, 1, 2].reduce((sum, step) => sum + line[(index + step + line.length) % line.length][axis], 0) / 5));

/** Leaves out points that lie almost on the line between their neighbours (Douglas–Peucker). */
function simplify(line) {
  if (line.length < 3) return line;
  const [first, last] = [line[0], line.at(-1)];
  const length = Math.hypot(last[0] - first[0], last[1] - first[1]) || 1;
  let [far, at] = [0, 0];
  line.forEach(([x, y], index) => {
    const away = Math.abs((last[0] - first[0]) * (first[1] - y) - (first[0] - x) * (last[1] - first[1])) / length;
    if (away > far) [far, at] = [away, index];
  });
  return far <= TOLERANCE ? [first, last] : [...simplify(line.slice(0, at + 1)).slice(0, -1), ...simplify(line.slice(at))];
}

/** Turns lines into the data of an SVG path. One unit of the model is 100 units of the drawing; its middle is 0, 0. */
const toPath = (lines) =>
  lines
    .filter((line) => areaOf(line) > SPECK)
    .map((line) => {
      const round = smooth(line);
      const half = Math.floor(round.length / 2);
      const points = [...simplify(round.slice(0, half + 1)).slice(0, -1), ...simplify([...round.slice(half), round[0]]).slice(0, -1)];
      return `M${points.map(([x, y]) => `${Math.round((x / FINE - HALF) * 100)} ${Math.round((y / FINE - HALF) * 100)}`).join('L')}Z`;
    })
    .join('');

const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '');
const result = Object.entries(VIEWS).map(([name, view]) => {
  const owner = new Int8Array(SIZE * SIZE).fill(-1);
  const nearest = new Float32Array(SIZE * SIZE).fill(-Infinity);
  // Of the cortex each cell shows the region that lies in front. The insula is hidden from everywhere, so it is drawn whole.
  CORTEX.filter((id) => id !== 'insula').forEach((id) =>
    paintMesh(scene.getObjectByName(id).geometry, view, (cell, near) => {
      if (near <= nearest[cell]) return;
      nearest[cell] = near;
      owner[cell] = CORTEX.indexOf(id);
    }),
  );
  const paths = scene.children.map(({ name: id, geometry }) => {
    let covered = (cell) => owner[cell] === CORTEX.indexOf(id);
    if (!CORTEX.includes(id) || id === 'insula') {
      const cells = new Set();
      paintMesh(geometry, view, (cell) => cells.add(cell));
      covered = (cell) => cells.has(cell);
    }
    return [id, toPath(trace((row, column) => row >= 0 && column >= 0 && row < SIZE && column < SIZE && covered(row * SIZE + column)))];
  });
  return [name, paths.filter(([, path]) => path)];
});

writeFileSync(
  target,
  `/**
 * Outlines of the brain meshes for the flat stand-in of lessons on the 3D brain. Written by scripts/model/outlines.mjs.
 * One unit of the model is 100 units here. \`side\` looks from the brain's left, so the front is on the left; \`back\` looks
 * from behind, so the brain's left is on the left.
 */
export const OUTLINES: Readonly<Record<'side' | 'back', Readonly<Record<string, string>>>> = {
${result.map(([name, paths]) => `  ${name}: {\n${paths.map(([id, path]) => `    '${id}': '${path}',`).join('\n')}\n  },`).join('\n')}
};
`,
);
console.log(readFileSync(target).length, 'bytes', result.map(([name, paths]) => `${name}: ${paths.length}`));
