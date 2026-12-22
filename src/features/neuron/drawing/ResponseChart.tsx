/**
 * Small curves side by side that compare the size of a response, for example before and after a change.
 */
import { useId } from 'react';
import { smoothPath } from './geometry.ts';
import styles from './drawing.module.css';

/** One response: its name, its size compared with the first one, and how much of it has been recorded. */
export interface Response {
  name: string;
  size: number;
  /** Seconds since the response started, or a negative number when it is still to come. */
  age: number;
}

interface ResponseChartProps {
  /** Outer box, including the texts. */
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
  responses: readonly Response[];
  /** Shape of one response over time, with a highest value of 1. */
  shape: (age: number) => number;
  /** Seconds that each curve covers. */
  seconds: number;
}

/** Space for the title above and the names below. */
const TOP = 34;
const BOTTOM = 26;
/** Largest response the chart has room for. */
const HIGHEST = 1.6;

/** Renders one curve per response. A dashed line at the height of the first response runs through all of them. */
export function ResponseChart({ x, y, width, height, title, responses, shape, seconds }: ResponseChartProps) {
  const clip = useId();
  const column = width / responses.length;
  const floor = height - BOTTOM;
  const unit = (floor - TOP) / HIGHEST;
  return (
    <g transform={`translate(${x} ${y})`}>
      <text className={styles.axisText} x={0} y={14}>
        {title}
      </text>
      <line className={styles.axis} x1={0} x2={width} y1={floor} y2={floor} />
      <line
        className={styles.thresholdLine}
        x1={0}
        x2={width}
        y1={floor - unit}
        y2={floor - unit}
        opacity={Math.min(1, Math.max(0, responses[0]!.age - 0.4) * 2)}
      />
      {responses.map(({ name, size, age }, index) => {
        const left = index * column + 8;
        const room = column - 16;
        const path = smoothPath(
          Array.from({ length: 61 }, (_, step) => ({
            x: left + (step / 60) * room,
            y: floor - shape((step / 60) * seconds) * size * unit,
          })),
        );
        const share = Math.min(1, Math.max(0, age / seconds));
        return (
          <g key={name}>
            <clipPath id={`${clip}${index}`}>
              <rect x={left - 3} y={0} width={share * room + 3} height={height} />
            </clipPath>
            {share > 0 && (
              <g clipPath={`url(#${clip}${index})`}>
                <path className={styles.traceArea} d={`${path}V${floor}H${left}Z`} />
                <path className={styles.trace} d={path} />
              </g>
            )}
            {share > 0 && share < 1 && (
              <circle className={styles.traceDot} cx={left + share * room} cy={floor - shape(age) * size * unit} r={6} />
            )}
            <text className={styles.axisText} x={left + room / 2} y={height - 6} textAnchor="middle" opacity={share > 0 ? 1 : 0.6}>
              {name}
            </text>
          </g>
        );
      })}
    </g>
  );
}
