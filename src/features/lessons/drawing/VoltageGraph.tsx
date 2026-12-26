/**
 * Graph of membrane voltage over scene time. The line is revealed up to the current moment.
 */
import { memo, useId, useMemo } from 'react';
import { smoothPath } from './geometry.ts';
import styles from './drawing.module.css';
import { LINE, TextLines, wrapText } from './TextLines.tsx';

/** Voltages at the bottom and top of the graph, in millivolts. */
const LOWEST = -90;
const HIGHEST = 40;

interface FrameLabels {
  title: string;
  threshold: string;
  time: string;
}

interface VoltageGraphProps {
  /** Outer box of the graph, including its texts. */
  x: number;
  y: number;
  width: number;
  height: number;
  voltage: (time: number) => number;
  duration: number;
  time: number;
  labels: FrameLabels;
}

/** Space for the numbers on the left. */
const LEFT = 44;
/** Below this width the texts stand above and below each other instead of side by side. */
const NARROW = 240;

/** Returns the lines of the title, the baseline of the current value, and the space above and below the plot. */
function arrange(width: number, title: string) {
  if (width >= NARROW) return { title: [title], reading: 20, top: 34, bottom: 24 };
  const lines = wrapText(title, width);
  const reading = 14 + lines.length * LINE + 12;
  return { title: lines, reading, top: reading + 14, bottom: 24 + LINE };
}

/** Writes a voltage with a real minus sign. */
const millivolts = (value: number) => `${value < 0 ? '−' : value > 0 ? '+' : ''}${Math.abs(value)}`;

/** The parts that never change: axes, reference lines, texts and a pale preview of the whole line. */
const Frame = memo(function Frame({ width, height, path, labels }: Record<'width' | 'height', number> & { path: string; labels: FrameLabels }) {
  const { title, top, bottom } = arrange(width, labels.title);
  const narrow = width < NARROW;
  const plotHeight = height - top - bottom;
  /** Returns the vertical position of a voltage. */
  const level = (value: number) => top + (1 - (value - LOWEST) / (HIGHEST - LOWEST)) * plotHeight;
  // The numbers −55 and −70 are nudged apart, because low graphs leave little room between them.
  return (
    <>
      <TextLines className={styles.axisText} lines={title} x={0} y={14} />
      {[30, 0, -55, -70].map((value) => (
        <g key={value}>
          <line
            className={value === -55 ? styles.thresholdLine : styles.gridLine}
            x1={LEFT}
            x2={width}
            y1={level(value)}
            y2={level(value)}
          />
          <text className={styles.axisText} x={LEFT - 8} y={level(value) + (value === -70 ? 7 : value === -55 ? 3.5 : 4.5)} textAnchor="end">
            {millivolts(value)}
          </text>
        </g>
      ))}
      <path className={styles.axis} d={`M${LEFT} ${top}V${height - bottom}H${width}`} />
      <path className={styles.tracePreview} d={path} />
      {narrow ? (
        // No room beside the curve: the name of the dashed line moves below the graph, like a legend.
        <>
          <line className={styles.thresholdLine} x1={0} x2={15} y1={height - 10.5} y2={height - 10.5} />
          <text className={styles.axisText} x={19} y={height - 6}>
            {labels.threshold}
          </text>
        </>
      ) : (
        <text className={styles.axisText} x={width} y={level(-55) - 7} textAnchor="end">
          {labels.threshold}
        </text>
      )}
      <text className={styles.axisText} x={width} y={height - bottom + 18} textAnchor="end">
        {labels.time} →
      </text>
    </>
  );
});

/** Renders the graph with the current value as a number and as a dot at the end of the line. */
export function VoltageGraph({ x, y, width, height, voltage, duration, time, labels }: VoltageGraphProps) {
  const clip = useId();
  const plotWidth = width - LEFT;
  const { reading, top, bottom } = arrange(width, labels.title);
  const plotHeight = height - top - bottom;
  const path = useMemo(() => {
    const steps = 400;
    return smoothPath(
      Array.from({ length: steps + 1 }, (_, step) => ({
        x: LEFT + (step / steps) * plotWidth,
        y: top + (1 - (voltage((step / steps) * duration) - LOWEST) / (HIGHEST - LOWEST)) * plotHeight,
      })),
    );
  }, [voltage, duration, plotWidth, plotHeight, top]);
  const value = voltage(time);
  const now = { x: LEFT + (time / duration) * plotWidth, y: top + (1 - (value - LOWEST) / (HIGHEST - LOWEST)) * plotHeight };
  return (
    <g transform={`translate(${x} ${y})`}>
      <Frame width={width} height={height} path={path} labels={labels} />
      <text className={styles.reading} x={width} y={reading} textAnchor="end">
        {`${millivolts(Math.round(value))}\u00a0mV`}
      </text>
      <clipPath id={clip}>
        <rect x={0} y={0} width={now.x} height={height} />
      </clipPath>
      <path className={styles.trace} d={path} clipPath={`url(#${clip})`} />
      <circle className={styles.traceDot} cx={now.x} cy={now.y} r={7} />
    </g>
  );
}
