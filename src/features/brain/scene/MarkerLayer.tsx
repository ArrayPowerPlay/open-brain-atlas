/**
 * Draws labels over the 3D brain, each tied to its region by a line. The scene tells it in every frame where the
 * regions are; positions are written straight to the page, because rendering again on every frame would be wasteful.
 */
import { useEffect, useImperativeHandle, useLayoutEffect, useRef, type ReactNode, type Ref } from 'react';
import type { RegionId } from '../../../data/regions/index.ts';
import styles from './MarkerLayer.module.css';
import { placeLabels, placePins, type PlacedLabel } from './markerLayout.ts';
import type { TrackedFrame } from './markerTracker.ts';

/** How quickly labels move to a new place, per second. */
const GLIDE_SPEED = 14;
/** Labels nearer than this to their place, in pixels, jump there. */
const CLOSE_ENOUGH = 0.5;
/** Room between the labels and the edges of the canvas. Pages may fade out the upper and lower edge. */
const EDGE = { x: 10, y: 20 };

/** A label for one region. Its look is up to the page. */
export interface BrainMarker {
  regionId: RegionId;
  content: ReactNode;
  /** Gives the line and its end point the accent colour, above all others. */
  active?: boolean;
  /** Puts a small label right at its region instead of beside the brain. */
  pinned?: boolean;
}

/** What the scene calls. */
export interface MarkerLayerHandle {
  /** Moves the labels for a new frame, `delta` seconds after the last. Returns true while they are on their way. */
  place: (frame: TrackedFrame, delta: number) => boolean;
}

interface MarkerLayerProps {
  markers: readonly BrainMarker[];
  /** Called when labels or their sizes changed, so that the scene sends new frames until they rest. Must be stable. */
  onChange: () => void;
  ref?: Ref<MarkerLayerHandle>;
}

/** Writes the ends of the two strokes that make up one line. */
function drawLine(group: Element, from: { x: number; y: number }, to: { x: number; y: number }) {
  for (const line of group.querySelectorAll('line')) {
    line.setAttribute('x1', String(from.x));
    line.setAttribute('y1', String(from.y));
    line.setAttribute('x2', String(to.x));
    line.setAttribute('y2', String(to.y));
  }
  group.querySelector('[data-point]')?.setAttribute('transform', `translate(${to.x} ${to.y})`);
}

/**
 * Renders the labels. They stay invisible until the scene has found their regions. A label whose region is hidden
 * has `data-covered="true"`.
 */
export function MarkerLayer({ markers, onChange, ref }: MarkerLayerProps) {
  const layer = useRef<HTMLDivElement>(null);
  const places = useRef<PlacedLabel[]>([]);

  useImperativeHandle(ref, () => ({
    place: ({ size, points, content }, delta) => {
      const root = layer.current;
      if (!root) return false;
      const find = (kind: 'label' | 'line', id: string) => root.querySelector<HTMLElement | SVGElement>(`[data-${kind}="${id}"]`);
      const boxes = points.flatMap(({ regionId: id, x, y }) => {
        const label = find('label', id);
        return label instanceof HTMLElement ? [{ id, x, y, width: label.offsetWidth, height: label.offsetHeight }] : [];
      });
      const frame = { left: EDGE.x, top: EDGE.y, right: size.width - EDGE.x, bottom: size.height - EDGE.y };
      const isPin = ({ id }: { id: string }) => markers.some(({ regionId, pinned }) => pinned && regionId === id);
      const goals = [
        ...placeLabels(boxes.filter((box) => !isPin(box)), frame, content, places.current),
        ...placePins(boxes.filter(isPin), frame),
      ];
      const share = 1 - Math.exp(-delta * GLIDE_SPEED);
      let moving = false;

      places.current = goals.map((goal) => {
        const last = places.current.find(({ id }) => id === goal.id);
        /** Returns the next step towards the goal. A label that was not there before starts at its place. */
        const glide = (key: 'centerX' | 'centerY' | 'lineX' | 'lineY') => {
          const gap = last ? goal[key] - last[key] : 0;
          if (Math.abs(gap) < CLOSE_ENOUGH) return goal[key];
          moving = true;
          return goal[key] - gap * (1 - share);
        };
        return { ...goal, centerX: glide('centerX'), centerY: glide('centerY'), lineX: glide('lineX'), lineY: glide('lineY') };
      });

      for (const { regionId } of markers) {
        const label = find('label', regionId);
        const line = find('line', regionId);
        const place = places.current.find(({ id }) => id === regionId);
        const point = points.find((candidate) => candidate.regionId === regionId);
        for (const element of [label, line]) {
          if (!element) continue;
          element.dataset.placed = String(place !== undefined);
          element.dataset.covered = String(point?.visible === false);
        }
        if (!place || !point || !(label instanceof HTMLElement) || !line) continue;
        const corner = { x: place.centerX - label.offsetWidth / 2, y: place.centerY - label.offsetHeight / 2 };
        // At rest a label lies on whole pixels, which keeps its text sharp.
        label.style.translate = moving ? `${corner.x}px ${corner.y}px` : `${Math.round(corner.x)}px ${Math.round(corner.y)}px`;
        drawLine(line, { x: place.lineX, y: place.lineY }, point);
      }
      return moving;
    },
  }), [markers]);

  // At once, together with the new labels: until the scene has placed them, the picture must not count as finished.
  useLayoutEffect(onChange, [markers, onChange]);

  // A label can also change its size by itself, for example when its font arrives. Runs again when the labels change,
  // because some of them may be new.
  useEffect(() => {
    const root = layer.current;
    if (!root) return;
    const observer = new ResizeObserver(onChange);
    for (const label of root.querySelectorAll('[data-label]')) observer.observe(label);
    return () => observer.disconnect();
  }, [markers, onChange]);

  return (
    <div ref={layer} className={styles.layer} data-testid="markers">
      <svg aria-hidden="true" focusable="false">
        {/* The active one last, so that it lies on top. */}
        {[...markers]
          .sort((a, b) => Number(a.active ?? false) - Number(b.active ?? false))
          .map(({ regionId, active = false }) => (
            <g key={regionId} data-line={regionId} data-active={active}>
              <line className={styles.halo} />
              <line className={styles.stroke} />
              <g data-point="">
                {active && <circle r="7" className={styles.pulse} />}
                <circle r={active ? 5.5 : 3.5} className={styles.point} />
              </g>
            </g>
          ))}
      </svg>
      {markers.map(({ regionId, content, active = false }) => (
        <div key={regionId} className={styles.label} data-label={regionId} data-active={active}>
          {content}
        </div>
      ))}
    </div>
  );
}
