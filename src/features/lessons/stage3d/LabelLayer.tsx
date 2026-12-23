/**
 * Words on top of a 3D picture, each tied to its spot by a thin line. They are ordinary page text, so they stay sharp
 * and equally large however near the camera is.
 */
import { useImperativeHandle, useLayoutEffect, useRef, type Ref } from 'react';
import { placeLabels } from './labelLayout.ts';
import styles from './LabelLayer.module.css';

export interface StageLabel {
  id: string;
  text: string;
  /** On which side of the picture the word stands. */
  side: 'above' | 'below';
}

export interface LabelLayerHandle {
  /** Moves all labels. `locate` returns where a label's spot is on screen, `strength` how visible it is (0–1). */
  place: (
    frame: Parameters<typeof placeLabels>[1],
    locate: (id: string) => { x: number; y: number },
    strength: (id: string) => number,
  ) => void;
}

interface LabelLayerProps {
  labels: readonly StageLabel[];
  /** Called after the size of the words has changed, for a new picture. */
  onResize: () => void;
  ref: Ref<LabelLayerHandle>;
}

/** Renders the labels. Their places are written straight to the page, since they change with every picture. */
export function LabelLayer({ labels, onResize, ref }: LabelLayerProps) {
  const root = useRef<HTMLDivElement>(null);
  const sizes = useRef(new Map<string, { width: number; height: number }>());

  useLayoutEffect(() => {
    /** Measures all words. Measuring in every picture would make the browser lay out the page each time. */
    const measure = () => {
      root.current?.querySelectorAll<HTMLElement>('[data-label]').forEach((word) => {
        sizes.current.set(word.dataset.label!, { width: word.offsetWidth, height: word.offsetHeight });
      });
      onResize();
    };
    measure();
    void document.fonts.ready.then(measure);
    const observer = new ResizeObserver(measure);
    root.current?.querySelectorAll('[data-label]').forEach((word) => observer.observe(word));
    return () => observer.disconnect();
  }, [labels, onResize]);

  useImperativeHandle(ref, () => ({
    place: (frame, locate, strength) => {
      const requests = labels
        .filter(({ id }) => strength(id) > 0)
        .map(({ id, side }) => ({ id, side, target: locate(id), ...(sizes.current.get(id) ?? { width: 0, height: 0 }) }));
      const placed = new Map(placeLabels(requests, frame).map((label) => [label.id, label]));
      for (const { id } of labels) {
        const word = root.current?.querySelector<HTMLElement>(`[data-label="${id}"]`);
        const line = root.current?.querySelector<SVGGElement>(`[data-names="${id}"]`);
        if (!word || !line) continue;
        const spot = placed.get(id);
        const opacity = spot ? String(strength(id)) : '0';
        word.style.opacity = line.style.opacity = opacity;
        if (!spot) continue;
        word.style.transform = `translate(${(spot.x - spot.width / 2).toFixed(1)}px, ${(spot.y - spot.height / 2).toFixed(1)}px)`;
        const { x, y } = spot.target;
        const start = { x: spot.x, y: spot.y + (spot.side === 'above' ? 1 : -1) * (spot.height / 2) };
        for (const stroke of line.querySelectorAll('line')) {
          stroke.setAttribute('x1', start.x.toFixed(1));
          stroke.setAttribute('y1', start.y.toFixed(1));
          stroke.setAttribute('x2', x.toFixed(1));
          stroke.setAttribute('y2', y.toFixed(1));
        }
        line.querySelectorAll('circle').forEach((circle) => {
          circle.setAttribute('cx', x.toFixed(1));
          circle.setAttribute('cy', y.toFixed(1));
        });
      }
    },
  }), [labels]);

  return (
    <div ref={root} className={styles.layer} aria-hidden="true">
      <svg className={styles.lines}>
        {labels.map(({ id }) => (
          <g key={id} data-names={id} style={{ opacity: 0 }}>
            <line className={styles.leaderShade} />
            <line className={styles.leader} />
            <circle className={styles.leaderRing} r={6} />
            <circle className={styles.leaderEnd} r={2.5} />
          </g>
        ))}
      </svg>
      {labels.map(({ id, text }) => (
        <span key={id} data-label={id} className={styles.label} style={{ opacity: 0 }}>
          {text}
        </span>
      ))}
    </div>
  );
}
