/** Measures how well made a closed body is. Used by tests only. */
import { Vector3, type BufferGeometry } from 'three';

/**
 * Returns the number of `open` edges (not passed equally often in both directions, so that there is a hole), of triangles
 * whose face looks `inward` against its normals (their share, 0 to 1), the `sharpest` angle in degrees between the normals of neighbours,
 * and the `volume`, which is negative when the body is inside out.
 */
export function flaws(geometry: BufferGeometry): { open: number; inward: number; sharpest: number; volume: number } {
  const [places, normals, index] = [geometry.getAttribute('position'), geometry.getAttribute('normal'), geometry.index!.array];
  const at = Array.from({ length: places.count }, (_, item) => new Vector3().fromBufferAttribute(places, item));
  const lean = at.map((_, item) => new Vector3().fromBufferAttribute(normals, item));
  const edges = new Map<string, number>();
  let [inward, sharpest, volume] = [0, 0, 0];
  for (let corner = 0; corner < index.length; corner += 3) {
    const triangle = [index[corner]!, index[corner + 1]!, index[corner + 2]!] as const;
    const [a, b, c] = triangle.map((item) => at[item]!) as [Vector3, Vector3, Vector3];
    const face = b.clone().sub(a).cross(c.clone().sub(a));
    volume += a.dot(b.clone().cross(c)) / 6;
    const outward = triangle.reduce((sum, item) => sum.add(lean[item]!), new Vector3());
    if (face.length() > 1e-7 && face.normalize().dot(outward.normalize()) < 0) inward += 1;
    triangle.forEach((item, side) => {
      const next = triangle[(side + 1) % 3]!;
      const [key, way] = item < next ? [`${item} ${next}`, 1] : [`${next} ${item}`, 1000];
      edges.set(key, (edges.get(key) ?? 0) + way);
      sharpest = Math.max(sharpest, (lean[item]!.angleTo(lean[next]!) * 180) / Math.PI);
    });
  }
  return { open: [...edges.values()].filter((count) => count % 1000 !== Math.floor(count / 1000)).length, inward: (inward * 3) / index.length, sharpest, volume };
}
