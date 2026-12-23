/**
 * Ties markers to the 3D brain: finds a visible point on every marked region and follows it on screen while the
 * camera moves. Plain Three.js without React.
 */
import { Raycaster, Vector2, Vector3, type PerspectiveCamera } from 'three';
import { getRegion, type RegionId } from '../../../data/regions/index.ts';
import { deepestCell } from './anchorGrid.ts';
import type { BrainModel } from './brainModel.ts';
import type { Size } from './cameraMath.ts';
import type { Rect } from './markerLayout.ts';

/** Cells along each side of the grid that looks for the visible part of a region. */
const GRID = 18;
/** How far a ray may stop from an anchor and still count as reaching it. The brain is 2 units long. */
const REACHED = 0.03;

/** The place of a marker on screen, in CSS pixels from the top left of the canvas. */
export interface TrackedPoint {
  regionId: RegionId;
  x: number;
  y: number;
  /** False while something else covers the place. */
  visible: boolean;
}

/** Everything the markers need to know about one frame. */
export interface TrackedFrame {
  size: Size;
  points: readonly TrackedPoint[];
  /** The box on screen around everything but glass. Labels may cover glass. */
  content: Rect;
}

/** Follows the marked regions of one model. */
export class MarkerTracker {
  private regions: readonly RegionId[] = [];
  private readonly anchors = new Map<RegionId, Vector3>();
  private outline: Vector3[] = [];
  private readonly raycaster = new Raycaster();

  constructor(private readonly model: BrainModel) {}

  /** Starts over with other regions or another look of the brain. */
  reset(regions: readonly RegionId[]) {
    this.regions = regions;
    this.anchors.clear();
    this.outline = regions.length > 0 ? this.model.getOutline('solid') : [];
  }

  /**
   * Looks for a visible point on every region that has none, as seen by the camera now. This takes some
   * milliseconds, so call it when the camera has come to rest. A region that is out of sight keeps its old point.
   */
  search(camera: PerspectiveCamera, size: Size) {
    for (const region of this.regions) {
      const known = this.anchors.get(region);
      if (known && this.canSee(known, camera)) continue;
      const found = this.findAnchor(region, camera, size);
      if (found) this.anchors.set(region, found);
    }
  }

  /** Returns where everything is on screen now. Regions without a point yet are left out. */
  track(camera: PerspectiveCamera, size: Size): TrackedFrame {
    const points = [...this.anchors].map(([regionId, anchor]) => ({
      regionId,
      ...toScreen(anchor, camera, size),
      visible: this.canSee(anchor, camera),
    }));
    return { size, points, content: boxAround(this.outline.map((point) => toScreen(point, camera, size))) };
  }

  /** Tells whether nothing lies between the camera and a point on the surface. */
  private canSee(anchor: Vector3, camera: PerspectiveCamera): boolean {
    const origin = camera.getWorldPosition(new Vector3());
    this.raycaster.set(origin, new Vector3().subVectors(anchor, origin).normalize());
    const hit = this.model.hit(this.raycaster);
    return hit !== null && hit.point.distanceTo(anchor) < REACHED;
  }

  /** Returns the middle of the largest visible piece of a region, or null when nothing of it can be seen. */
  private findAnchor(region: RegionId, camera: PerspectiveCamera, size: Size): Vector3 | null {
    const { min, max } = this.model.getBox([region]);
    const corners = [min.x, max.x].flatMap((x) => [min.y, max.y].flatMap((y) => [min.z, max.z].map((z) => new Vector3(x, y, z))));
    const { left, top, right, bottom } = boxAround(corners.map((corner) => toScreen(corner, camera, size)));
    const cellWidth = (right - left) / GRID;
    const cellHeight = (bottom - top) / GRID;
    const points = Array.from({ length: GRID * GRID }, (_, index) => {
      const x = left + ((index % GRID) + 0.5) * cellWidth;
      const y = top + (Math.floor(index / GRID) + 0.5) * cellHeight;
      this.raycaster.setFromCamera(new Vector2((x / size.width) * 2 - 1, 1 - (y / size.height) * 2), camera);
      const hit = this.model.hit(this.raycaster);
      // A part counts for its lobe, unless it has a marker of its own.
      const isOwn =
        hit?.region &&
        (hit.region === region || (getRegion(hit.region).parent === region && !this.regions.includes(hit.region)));
      return isOwn ? hit.point : null;
    });
    const cell = deepestCell(points.map((point) => point !== null), GRID, cellHeight / cellWidth);
    return cell === null ? null : (points[cell] ?? null);
  }
}

/** Projects a point of the scene onto the canvas. */
function toScreen(point: Vector3, camera: PerspectiveCamera, { width, height }: Size): { x: number; y: number } {
  const { x, y } = point.clone().project(camera);
  return { x: ((x + 1) / 2) * width, y: ((1 - y) / 2) * height };
}

/** Returns the smallest box around points on the screen. */
function boxAround(points: readonly { x: number; y: number }[]): Rect {
  const xs = points.map(({ x }) => x);
  const ys = points.map(({ y }) => y);
  return { left: Math.min(...xs), top: Math.min(...ys), right: Math.max(...xs), bottom: Math.max(...ys) };
}
