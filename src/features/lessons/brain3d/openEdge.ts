/**
 * The cut around a region of the cortex. In the model such a region is an open sheet, cut out of the folds along a line of
 * triangles. Lit, that line would show as a torn edge, so every point learns how far inside the cut it lies.
 */
import type { BufferAttribute, BufferGeometry } from 'three';

/** Width of the fade along the cut, in units of the model (the brain is about 1.8 long). */
export const EDGE = 0.034;
/** Largest distance that is told apart. Triangles reach further than the fade; cut off at its width, it would look frayed. */
export const FAR = 0.14;

const measured = new WeakMap<BufferGeometry, boolean>();

/**
 * Writes the distance to the cut, along the sheet and at most `FAR`, into the attribute `inward` of a mesh. Returns whether
 * the mesh has a cut at all: a closed one keeps `FAR` everywhere. The work is done once per mesh.
 */
export function measureEdge(part: BufferGeometry): boolean {
  const known = measured.get(part);
  if (known !== undefined) return known;
  const corners = part.index!.array;
  const { start, count } = part.drawRange;
  const position = part.getAttribute('position') as BufferAttribute;
  const inward = part.getAttribute('inward') as BufferAttribute;
  // Two triangles walk along their common edge in opposite directions. An edge walked only once lies on the cut.
  const walked = new Set<number>();
  const edges: [from: number, to: number][] = [];
  for (let corner = start; corner < start + count; corner += 3) {
    for (let side = 0; side < 3; side += 1) {
      const [from, to] = [corners[corner + side]!, corners[corner + ((side + 1) % 3)]!];
      walked.add(from * position.count + to);
      edges.push([from, to]);
    }
  }
  const cut = edges.filter(([from, to]) => !walked.has(to * position.count + from));
  // Some closed meshes have doubled points along a seam: there the places have to agree, not the numbers of the points.
  const placeOf = (point: number) => `${position.getX(point)},${position.getY(point)},${position.getZ(point)}`;
  const seams = new Set(cut.map(([from, to]) => `${placeOf(from)}|${placeOf(to)}`));
  const open = cut.filter(([from, to]) => !seams.has(`${placeOf(to)}|${placeOf(from)}`));
  measured.set(part, open.length > 0);
  if (open.length === 0) return false;

  for (const edge of open) for (const point of edge) inward.setX(point, 0);
  // Hands the distance on from point to point until nothing gets shorter. `FAR` is near, so that takes a few rounds.
  const lengths = edges.map(([from, to]) => Math.hypot(position.getX(from) - position.getX(to), position.getY(from) - position.getY(to), position.getZ(from) - position.getZ(to)));
  for (let changed = true; changed; ) {
    changed = false;
    edges.forEach(([from, to], index) => {
      const [here, there] = [inward.getX(from), inward.getX(to)];
      const length = lengths[index]!;
      if (here + length < there - 1e-6) inward.setX(to, here + length);
      else if (there + length < here - 1e-6) inward.setX(from, there + length);
      else return;
      changed = true;
    });
  }
  inward.needsUpdate = true;
  return true;
}
