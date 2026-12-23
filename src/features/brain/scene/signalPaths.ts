/**
 * Lays out the paths that signals travel in the "glowing brain". Pure rules without Three.js objects on screen, so that
 * they can be tested. The paths are an illustration: which regions they join is broadly true, but the course of each
 * line is invented and follows no measured nerve tract.
 */
import { Vector3 } from 'three';
import { getRegion, getRegionMeshes, type Layer, type RegionId } from '../../../data/regions/index.ts';

/** A point of a region that a path may start or end at. */
export type Anchors = ReadonlyMap<RegionId, readonly Vector3[]>;

/** One curve (cubic Bézier) between two regions. */
export interface SignalPath {
  from: RegionId;
  to: RegionId;
  points: readonly [Vector3, Vector3, Vector3, Vector3];
  /** Between 0 and 1: where the path takes its colour from, and when its signals start. */
  hue: number;
  phase: number;
}

/**
 * How a path runs: `within` one half of the brain, `across` to the same region in the other half through the corpus
 * callosum, or `down` and up between the cortex and the parts below it.
 */
type Course = 'within' | 'across' | 'down';

/** Which regions are joined, how, and by how many lines per half at full detail. */
const LINKS: readonly (readonly [RegionId, RegionId, Course, number])[] = [
  ['prefrontal-cortex', 'parietal-lobe', 'within', 5],
  ['prefrontal-cortex', 'temporal-lobe', 'within', 4],
  ['occipital-lobe', 'temporal-lobe', 'within', 5],
  ['occipital-lobe', 'parietal-lobe', 'within', 4],
  ['occipital-lobe', 'prefrontal-cortex', 'within', 3],
  ['temporal-lobe', 'parietal-lobe', 'within', 3],
  ['frontal-lobe', 'parietal-lobe', 'within', 3],
  ['motor-cortex', 'somatosensory-cortex', 'within', 2],
  ['cingulate-cortex', 'prefrontal-cortex', 'within', 2],
  ['insula', 'prefrontal-cortex', 'within', 2],
  ['prefrontal-cortex', 'prefrontal-cortex', 'across', 3],
  ['frontal-lobe', 'frontal-lobe', 'across', 2],
  ['motor-cortex', 'motor-cortex', 'across', 2],
  ['parietal-lobe', 'parietal-lobe', 'across', 3],
  ['occipital-lobe', 'occipital-lobe', 'across', 2],
  ['motor-cortex', 'medulla', 'down', 4],
  ['thalamus', 'somatosensory-cortex', 'down', 3],
  ['thalamus', 'occipital-lobe', 'down', 3],
  ['thalamus', 'prefrontal-cortex', 'down', 3],
  ['basal-ganglia', 'motor-cortex', 'down', 2],
  ['hippocampus', 'cingulate-cortex', 'within', 2],
  ['hippocampus', 'temporal-lobe', 'within', 2],
  ['amygdala', 'prefrontal-cortex', 'within', 2],
  ['amygdala', 'hypothalamus', 'within', 3],
  ['hippocampus', 'hypothalamus', 'within', 3],
  ['hippocampus', 'amygdala', 'within', 2],
  ['basal-ganglia', 'thalamus', 'within', 4],
  ['cerebellum', 'thalamus', 'down', 3],
  ['pons', 'cerebellum', 'within', 5],
  ['midbrain', 'pons', 'within', 2],
  ['midbrain', 'thalamus', 'within', 3],
  ['medulla', 'cerebellum', 'within', 3],
  ['pons', 'medulla', 'within', 2],
];

/** Most lines that a link has, so that lines can be sorted from the most to the least important. */
const MOST_LINES = Math.max(...LINKS.map(([, , , count]) => count));

/** Where paths meet inside each half, and where they cross to the other. `side` is 1 for the brain's left, or -1. */
const hub = (side: number) => new Vector3(0.24 * side, 0.12, -0.02);
const bridge = (side: number, z: number) => new Vector3(0.1 * side, 0.24, Math.min(Math.max(z * 0.62, -0.34), 0.5));

/** Returns a function that gives the same "random" numbers between 0 and 1 every time. */
export function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

/** Moves a point a little in a random direction. */
function jitter(point: Vector3, amount: number, random: () => number): Vector3 {
  return point.add(new Vector3(random() - 0.5, random() - 0.5, random() - 0.5).multiplyScalar(2 * amount));
}

/**
 * Returns all paths, the most important ones first: the first line of every link, then the second, and so on. A weak
 * device can draw just the beginning of the list and still show a whole network.
 */
export function createSignalPaths(anchors: Anchors): SignalPath[] {
  const random = createRandom(7);
  /** Picks a point of a region in one half. Regions at the midline have points of both halves in either. */
  const pick = (id: RegionId, side: number): Vector3 | undefined => {
    const all = anchors.get(id) ?? [];
    const own = all.filter(({ x }) => x * side > 0);
    const pool = own.length > 0 ? own : all;
    return pool[Math.floor(random() * pool.length)]?.clone();
  };
  const paths: SignalPath[] = [];
  for (let line = 0; line < MOST_LINES; line += 1) {
    for (const [from, to, course, count] of LINKS) {
      if (line >= count) continue;
      for (const side of [1, -1]) {
        const start = pick(from, side);
        const end = pick(to, course === 'across' ? -side : side);
        if (!start || !end) continue;
        let first: Vector3;
        let second: Vector3;
        if (course === 'across') {
          first = bridge(side, start.z);
          second = bridge(-side, end.z);
        } else {
          // Long paths dive towards the middle, short ones hardly bend.
          const dive = Math.min(start.distanceTo(end) * 0.42, 0.5);
          first = start.clone().lerp(end, 0.25).lerp(hub(side), dive);
          second = start.clone().lerp(end, 0.75).lerp(hub(side), dive);
        }
        // Both bends lean the same way, so that lines sweep in arcs instead of wriggling.
        const lean = jitter(new Vector3(), start.distanceTo(end) * 0.3, random);
        jitter(first.add(lean), 0.04, random);
        jitter(second.add(lean), 0.04, random);
        // Half of the paths carry their signals the other way.
        const forward = random() < 0.5;
        paths.push({
          from,
          to,
          points: forward ? [start, first, second, end] : [end, second, first, start],
          hue: random(),
          phase: random(),
        });
      }
    }
  }
  return paths;
}

/**
 * Tells how bright a path is, from 0 to 1. While the white matter is there, every path is: the white matter consists of
 * them. Deeper down, only paths between parts still on screen are left. With a region chosen, its own paths stand out.
 */
export function strengthOf(path: SignalPath, visibleLayers: readonly Layer[], chosen: RegionId | null): number {
  const isThere = (id: RegionId) => visibleLayers.includes(getRegion(id).layer);
  if (!visibleLayers.includes('white-matter') && !(isThere(path.from) && isThere(path.to))) return 0;
  if (chosen === null) return 1;
  const ids = getRegionMeshes(chosen);
  return ids.includes(path.from) || ids.includes(path.to) ? 1 : 0.22;
}
