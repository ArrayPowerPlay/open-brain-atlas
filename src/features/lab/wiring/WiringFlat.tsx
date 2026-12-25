/**
 * The experiment "Wire a network" without 3D: circles, curved lines and dots, with the same buttons on top.
 */
import { useLayoutEffect, useRef, useState } from 'react';
import { network } from '../../../data/lab/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { useClockValue } from '../../lessons/clock/useClockValue.ts';
import { clamp01 } from '../../lessons/drawing/motion.ts';
import shared from '../flat.module.css';
import type { FlatProps } from '../view.tsx';
import { TRAVEL, type Wire, type Wiring } from './live.ts';
import styles from './WiringFlat.module.css';
import { WiringPad, type WiringPadHandle } from './WiringPad.tsx';

/** Places of the neurons as shares of the drawing. */
const PLACES = [[0.12, 0.48], [0.36, 0.22], [0.38, 0.76], [0.62, 0.22], [0.64, 0.76], [0.88, 0.48]] as const;
const RADIUS = 22;

interface Size {
  width: number;
  height: number;
}
type Point = readonly [x: number, y: number];

/** Returns the three points of the curve for a connection. Both directions between two neurons bend to different sides. */
function curveOf({ from, to }: Wire, { width, height }: Size): readonly [Point, Point, Point] {
  const at = (cell: number): Point => [PLACES[cell]![0] * width, PLACES[cell]![1] * height];
  const [[x1, y1], [x2, y2]] = [at(from), at(to)];
  const length = Math.hypot(x2 - x1, y2 - y1) || 1;
  const [dx, dy] = [(x2 - x1) / length, (y2 - y1) / length];
  const bend = 0.14 * length;
  // The ending stands a little before the receiver.
  return [[x1, y1], [(x1 + x2) / 2 + dy * bend, (y1 + y2) / 2 - dx * bend], [x2 - dx * (RADIUS + 9), y2 - dy * (RADIUS + 9)]];
}

/** Draws one connection as far as it has grown, with its signals. */
function Connection({ wire, size, time, cold }: { wire: Wire; size: Size; time: number; cold: boolean }) {
  const [start, middle, end] = curveOf(wire, size);
  const at = (share: number): Point => [0, 1].map((axis) => (1 - share) ** 2 * start[axis]! + 2 * share * (1 - share) * middle[axis]! + share ** 2 * end[axis]!) as unknown as Point;
  const grown = clamp01(wire.grown.value);
  const points = Array.from({ length: 17 }, (_, index) => at((index / 16) * grown).map((value) => value.toFixed(1)).join(' '));
  const [x, y] = at(grown);
  return (
    <g data-wire={`${wire.from + 1}-${wire.to + 1}`} opacity={Math.min(1, grown * 4)}>
      <path className={styles.wire} d={`M${points.join('L')}`} />
      <circle className={cold ? styles.cold : shared.cell} cx={x} cy={y} r={6} />
      {wire.sent.map((sent) => (time - sent) / TRAVEL).filter((share) => share >= 0 && share <= 1).map((share, index) => {
        const [cx, cy] = at(share);
        return <circle key={index} className={cold ? styles.cold : shared.signal} cx={cx} cy={cy} r={8} />;
      })}
    </g>
  );
}

/** Renders the drawing. */
export function WiringFlat({ clock, simulation, compact, settings, onChange }: FlatProps<Wiring>) {
  const { pick } = useI18n();
  const time = useClockValue(clock, (current) => current.getTime());
  const board = useRef<HTMLDivElement>(null);
  const pad = useRef<WiringPadHandle>(null);
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const element = board.current!;
    /** Reads the size and puts the buttons on their neurons. */
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = element;
      setSize({ width, height });
      PLACES.forEach(([x, y], cell) => pad.current?.place(cell, x * width, y * height));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const isCold = (cell: number) => simulation.cells[cell]!.inhibits.value > 0.5;
  return (
    <div ref={board} className={styles.board}>
      <svg className={shared.drawing} role="img" aria-label={pick(network.description)}>
        {simulation.wires.filter(({ grown }) => grown.value > 0.01).map((wire) => (
          <Connection key={`${wire.from}-${wire.to}`} wire={wire} size={size} time={time} cold={isCold(wire.from)} />
        ))}
        {PLACES.map(([x, y], cell) => {
          const place = { cx: x * size.width, cy: y * size.height, r: RADIUS };
          const cold = isCold(cell);
          return (
            <g key={cell}>
              <circle className={shared.cell} {...place} />
              {cold && <circle className={styles.brake} {...place} />}
              <circle className={cold ? styles.cold : shared.charge} {...place} opacity={Math.max(simulation.flash(cell, time), 0.4 * simulation.cells[cell]!.charge.value)} />
              <text x={place.cx} y={place.cy + 6} textAnchor="middle">{cold ? '−' : '+'}</text>
            </g>
          );
        })}
      </svg>
      <WiringPad ref={pad} settings={settings} onChange={onChange} compact={compact} />
    </div>
  );
}
